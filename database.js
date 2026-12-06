const fs = require('fs');
const path = require('path');
const initSqlJs = require('sql.js');

let db = null;
let dbFilePath = null;
let tempSdkExportPath = path.join(__dirname, 'tool_export_sdk.json');

function persist() {
    if (!db || !dbFilePath) return;
    fs.writeFileSync(dbFilePath, Buffer.from(db.export()));
}

let towerSdkPromise = null;
function getTowerSdk() {
    if (!towerSdkPromise) {
        towerSdkPromise = Promise.all([
            import('https://esm.sh'),
            import('https://esm.sh'),
            import('https://esm.sh')
        ]).then(([save, data, mechanics]) => ({ save, data, mechanics }));
    }
    return towerSdkPromise;
}

async function initDatabase(filePath) {
    dbFilePath = filePath;
    const SQL = await initSqlJs();
    db = fs.existsSync(dbFilePath) ? new SQL.Database(fs.readFileSync(dbFilePath)) : new SQL.Database();
    db.run(`CREATE TABLE IF NOT EXISTS saved_profiles (id INTEGER PRIMARY KEY, user_name TEXT, player_id TEXT, raw_json TEXT, updated_at TEXT);`);
    db.run(`CREATE TABLE IF NOT EXISTS sdk_decoded_profiles (id INTEGER PRIMARY KEY, user_name TEXT, player_id TEXT, sdk_json TEXT, updated_at TEXT);`);
    persist();
}

function queryAll(sql) {
    const stmt = db.prepare(sql);
    const rows = [];
    while (stmt.step()) rows.push(stmt.getAsObject());
    stmt.free();
    return rows;
}

function toCamelKeys(obj) {
    if (Array.isArray(obj)) return obj.map(toCamelKeys);
    if (obj && typeof obj === 'object') {
        const out = {};
        for (const [k, v] of Object.entries(obj)) {
            const camel = k.charAt(0).toLowerCase() + k.slice(1);
            out[camel] = toCamelKeys(v);
        }
        return out;
    }
    return obj;
}
let towerSdk = null;
async function getTowerSdk() {
    if (!towerSdk) {
        const [saveMod, dataMod, mechMod] = await Promise.all([
            import('thetowersdk/save'),
            import('thetowersdk/data'),
            import('thetowersdk/mechanics')
        ]);
        towerSdk = { save: saveMod, data: dataMod, mechanics: mechMod };
    }
    return towerSdk;
}

function buildSubstatCanonMap(data) {
    const map = new Map();
    const groups = data.MODULE_SUBSTAT_CANONICAL_DATA ? Object.values(data.MODULE_SUBSTAT_CANONICAL_DATA) : [];
    for (const grp of groups) {
        if (!grp || !Array.isArray(grp.substats)) continue;
        for (const sub of grp.substats) {
            if (sub && sub.label && sub.valuesByRarity) {
                const key = String(sub.label).toLowerCase().replace(/[^a-z0-9]/g, '');
                map.set(key, sub.valuesByRarity);
            }
        }
    }
    return map;
}

