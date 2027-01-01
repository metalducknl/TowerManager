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

let towerSdkPromise = null;
function getTowerSdk() {
    if (!towerSdkPromise) {
        const base = ['https:/', 'esm.sh', 'thetowersdk@0.13.0'].join('/');
        towerSdkPromise = Promise.all([
            import(base + '/save?bundle'),
            import(base + '/data?bundle'),
            import(base + '/mechanics?bundle')
        ]).then(([save, data, mechanics]) => ({ save, data, mechanics }));
    }
    return towerSdkPromise;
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
        const { save, data, mechanics } = await getTowerSdk();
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
        const uws = save.readUltimateWeaponsFromSaveRoot ? save.readUltimateWeaponsFromSaveRoot(parsed) : null;
        const UW_KEYS = ['chain_lightning', 'smart_missiles', 'death_wave', 'chrono_field', 'inner_land_mines', 'golden_tower', 'poison_swamp', 'black_hole', 'spotlight', 'the_dome'];
        if (uws && Array.isArray(uws.slots) && data.uwStoneChartData) {
            for (const slot of uws.slots) {
                const idx = Number(slot.slotIndex);
                const chartKey = UW_KEYS[idx];
                const chartWeapon = chartKey ? data.uwStoneChartData[chartKey] : null;
                if (!chartWeapon) {
                    if (idx === 9) {
                        const lvls = Array.isArray(slot.baseStatLevels) ? slot.baseStatLevels : [];
                        const domeDefs = [
                            { name: 'Block %', maxLevel: 35 },
                            { name: 'Amplification', maxLevel: 19 },
                            { name: 'Cooldown', maxLevel: 25 }
                        ];
                        slot.name = 'The Dome';
                        slot.chartKey = 'the_dome';
                        slot.resolvedStats = domeDefs.map((d, sIdx) => ({
                            name: d.name,
                            level: Number(lvls[sIdx]) || 0,
                            maxLevel: d.maxLevel,
                            sdkBaseValue: null
                        }));
                    }
                    continue;
                }
                slot.name = chartWeapon.name;
                slot.chartKey = chartKey;
                const lvls = Array.isArray(slot.baseStatLevels) ? slot.baseStatLevels : [];
                slot.resolvedStats = chartWeapon.stats.slice(0, 3).map((stObj, sIdx) => {
                    const lvl = Number(lvls[sIdx]) || 0;
                    const levelsArr = Array.isArray(stObj.levels) ? stObj.levels : [];
                    const row = levelsArr.find((r) => Number(r.level) === lvl) || levelsArr[lvl] || null;
                    const maxStLvl = levelsArr.length > 0 ? Number(levelsArr[levelsArr.length - 1].level) || 0 : 0;
                    return { name: stObj.name === 'Multiplier' ? 'Bonus' : stObj.name, level: lvl, maxLevel: maxStLvl, sdkBaseValue: row && row.value !== undefined ? row.value : null };
                });
            }
        }

        if (labs && Array.isArray(labs.researches)) {
            const labCat = Array.isArray(data.LAB_CATALOG) ? data.LAB_CATALOG : [];
            const labBySlug = new Map(labCat.map((item) => [item.slug, item]));
            const labByName = new Map(labCat.map((item) => [String(item.name || '').toLowerCase(), item]));
            const hwArr = Array.isArray(rawParsed.HighestWaveThisTier) ? rawParsed.HighestWaveThisTier : [];
            const bestWavesByTier = {};
            for (let t = 1; t < hwArr.length; t++) bestWavesByTier[t] = Number(hwArr[t]) || 0;

            const activeIdxSet = new Set((Array.isArray(labs.activeQueue) ? labs.activeQueue : []).map((q) => Number(q?.labIndex)));
            const unlockedUwKeys = new Set((Array.isArray(uws?.slots) ? uws.slots : []).filter((u) => u && u.unlocked).map((u) => String(u.chartKey || '')));
            const wallUnlockRow = labs.researches.find((x) => x && (x.slug === 'wall' || /^the wall$/i.test(String(x.displayName || ''))));
            const hasWallUnlocked = Number(wallUnlockRow?.level || 0) > 0;

            for (const r of labs.researches) {
                const entry = (r.slug && labBySlug.get(r.slug)) || (r.displayName && labByName.get(String(r.displayName).toLowerCase())) || null;
                const rawMax = (entry && Array.isArray(entry.levels) && entry.levels.length > 0) ? entry.levels.length : 0;
                const isMastery = String(r.category || entry?.category || '') === 'Card Masteries';
                const maxLvl = (isMastery && rawMax === 10) ? 9 : rawMax;
                const curLv = Math.max(0, Number(r.level) || 0);
                const nextRow = (entry && Array.isArray(entry.levels) && curLv < maxLvl) ? entry.levels[curLv] : null;
                const slugStr = String(r.slug || entry?.slug || '');

                let milestoneOk = true;
                if (slugStr && typeof data.isLabUnlockedByTierPersonalBests === 'function') {
                    milestoneOk = Boolean(data.isLabUnlockedByTierPersonalBests(slugStr, bestWavesByTier));
                }
                let prereqOk = true;
                if (/^wall_/.test(slugStr) && !hasWallUnlocked) prereqOk = false;
                if (/chain_lightning|shock_/.test(slugStr) && !unlockedUwKeys.has('chain_lightning')) prereqOk = false;
                if (/smart_missile|missile_/.test(slugStr) && !unlockedUwKeys.has('smart_missiles')) prereqOk = false;
                if (/death_wave/.test(slugStr) && !unlockedUwKeys.has('death_wave')) prereqOk = false;
                if (/chrono_field/.test(slugStr) && !unlockedUwKeys.has('chrono_field')) prereqOk = false;
                if (/inner_land_mine|inner_mine/.test(slugStr) && !unlockedUwKeys.has('inner_land_mines')) prereqOk = false;
                if (/golden_tower/.test(slugStr) && !unlockedUwKeys.has('golden_tower')) prereqOk = false;
                if (/poison_swamp|swamp_/.test(slugStr) && !unlockedUwKeys.has('poison_swamp')) prereqOk = false;
                if (/black_hole/.test(slugStr) && !unlockedUwKeys.has('black_hole')) prereqOk = false;
                if (/spotlight/.test(slugStr) && !unlockedUwKeys.has('spotlight')) prereqOk = false;

                r.maxLevel = maxLvl;
                r.isMaxed = maxLvl > 0 && curLv >= maxLvl;
                r.inCatalog = Boolean(entry);
                r.isUnlocked = curLv > 0 || activeIdxSet.has(Number(r.index)) || (milestoneOk && prereqOk);
                r.nextCost = nextRow ? (Number(nextRow.cost) || 0) : 0;
                r.nextDuration = nextRow ? String(nextRow.duration || '') : '';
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
        const UW_KEYS = ['chain_lightning', 'smart_missiles', 'death_wave', 'chrono_field', 'inner_land_mines', 'golden_tower', 'poison_swamp', 'black_hole', 'spotlight', 'the_dome'];
        if (uws && Array.isArray(uws.slots) && data.uwStoneChartData) {
            for (const slot of uws.slots) {
                const idx = Number(slot.slotIndex);
                const chartKey = UW_KEYS[idx];
                const chartWeapon = chartKey ? data.uwStoneChartData[chartKey] : null;
                if (!chartWeapon) {
                    if (idx === 9) {
                        const lvls = Array.isArray(slot.baseStatLevels) ? slot.baseStatLevels : [];
                        const domeDefs = [
                            { name: 'Block %', maxLevel: 35 },
                            { name: 'Amplification', maxLevel: 19 },
                            { name: 'Cooldown', maxLevel: 25 }
                        ];
                        slot.name = 'The Dome';
                        slot.chartKey = 'the_dome';
                        slot.resolvedStats = domeDefs.map((d, sIdx) => ({
                            name: d.name,
                            level: Number(lvls[sIdx]) || 0,
                            maxLevel: d.maxLevel,
                            sdkBaseValue: null
                        }));
                    }
                    continue;
                }
                slot.name = chartWeapon.name;
                slot.chartKey = chartKey;
                const lvls = Array.isArray(slot.baseStatLevels) ? slot.baseStatLevels : [];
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

        const collectedThemeNames = safeCall(save.readCollectedThemeNamesFromSaveRoot, parsed) || [];
        const collectedSet = new Set((Array.isArray(collectedThemeNames) ? collectedThemeNames : []).map((n) => String(n).trim().toLowerCase()));
        const toList = (val) => Array.isArray(val) ? val : (val && typeof val === 'object' ? Object.values(val).flat() : []);
        const rawTowerCatalog = Array.isArray(data.THEMES?.towerSkins) ? data.THEMES.towerSkins : toList(data.THEMES);
        const bgUnlockedArr = Array.isArray(rawParsed.BackgroundUnlocked) ? rawParsed.BackgroundUnlocked : [];
        const selBgIdx = Number(rawParsed.SelectedBackground ?? parsed.selectedBackground ?? -1);
        const selSkinIdx = Number(rawParsed.SelectedTowerSkin ?? rawParsed.TowerSkinIndex ?? parsed.towerSkinIndex ?? -1);
        const selSongIdx = Number(rawParsed.SelectedSong ?? rawParsed.SongIndex ?? parsed.songIndex ?? -1);

        const buildThemeList = (catalogArr, eqIdx, extraUnlArr = null) => toList(catalogArr).map((item, idx) => {
            const name = typeof item === 'string' ? item : String(item?.name || item?.title || `Item #${idx}`);
            const eventName = typeof item === 'object' && item?.event ? item.event : '';
            const unlocked = collectedSet.has(name.trim().toLowerCase()) || Boolean(Array.isArray(extraUnlArr) && extraUnlArr[idx]);
            return { index: idx, name, event: eventName, unlocked, selected: idx === eqIdx };
        });

        const themesData = {
            collectedNames: collectedThemeNames,
            towerSkins: buildThemeList(rawTowerCatalog, selSkinIdx),
            backgrounds: buildThemeList(data.BACKGROUND, selBgIdx, bgUnlockedArr),
            songs: buildThemeList(data.SONGS, selSongIdx),
            menuSkins: []
        };

        const labList = Array.isArray(labs?.researches) ? labs.researches : [];
        const findEchoLvl = (kw) => {
            const row = labList.find((l) => l && /echo|dissonan/i.test(`${l.slug || ''} ${l.displayName || ''}`) && new RegExp(kw, 'i').test(`${l.slug || ''} ${l.displayName || ''}`));
            return Number(row?.level || 0);
        };
        const echoLabs = {
            attack: findEchoLvl('attack|damage'),
            defense: findEchoLvl('defense|health'),
            utility: findEchoLvl('utility|coin'),
            uw: findEchoLvl('ultimate|uw')
        };
        const dissWaveArrays = {
            attack: Array.isArray(rawParsed.DissonanceDamageBoost) ? rawParsed.DissonanceDamageBoost : [],
            defense: Array.isArray(rawParsed.DissonanceHealthBoost) ? rawParsed.DissonanceHealthBoost : [],
            utility: Array.isArray(rawParsed.DissonanceCoinBoost) ? rawParsed.DissonanceCoinBoost : [],
            uw: Array.isArray(rawParsed.DissonanceUltDamageBoost) ? rawParsed.DissonanceUltDamageBoost : []
        };
        const dissonanceByTier = {};
        for (let t = 1; t <= 24; t++) {
            dissonanceByTier[t] = ['attack', 'defense', 'utility', 'uw'].map((typeKey) => {
                const allWaves = dissWaveArrays[typeKey].slice(1, 25).map((v) => Math.max(0, Number(v) || 0));
                const wave = Math.max(0, Number(dissWaveArrays[typeKey][t]) || 0);
                const echoLvl = echoLabs[typeKey] || 0;
                const echoPct = typeof mechanics.computeDissonantEchoBenefitPct === 'function'
                    ? Number(mechanics.computeDissonantEchoBenefitPct(echoLvl)) || 0
                    : (echoLvl + 1) * 0.5;
                const mult = typeof mechanics.dissonantBoostOfType === 'function'
                    ? Number(mechanics.dissonantBoostOfType(typeKey, wave, allWaves, echoLvl)) || 1
                    : 1;
                return { typeKey, wave, mult, echoLvl, echoPct };
            });
        }
        const resultObj = {
            toolExport: safeCall(save.readToolExportJson, rawParsed) || rawParsed,
            playerInfo: safeCall(save.readIdsPlayerAndStuff, rawParsed) || safeCall(save.readIdsPlayerAndStuff, parsed) || rawParsed,
            labs,
            favoriteLabSlugs: safeCall(save.readFavoriteLabSlugsFromSaveRoot, parsed),
            workshop,
            enhancements: safeCall(save.readIdsEnhancements, rawParsed) || safeCall(save.readIdsEnhancements, parsed),
            modules,
            assistCaps: safeCall(save.readIdsAssistCaps, rawParsed) || safeCall(save.readIdsAssistCaps, parsed),
            cards,
            ultimateWeapons: uws,
            bots: safeCall(save.readBotsFromSaveRoot, parsed),
            botSynchronicity: safeCall(save.readBotSynchronicityFromSaveRoot, parsed),
            botStonesSpent: safeCall(save.readBotsPlusAndSyncStonesSpent, rawParsed) || safeCall(save.readBotsPlusAndSyncStonesSpent, parsed),
            guardians: safeCall(save.readGuardiansFromSaveRoot, parsed),
            relics: safeCall(save.readRelicsFromSaveRoot, parsed),
            themes: themesData,
            vault: safeCall(save.readVaultFromSaveRoot, parsed),
            perks: safeCall(save.readPerkChoicesFromSaveRoot, parsed),
            perkIds: safeCall(save.readIdsPerks, rawParsed) || safeCall(save.readIdsPerks, parsed),
            purchases: safeCall(save.readPurchasesFromSaveRoot, parsed),
            runtimeControls: safeCall(save.readRuntimeControlsFromSaveRoot, parsed),
            effectivePaths: safeCall(save.readEffectivePathsSettingsFromSaveRoot, parsed),
            dissonanceWaves: safeCall(save.readDissonanceCycleWavesFromSaveRoot, parsed),
            dissonanceByTier,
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
    initDatabase: async () => ({ ok: true }),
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
    savePlayerExport: async (cleanJsonStr) => window.towerDB.saveExport(cleanJsonStr),
    loadLastExport: () => localStorage.getItem('TM_LAST_EXPORT_JSON') || null,
    loadLastPlayerExport: () => localStorage.getItem('TM_LAST_EXPORT_JSON') || null,
    loadLastSdkProfile: async () => {
        const saved = localStorage.getItem('TM_LAST_EXPORT_JSON');
        return saved ? await decodeWithSdk(saved) : null;
    },
    clearExport: () => { localStorage.removeItem('TM_LAST_EXPORT_JSON'); return { ok: true }; },
    clearLastPlayerExport: () => window.towerDB.clearExport()
};

window.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        const saved = localStorage.getItem('TM_LAST_EXPORT_JSON');
        if (saved && typeof window.loadExportText === 'function') {
            window.loadExportText(saved, false);
        }
    }, 150);
});