async function decodeWithSdk(rawJsonStr) {
    try {
        const rawParsed = typeof rawJsonStr === 'string' ? JSON.parse(rawJsonStr) : rawJsonStr;
        const parsed = toCamelKeys(rawParsed);
        const { save, data } = await getTowerSdk();
        const canonSubMap = buildSubstatCanonMap(data);

        const modules = save.readModulesFromSaveRoot ? save.readModulesFromSaveRoot(parsed) : null;
        if (modules && Array.isArray(modules.equipped)) {
            const uniqList = Array.isArray(data.UNIQUE_MODULE_TEMPLATES)
                ? data.UNIQUE_MODULE_TEMPLATES
                : (data.UNIQUE_MODULE_TEMPLATES && typeof data.UNIQUE_MODULE_TEMPLATES === 'object' ? Object.values(data.UNIQUE_MODULE_TEMPLATES) : []);
            const X_TO_PCT_LABELS = new Set(['healthregen', 'wallhealth', 'defenseabsolute', 'landminedamage']);
            const DPM_X_BY_RAR = { Common: '+0.008x', Rare: '+0.015x', Epic: '+0.025x', Legendary: '+0.04x', Mythic: '+0.06x', Ancestral: '+0.1x' };
            for (const m of modules.equipped) {
                const info = (m.infoIndex !== null && typeof data.findModuleInfoCatalogRow === 'function')
                    ? data.findModuleInfoCatalogRow(m.infoIndex) : null;
                const tpl = info ? uniqList.find((t) => t && (t.id === info.slug || t.slug === info.slug || t.name === info.name)) : null;
                let uniqText = '';
                if (tpl) {
                    const baseRar = String(m.rarityLabel || '').replace(/\s*\+.*/, '').trim();
                    const bonuses = Array.isArray(tpl.rarityBonuses) ? tpl.rarityBonuses : [];
                    const foundBonus = bonuses.find((b) => b && String(b.rarity).toLowerCase() === baseRar.toLowerCase()) || bonuses.at(0) || null;
                    const bonusVal = foundBonus ? foundBonus.value : undefined;
                    if (typeof tpl.description === 'function') {
                        uniqText = tpl.description(bonusVal);
                        if (bonusVal !== undefined && bonusVal !== null) {
                            const esc = String(bonusVal).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                            uniqText = uniqText.replace(new RegExp(`([+-]?${esc}(?:%|x|s|m|°)?)`), '<span style="color:#38bdf8;font-weight:900;">$1</span>');
                        }
                    } else if (typeof tpl.description === 'string') uniqText = tpl.description;
                    else if (tpl.baseEffect) uniqText = tpl.baseEffect;
                }
                m.uniqueEffect = uniqText;
                if (m.role === 'primary' && m.infoIndex !== null && typeof data.computeModuleStat === 'function') {
                    m.mainStatMult = data.computeModuleStat({ type: String(m.category || '').toLowerCase(), rarityLabel: m.rarityLabel, level: Number(m.level) || 1 });
                }
                m.resolvedEffects = Array.isArray(m.effects) ? m.effects.map((id) => {
                    if (!id || typeof data.findModuleEffect !== 'function') return null;
                    const eff = data.findModuleEffect(id);
                    if (!eff) return null;
                    const rarName = eff.rarityName || 'Active';
                    const normKey = String(eff.label || '').toLowerCase().replace(/[^a-z0-9]/g, '');
                    if (normKey === 'damagemeter' && DPM_X_BY_RAR[rarName]) {
                        const v = DPM_X_BY_RAR[rarName];
                        return { id, label: eff.label, rarityName: rarName, benefitValue: parseFloat(v), displayText: v + ' ' + eff.label };
                    }
                    const byRar = canonSubMap.get(normKey);
                    let canonVal = byRar && byRar[rarName] ? String(byRar[rarName]).trim().replace('+-', '-') : '';
                    if (normKey === 'chronofieldduration' && canonVal === '43s') canonVal = '+4s';
                    if (normKey === 'shockwavefrequency' && canonVal && !canonVal.endsWith('s')) canonVal += 's';
                    if (canonVal) {
                        if (X_TO_PCT_LABELS.has(normKey) && canonVal.endsWith('x')) {
                            const pct = Math.round(parseFloat(canonVal) * 100);
                            const sPct = (pct >= 0 ? '+' : '') + pct + '%';
                            return { id, label: eff.label, rarityName: rarName, benefitValue: pct, displayText: sPct + ' ' + eff.label };
                        }
                        const signed = /^[+-]/.test(canonVal) ? canonVal : ('+' + canonVal);
                        const numVal = parseFloat(signed.replace(/[^0-9.-]/g, '')) || 0;
                        return { id, label: eff.label, rarityName: rarName, benefitValue: numVal, displayText: signed + ' ' + eff.label };
                    }
                    const bt = Number(eff.benefitType);
                    const rawVal = Number(eff.benefitValue) || 0;
                    const numVal = bt === 5 ? Math.round(rawVal * 10000) / 100 : rawVal;
                    const unit = (bt === 5 || bt === 6) ? '%' : (bt === 3 ? 'x' : ((bt === 9 || bt === 10) ? 's' : (bt === 11 ? 'm' : (bt === 12 ? '°' : ''))));
                    const sign = numVal >= 0 ? '+' : '';
                    return { id, label: eff.label, rarityName: rarName, benefitValue: numVal, displayText: sign + numVal + unit + ' ' + eff.label };
                }) : [];
            }
        }
        const labs = save.readLabsFromSaveRoot ? save.readLabsFromSaveRoot(parsed) : null;
        if (labs && Array.isArray(labs.researches)) {
            const labCat = Array.isArray(data.LAB_CATALOG) ? data.LAB_CATALOG : [];
            const labBySlug = new Map(labCat.map((item) => [item.slug, item]));
            const labByName = new Map(labCat.map((item) => [String(item.name || '').toLowerCase(), item]));
            for (const r of labs.researches) {
                const entry = (r.slug && labBySlug.get(r.slug)) || (r.displayName && labByName.get(String(r.displayName).toLowerCase())) || null;
                const maxLvl = (entry && Array.isArray(entry.levels) && entry.levels.length > 0) ? entry.levels.length : 0;
                r.maxLevel = maxLvl;
                r.isMaxed = maxLvl > 0 && Number(r.level) >= maxLvl;
                r.inCatalog = Boolean(entry);
            }
        }

        const cards = save.readCardsFromSaveRoot ? save.readCardsFromSaveRoot(parsed) : null;
        if (cards && Array.isArray(cards.cards) && typeof data.getCardTemplate === 'function') {
            for (const c of cards.cards) {
                const tpl = c.slug ? data.getCardTemplate(c.slug) : null;
                if (tpl && tpl.rarity) c.rarity = String(tpl.rarity).toLowerCase();
            }
        }

        const uws = save.readUltimateWeaponsFromSaveRoot ? save.readUltimateWeaponsFromSaveRoot(parsed) : null;
        const UW_KEYS = ['chain_lightning', 'smart_missiles', 'death_wave', 'chrono_field', 'inner_land_mines', 'golden_tower', 'poison_swamp', 'black_hole', 'spotlight'];
        if (uws && Array.isArray(uws.slots) && data.uwStoneChartData) {
            for (const slot of uws.slots) {
                const idx = Number(slot.slotIndex);
                const chartKey = UW_KEYS[idx];
                const chartWeapon = chartKey ? data.uwStoneChartData[chartKey] : null;
                if (!chartWeapon) continue;
                slot.name = chartWeapon.name;
                slot.chartKey = chartKey;
                const lvls = Array.isArray(slot.baseStatLevels) ? slot.baseStatLevels : new Array(0, 0, 0);
                slot.resolvedStats = chartWeapon.stats.slice(0, 3).map((stObj, sIdx) => {
                    const lvl = Number(lvls[sIdx]) || 0;
                    const levelsArr = Array.isArray(stObj.levels) ? stObj.levels : [];
                    const row = levelsArr.find((r) => Number(r.level) === lvl) || levelsArr[lvl] || null;
                    const maxStLvl = levelsArr.length > 0 ? Number(levelsArr[levelsArr.length - 1].level) || 0 : 0;
                    return { name: stObj.name === 'Multiplier' ? 'Bonus' : stObj.name, level: lvl, maxLevel: maxStLvl, sdkBaseValue: row && row.value !== undefined ? row.value : null };
                });
            }
        }

        const workshop = save.readWorkshopFromSaveRoot ? save.readWorkshopFromSaveRoot(parsed) : null;
        if (workshop && typeof data.getWorkshopStatDefinitions === 'function') {
            workshop.definitions = data.getWorkshopStatDefinitions().map(({ levels, ...meta }) => meta);
        }


        const safeCall = (fn, ...args) => { try { return typeof fn === 'function' ? fn(...args) : null; } catch (_) { return null; } };
        const resultObj = {
            toolExport: safeCall(save.readToolExportJson, rawParsed),
            playerInfo: safeCall(save.readIdsPlayerAndStuff, parsed),
            labs,
            favoriteLabSlugs: safeCall(save.readFavoriteLabSlugsFromSaveRoot, parsed),
            workshop,
            enhancements: safeCall(save.readIdsEnhancements, parsed),
            modules,
            assistCaps: safeCall(save.readIdsAssistCaps, parsed),
            cards,
            ultimateWeapons: uws,
            bots: safeCall(save.readBotsFromSaveRoot, parsed),
            botSynchronicity: safeCall(save.readBotSynchronicityFromSaveRoot, parsed),
            botStonesSpent: safeCall(save.readBotsPlusAndSyncStonesSpent, parsed),
            guardians: safeCall(save.readGuardiansFromSaveRoot, parsed),
            relics: safeCall(save.readRelicsFromSaveRoot, parsed),
            themes: safeCall(save.readCollectedThemeNamesFromSaveRoot, parsed),
            vault: safeCall(save.readVaultFromSaveRoot, parsed),
            perks: safeCall(save.readPerkChoicesFromSaveRoot, parsed),
            perkIds: safeCall(save.readIdsPerks, parsed),
            purchases: safeCall(save.readPurchasesFromSaveRoot, parsed),
            runtimeControls: safeCall(save.readRuntimeControlsFromSaveRoot, parsed),
            effectivePaths: safeCall(save.readEffectivePathsSettingsFromSaveRoot, parsed),
            dissonanceWaves: safeCall(save.readDissonanceCycleWavesFromSaveRoot, parsed),
            currentRun: safeCall(save.readCurrentRunFromSaveRoot, parsed),
            coinsPerHour: safeCall(save.computeCoinsPerHourFromSaveRoot, parsed),
            lifetime: safeCall(save.readLifetimeFromSaveRoot, parsed),
            runs: safeCall(save.listImportableBattleRuns, parsed) || []
        };
        return JSON.parse(JSON.stringify(resultObj, (_k, v) => typeof v === 'bigint' ? v.toString() : v));

        return JSON.parse(JSON.stringify(resultObj, (_k, v) => typeof v === 'bigint' ? v.toString() : v));
    } catch (err) {
        console.error('SDK decode error:', err);
        return { error: String(err) };
    }
}

function getLookupTables() { return { workshop: [], labs: [], uws: [], cards: [] }; }

async function savePlayerExport(rawJsonStr) {
    const parsed = JSON.parse(rawJsonStr);
    const nowIso = new Date().toISOString();
    db.run('INSERT OR REPLACE INTO saved_profiles (id, user_name, player_id, raw_json, updated_at) VALUES (1, ?, ?, ?, ?)', [parsed.UserName || 'Unknown', parsed.PlayerID || 'Unknown', rawJsonStr, nowIso]);
    const sdkObj = await decodeWithSdk(rawJsonStr);
    const sdkJsonStr = JSON.stringify(sdkObj, null, 2);
    db.run('INSERT OR REPLACE INTO sdk_decoded_profiles (id, user_name, player_id, sdk_json, updated_at) VALUES (1, ?, ?, ?, ?)', [parsed.UserName || 'Unknown', parsed.PlayerID || 'Unknown', sdkJsonStr, nowIso]);
    try { fs.writeFileSync(tempSdkExportPath, sdkJsonStr, 'utf8'); } catch (e) { console.warn(e); }
    persist();
    return { ok: true, sdkPath: tempSdkExportPath };
}

function loadLastPlayerExport() { const rows = queryAll('SELECT raw_json FROM saved_profiles WHERE id = 1'); return rows.length > 0 ? rows.at(0).raw_json : null; }
function loadLastSdkProfile() { const rows = queryAll('SELECT sdk_json FROM sdk_decoded_profiles WHERE id = 1'); return rows.length > 0 ? JSON.parse(rows.at(0).sdk_json) : null; }
function clearLastPlayerExport() {
    db.run('DELETE FROM saved_profiles WHERE id = 1');
    db.run('DELETE FROM sdk_decoded_profiles WHERE id = 1');
    try { if (fs.existsSync(tempSdkExportPath)) fs.unlinkSync(tempSdkExportPath); } catch (e) {}
    persist();
    return { ok: true };
}

module.exports = { initDatabase, getLookupTables, savePlayerExport, loadLastPlayerExport, loadLastSdkProfile, clearLastPlayerExport, decodeWithSdk };
async function decodeWithSdk(rawJsonStr) {
    try {
        const rawParsed = typeof rawJsonStr === 'string' ? JSON.parse(rawJsonStr) : rawJsonStr;
        const parsed = toCamelKeys(rawParsed);
        const { save, data } = await getTowerSdk();
        const canonSubMap = buildSubstatCanonMap(data);

        const modules = save.readModulesFromSaveRoot ? save.readModulesFromSaveRoot(parsed) : null;
        if (modules && Array.isArray(modules.equipped)) {
            const uniqList = Array.isArray(data.UNIQUE_MODULE_TEMPLATES)
                ? data.UNIQUE_MODULE_TEMPLATES
                : (data.UNIQUE_MODULE_TEMPLATES && typeof data.UNIQUE_MODULE_TEMPLATES === 'object' ? Object.values(data.UNIQUE_MODULE_TEMPLATES) : []);
            const X_TO_PCT_LABELS = new Set(['healthregen', 'wallhealth', 'defenseabsolute', 'landminedamage']);
            const DPM_X_BY_RAR = { Common: '+0.008x', Rare: '+0.015x', Epic: '+0.025x', Legendary: '+0.04x', Mythic: '+0.06x', Ancestral: '+0.1x' };
            for (const m of modules.equipped) {
                const info = (m.infoIndex !== null && typeof data.findModuleInfoCatalogRow === 'function')
                    ? data.findModuleInfoCatalogRow(m.infoIndex) : null;
                const tpl = info ? uniqList.find((t) => t && (t.id === info.slug || t.slug === info.slug || t.name === info.name)) : null;
                let uniqText = '';
                if (tpl) {
                    const baseRar = String(m.rarityLabel || '').replace(/\s*\+.*/, '').trim();
                    const bonuses = Array.isArray(tpl.rarityBonuses) ? tpl.rarityBonuses : [];
                    const foundBonus = bonuses.find((b) => b && String(b.rarity).toLowerCase() === baseRar.toLowerCase()) || bonuses.at(0) || null;
                    const bonusVal = foundBonus ? foundBonus.value : undefined;
                    if (typeof tpl.description === 'function') {
                        uniqText = tpl.description(bonusVal);
                        if (bonusVal !== undefined && bonusVal !== null) {
                            const esc = String(bonusVal).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                            uniqText = uniqText.replace(new RegExp(`([+-]?${esc}(?:%|x|s|m|°)?)`), '<span style="color:#38bdf8;font-weight:900;">$1</span>');
                        }
                    } else if (typeof tpl.description === 'string') uniqText = tpl.description;
                    else if (tpl.baseEffect) uniqText = tpl.baseEffect;
                }
                m.uniqueEffect = uniqText;
                if (m.role === 'primary' && m.infoIndex !== null && typeof data.computeModuleStat === 'function') {
                    m.mainStatMult = data.computeModuleStat({ type: String(m.category || '').toLowerCase(), rarityLabel: m.rarityLabel, level: Number(m.level) || 1 });
                }
                m.resolvedEffects = Array.isArray(m.effects) ? m.effects.map((id) => {
                    if (!id || typeof data.findModuleEffect !== 'function') return null;
                    const eff = data.findModuleEffect(id);
                    if (!eff) return null;
                    const rarName = eff.rarityName || 'Active';
                    const normKey = String(eff.label || '').toLowerCase().replace(/[^a-z0-9]/g, '');
                    if (normKey === 'damagemeter' && DPM_X_BY_RAR[rarName]) {
                        const v = DPM_X_BY_RAR[rarName];
                        return { id, label: eff.label, rarityName: rarName, benefitValue: parseFloat(v), displayText: v + ' ' + eff.label };
                    }
                    const byRar = canonSubMap.get(normKey);
                    let canonVal = byRar && byRar[rarName] ? String(byRar[rarName]).trim().replace('+-', '-') : '';
                    if (normKey === 'chronofieldduration' && canonVal === '43s') canonVal = '+4s';
                    if (normKey === 'shockwavefrequency' && canonVal && !canonVal.endsWith('s')) canonVal += 's';
                    if (canonVal) {
                        if (X_TO_PCT_LABELS.has(normKey) && canonVal.endsWith('x')) {
                            const pct = Math.round(parseFloat(canonVal) * 100);
                            const sPct = (pct >= 0 ? '+' : '') + pct + '%';
                            return { id, label: eff.label, rarityName: rarName, benefitValue: pct, displayText: sPct + ' ' + eff.label };
                        }
                        const signed = /^[+-]/.test(canonVal) ? canonVal : ('+' + canonVal);
                        const numVal = parseFloat(signed.replace(/[^0-9.-]/g, '')) || 0;
                        return { id, label: eff.label, rarityName: rarName, benefitValue: numVal, displayText: signed + ' ' + eff.label };
                    }
                    const bt = Number(eff.benefitType);
                    const rawVal = Number(eff.benefitValue) || 0;
                    const numVal = bt === 5 ? Math.round(rawVal * 10000) / 100 : rawVal;
                    const unit = (bt === 5 || bt === 6) ? '%' : (bt === 3 ? 'x' : ((bt === 9 || bt === 10) ? 's' : (bt === 11 ? 'm' : (bt === 12 ? '°' : ''))));
                    const sign = numVal >= 0 ? '+' : '';
                    return { id, label: eff.label, rarityName: rarName, benefitValue: numVal, displayText: sign + numVal + unit + ' ' + eff.label };
                }) : [];
            }
        }
        const labs = save.readLabsFromSaveRoot ? save.readLabsFromSaveRoot(parsed) : null;
        if (labs && Array.isArray(labs.researches)) {
            const labCat = Array.isArray(data.LAB_CATALOG) ? data.LAB_CATALOG : [];
            const labBySlug = new Map(labCat.map((item) => [item.slug, item]));
            const labByName = new Map(labCat.map((item) => [String(item.name || '').toLowerCase(), item]));
            for (const r of labs.researches) {
                const entry = (r.slug && labBySlug.get(r.slug)) || (r.displayName && labByName.get(String(r.displayName).toLowerCase())) || null;
                const maxLvl = (entry && Array.isArray(entry.levels) && entry.levels.length > 0) ? entry.levels.length : 0;
                r.maxLevel = maxLvl;
                r.isMaxed = maxLvl > 0 && Number(r.level) >= maxLvl;
                r.inCatalog = Boolean(entry);
            }
        }

        const cards = save.readCardsFromSaveRoot ? save.readCardsFromSaveRoot(parsed) : null;
        if (cards && Array.isArray(cards.cards) && typeof data.getCardTemplate === 'function') {
            for (const c of cards.cards) {
                const tpl = c.slug ? data.getCardTemplate(c.slug) : null;
                if (tpl && tpl.rarity) c.rarity = String(tpl.rarity).toLowerCase();
            }
        }

        const uws = save.readUltimateWeaponsFromSaveRoot ? save.readUltimateWeaponsFromSaveRoot(parsed) : null;
        const UW_KEYS = ['chain_lightning', 'smart_missiles', 'death_wave', 'chrono_field', 'inner_land_mines', 'golden_tower', 'poison_swamp', 'black_hole', 'spotlight'];
        if (uws && Array.isArray(uws.slots) && data.uwStoneChartData) {
            for (const slot of uws.slots) {
                const idx = Number(slot.slotIndex);
                const chartKey = UW_KEYS[idx];
                const chartWeapon = chartKey ? data.uwStoneChartData[chartKey] : null;
                if (!chartWeapon) continue;
                slot.name = chartWeapon.name;
                slot.chartKey = chartKey;
                const lvls = Array.isArray(slot.baseStatLevels) ? slot.baseStatLevels :;
                slot.resolvedStats = chartWeapon.stats.slice(0, 3).map((stObj, sIdx) => {
                    const lvl = Number(lvls[sIdx]) || 0;
                    const levelsArr = Array.isArray(stObj.levels) ? stObj.levels : [];
                    const row = levelsArr.find((r) => Number(r.level) === lvl) || levelsArr[lvl] || null;
                    const maxStLvl = levelsArr.length > 0 ? Number(levelsArr[levelsArr.length - 1].level) || 0 : 0;
                    return { name: stObj.name === 'Multiplier' ? 'Bonus' : stObj.name, level: lvl, maxLevel: maxStLvl, sdkBaseValue: row && row.value !== undefined ? row.value : null };
                });
            }
        }

        const workshop = save.readWorkshopFromSaveRoot ? save.readWorkshopFromSaveRoot(parsed) : null;
        if (workshop && typeof data.getWorkshopStatDefinitions === 'function') {
            workshop.definitions = data.getWorkshopStatDefinitions().map(({ levels, ...meta }) => meta);
        }
        const safeCall = (fn, ...args) => { try { return typeof fn === 'function' ? fn(...args) : null; } catch (_) { return null; } };
        const resultObj = {
            toolExport: safeCall(save.readToolExportJson, rawParsed),
            playerInfo: safeCall(save.readIdsPlayerAndStuff, parsed),
            labs,
            favoriteLabSlugs: safeCall(save.readFavoriteLabSlugsFromSaveRoot, parsed),
            workshop,
            enhancements: safeCall(save.readIdsEnhancements, parsed),
            modules,
            assistCaps: safeCall(save.readIdsAssistCaps, parsed),
            cards,
            ultimateWeapons: uws,
            bots: safeCall(save.readBotsFromSaveRoot, parsed),
            botSynchronicity: safeCall(save.readBotSynchronicityFromSaveRoot, parsed),
            botStonesSpent: safeCall(save.readBotsPlusAndSyncStonesSpent, parsed),
            guardians: safeCall(save.readGuardiansFromSaveRoot, parsed),
            relics: safeCall(save.readRelicsFromSaveRoot, parsed),
            themes: safeCall(save.readCollectedThemeNamesFromSaveRoot, parsed),
            vault: safeCall(save.readVaultFromSaveRoot, parsed),
            perks: safeCall(save.readPerkChoicesFromSaveRoot, parsed),
            perkIds: safeCall(save.readIdsPerks, parsed),
            purchases: safeCall(save.readPurchasesFromSaveRoot, parsed),
            runtimeControls: safeCall(save.readRuntimeControlsFromSaveRoot, parsed),
            effectivePaths: safeCall(save.readEffectivePathsSettingsFromSaveRoot, parsed),
            dissonanceWaves: safeCall(save.readDissonanceCycleWavesFromSaveRoot, parsed),
            currentRun: safeCall(save.readCurrentRunFromSaveRoot, parsed),
            coinsPerHour: safeCall(save.computeCoinsPerHourFromSaveRoot, parsed),
            lifetime: safeCall(save.readLifetimeFromSaveRoot, parsed),
            runs: safeCall(save.listImportableBattleRuns, parsed) || []
        };

        const serialized = JSON.parse(JSON.stringify(resultObj, (_k, v) => typeof v === 'bigint' ? v.toString() : v));
        if (typeof window.enrichSdkWithRemoteDB === 'function') {
            window.enrichSdkWithRemoteDB({ sdk: serialized });
        }
        return serialized;
    } catch (err) {
        console.error('SDK decode error:', err);
        return null;
    }
}

window.towerDB = {
    decodeSdk: decodeWithSdk,
    saveExport: async (cleanJsonStr) => {
        try { localStorage.setItem('TM_LAST_EXPORT_JSON', cleanJsonStr); } catch (_) {}
        if (typeof window.saveTowerDataWithConsent === 'function') {
            try {
                const raw = JSON.parse(cleanJsonStr);
                const sdk = await decodeWithSdk(cleanJsonStr);
                window.saveTowerDataWithConsent({ fullRawPlayerData: raw, sdk });
            } catch (_) {}
        }
        return { ok: true };
    },
    loadLastExport: () => localStorage.getItem('TM_LAST_EXPORT_JSON') || null,
    clearExport: () => { localStorage.removeItem('TM_LAST_EXPORT_JSON'); return { ok: true }; }
};
