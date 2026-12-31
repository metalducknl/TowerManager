window.TOWER_PAGES = window.TOWER_PAGES || {};

window.TOWER_PAGES.slot5 = function renderWorkshopPage({ raw, fullData, svgs }) {
    const r = raw || {};
    const sdk = fullData?.sdk || {};
    const ws = sdk.workshop || {};
    const meta = ws.meta || {};
    const allLabs = Array.isArray(fullData?.parsedLookups?.labs) ? fullData.parsedLookups.labs : [];

    const presetNames = Array.isArray(meta.presetNames) && meta.presetNames.length > 0
        ? meta.presetNames
        : Array.of('Preset 1', 'Preset 2');

    if (window.__WS_PRESET_IDX === undefined) {
        window.__WS_PRESET_IDX = Number.isFinite(Number(meta.currentPreset)) ? Number(meta.currentPreset) : 0;
    }
    if (!window.__WS_MODE) window.__WS_MODE = 'workshop';

    window.setWorkshopPreset = (idx) => {
        window.__WS_PRESET_IDX = Number(idx) || 0;
        if (typeof renderActivePage === 'function' && Number(ACTIVE_SLOT) === 5) renderActivePage(5);
    };
    window.setWorkshopMode = (mode) => {
        window.__WS_MODE = mode;
        if (typeof renderActivePage === 'function' && Number(ACTIVE_SLOT) === 5) renderActivePage(5);
    };
    const activeCurIdx = Number(meta.currentPreset) || 0;
    const sdkPresets = Array.isArray(ws.presets) ? ws.presets : [];

    const vaultWsPresetsUnlocked = Array.isArray(sdk.vault?.harmonyNodes)
        && sdk.vault.harmonyNodes.some((n) => n && n.id === 'workshoppresets' && n.unlocked);

    let maxUnlockedIdx = vaultWsPresetsUnlocked ? presetNames.length - 1 : Math.max(1, sdkPresets.length - 1);
    presetNames.forEach((pName, idx) => {
        if (idx <= maxUnlockedIdx) return;
        const pObj = sdkPresets.at(idx);
        const hasSdkLevels = pObj && pObj.levels && Object.values(pObj.levels).some((v) => Number(v) > 0);
        const start = idx * 20;
        const end = (idx + 1) * 20;
        const hasRawLevels = [r.PresetUpgradeWorkshopLevel, r.PresetUpgradeWorkshopDefenseLevel, r.PresetUpgradeWorkshopUtilityLevel]
            .some((arr) => Array.isArray(arr) && arr.slice(start, end).some((v) => Number(v) > 0));
        const hasCustomName = pName && String(pName).trim() !== '' && String(pName).trim() !== `Preset ${idx + 1}`;
        if (idx === activeCurIdx || hasSdkLevels || hasRawLevels || hasCustomName) maxUnlockedIdx = idx;
    });

    const pIdx = Math.max(0, Math.min(maxUnlockedIdx, Number(window.__WS_PRESET_IDX) || 0));

    const buildPresetFromSdk = (idx) => {
        if (idx === activeCurIdx && ws.active) return ws.active;
        if (sdkPresets[idx] && sdkPresets[idx].levels) return sdkPresets[idx];

        const levels = {};
        const defs = Array.isArray(ws.definitions) ? ws.definitions : [];
        const atkDefs = defs.filter((d) => d && d.category === 'attack');
        const defDefs = defs.filter((d) => d && d.category === 'defense');
        const utlDefs = defs.filter((d) => d && d.category === 'utility');

        const s0 = idx * 20;
        const atkSlice = Array.isArray(r.PresetUpgradeWorkshopLevel) ? r.PresetUpgradeWorkshopLevel.slice(s0, s0 + 20) : [];
        const defSlice = Array.isArray(r.PresetUpgradeWorkshopDefenseLevel) ? r.PresetUpgradeWorkshopDefenseLevel.slice(s0, s0 + 20) : [];
        const utlSlice = Array.isArray(r.PresetUpgradeWorkshopUtilityLevel) ? r.PresetUpgradeWorkshopUtilityLevel.slice(s0, s0 + 20) : [];

        atkDefs.forEach((d, i) => { levels[d.key] = Number(atkSlice[i]) || 0; });
        defDefs.forEach((d, i) => { levels[d.key] = Number(defSlice[i]) || 0; });
        utlDefs.forEach((d, i) => { levels[d.key] = Number(utlSlice[i]) || 0; });

        const enhAtk = Array.isArray(r.PresetEnhancementLevel) ? r.PresetEnhancementLevel.slice(s0, s0 + 20) : [];
        const enhDef = Array.isArray(r.PresetEnhancementDefenseLevel) ? r.PresetEnhancementDefenseLevel.slice(s0, s0 + 20) : [];
        const enhUtl = Array.isArray(r.PresetEnhancementUtilityLevel) ? r.PresetEnhancementUtilityLevel.slice(s0, s0 + 20) : [];

        const enhancementLevels = {
            WSP_DAMAGE: Number(enhAtk.at(0)) || 0,
            WSP_REND_ARMOR: Number(enhAtk.at(1)) || 0,
            WSP_CRITICAL_FACTOR: Number(enhAtk.at(2)) || 0,
            WSP_DAMAGE_PER_METER: Number(enhAtk.at(3)) || 0,
            WSP_SUPER_CRIT_MULTI: Number(enhAtk.at(4)) || 0,
            WSP_ATTACK_SPEED: Number(enhAtk.at(5)) || 0,
            WSP_HEALTH: Number(enhDef.at(0)) || 0,
            WSP_HEALTH_REGEN: Number(enhDef.at(1)) || 0,
            WSP_DEFENSE_ABSOLUTE: Number(enhDef.at(2)) || 0,
            WSP_LAND_MINE_DAMAGE: Number(enhDef.at(3)) || 0,
            WSP_WALL_HEALTH: Number(enhDef.at(4)) || 0,
            WSP_ORB_SIZE: Number(enhDef.at(5)) || 0,
            WSP_CASH_BONUS: Number(enhUtl.at(0)) || 0,
            WSP_COIN_BONUS: Number(enhUtl.at(1)) || 0,
            WSP_CELLS_PER_KILL_BONUS: Number(enhUtl.at(2)) || 0,
            WSP_FREE_UPGRADES: Number(enhUtl.at(3)) || 0,
            WSP_RECOVERY_PACKAGE: Number(enhUtl.at(4)) || 0,
            WSP_ENEMY_LEVEL_SKIP: Number(enhUtl.at(5)) || 0
        };
        return { levels, enhancementLevels };
    };

    const selectedPresetObj = buildPresetFromSdk(pIdx);
    const levelsMap = selectedPresetObj.levels || {};
    const enhMap = selectedPresetObj.enhancementLevels || {};

    const formatCoinsShort = (n) => (typeof fmtVal === 'function' ? fmtVal(Number(n) || 0) : String(n || 0));

    const truncCoins = (n) => {
        const num = Number(n) || 0;
        if (num < 1e3) return formatCoinsShort(num);
        const t = Math.floor(Math.log10(num) / 3 + 1e-12);
        const unit = 10 ** (t * 3);
        const floored = Math.floor((num / unit) * 100) / 100;
        return formatCoinsShort(floored * unit);
    };
    const sdkDefs = Array.isArray(ws.definitions) ? ws.definitions : [];
    const getCatDefs = (cat) => sdkDefs.filter((d) => d && d.category === cat);

    const ENH_DEFS = {
        attack: Array.of(
            { key: 'WSP_DAMAGE', name: 'Damage+', maxLevel: 400, step: 0.01, fmt: (lv) => 'x' + (1 + lv * 0.01).toFixed(2) },
            { key: 'WSP_REND_ARMOR', name: 'Rend Armor Mult+', maxLevel: 400, step: 0.01, fmt: (lv) => 'x' + (1 + lv * 0.01).toFixed(2) },
            { key: 'WSP_CRITICAL_FACTOR', name: 'Critical Factor+', maxLevel: 400, step: 0.01, fmt: (lv) => 'x' + (1 + lv * 0.01).toFixed(2) },
            { key: 'WSP_DAMAGE_PER_METER', name: 'Damage / Meter+', maxLevel: 400, step: 0.01, fmt: (lv) => 'x' + (1 + lv * 0.01).toFixed(2) },
            { key: 'WSP_SUPER_CRIT_MULTI', name: 'Super Crit Mult+', maxLevel: 400, step: 0.01, fmt: (lv) => 'x' + (1 + lv * 0.01).toFixed(2) },
            { key: 'WSP_ATTACK_SPEED', name: 'Attack Speed+', maxLevel: 75, step: 0.01, fmt: (lv) => 'x' + (1 + lv * 0.01).toFixed(2) }
        ),
        defense: Array.of(
            { key: 'WSP_HEALTH', name: 'Health+', maxLevel: 400, step: 0.01, fmt: (lv) => 'x' + (1 + lv * 0.01).toFixed(2) },
            { key: 'WSP_HEALTH_REGEN', name: 'Health Regen+', maxLevel: 400, step: 0.01, fmt: (lv) => 'x' + (1 + lv * 0.01).toFixed(2) },
            { key: 'WSP_DEFENSE_ABSOLUTE', name: 'Defense Absolute+', maxLevel: 400, step: 0.01, fmt: (lv) => 'x' + (1 + lv * 0.01).toFixed(2) },
            { key: 'WSP_LAND_MINE_DAMAGE', name: 'Land Mine Damage+', maxLevel: 400, step: 0.01, fmt: (lv) => 'x' + (1 + lv * 0.01).toFixed(2) },
            { key: 'WSP_WALL_HEALTH', name: 'Wall Health+', maxLevel: 400, step: 0.01, fmt: (lv) => 'x' + (1 + lv * 0.01).toFixed(2) },
            { key: 'WSP_ORB_SIZE', name: 'Orb Size+', maxLevel: 200, step: 0.01, fmt: (lv) => 'x' + (1 + lv * 0.01).toFixed(2) }
        ),
        utility: Array.of(
            { key: 'WSP_CASH_BONUS', name: 'Cash Bonus+', maxLevel: 300, step: 0.01, fmt: (lv) => 'x' + (1 + lv * 0.01).toFixed(2) },
            { key: 'WSP_COIN_BONUS', name: 'Coins / Kill Bonus+', maxLevel: 200, step: 0.01, fmt: (lv) => 'x' + (1 + lv * 0.01).toFixed(2) },
            { key: 'WSP_CELLS_PER_KILL_BONUS', name: 'Cells / Kill Bonus+', maxLevel: 200, step: 0.01, fmt: (lv) => 'x' + (1 + lv * 0.01).toFixed(2) },
            { key: 'WSP_FREE_UPGRADES', name: 'Free Upgrades+', maxLevel: 100, step: 0.01, fmt: (lv) => 'x' + (1 + lv * 0.01).toFixed(2) },
            { key: 'WSP_RECOVERY_PACKAGE', name: 'Recovery Package+', maxLevel: 400, step: 0.01, fmt: (lv) => 'x' + (1 + lv * 0.01).toFixed(2) },
            { key: 'WSP_ENEMY_LEVEL_SKIP', name: 'Enemy Level Skip+', maxLevel: 60, step: 0.01, fmt: (lv) => 'x' + (1 + lv * 0.01).toFixed(2) }
        )
    };

    const isEnhMode = window.__WS_MODE === 'enhancements';
    const WS_UNLOCK_GROUPS = Array.of(
        Array.of('Critical Chance', 'Critical Factor'),
        Array.of('Range', 'Damage / Meter'),
        Array.of('Multishot Chance', 'Multishot Targets'),
        Array.of('Rapid Fire Chance', 'Rapid Fire Duration'),
        Array.of('Bounce Shot Chance', 'Bounce Shot Targets', 'Bounce Shot Range'),
        Array.of('Super Crit Chance', 'Super Crit Mult'),
        Array.of('Rend Armor Chance', 'Rend Armor Mult'),
        Array.of('Health', 'Health Regen'),
        Array.of('Defense Percent', 'Defense Absolute'),
        Array.of('Thorns', 'Lifesteal'),
        Array.of('Knockback Chance', 'Knockback Force'),
        Array.of('Orb Speed', 'Orbs'),
        Array.of('Shockwave Size', 'Shockwave Frequency'),
        Array.of('Land Mine Chance', 'Land Mine Damage', 'Land Mine Radius'),
        Array.of('Wall Health', 'Wall Rebuild'),
        Array.of('Cash Bonus', 'Cash / Wave'),
        Array.of('Coins / Kill Bonus', 'Coins / Wave'),
        Array.of('Free Attack Upgrade', 'Free Defense Upgrade', 'Free Utility Upgrade'),
        Array.of('Recovery Amount', 'Max Recovery', 'Package Chance'),
        Array.of('Enemy Attack Level Skip', 'Enemy Health Level Skip')
    );

    const isItemGroupUnlocked = (itemKey) => {
        const grp = WS_UNLOCK_GROUPS.find((g) => g.includes(itemKey));
        return grp ? grp.some((k) => (Number(levelsMap[k]) || 0) > 0) : false;
    };

    const renderWorkshopColumn = (title, items) => {
        let highestBoughtIdx = -1;
        items.forEach((item, idx) => {
            if ((Number(levelsMap[item.key]) || 0) > 0) highestBoughtIdx = idx;
        });

        const tierUnlockedArr = catKey === 'attack'
            ? (Array.isArray(r.EnhancementTierUnlocked) ? r.EnhancementTierUnlocked : [])
            : (catKey === 'defense'
                ? (Array.isArray(r.EnhancementDefenseTierUnlocked) ? r.EnhancementDefenseTierUnlocked : [])
                : (Array.isArray(r.EnhancementUtilityTierUnlocked) ? r.EnhancementUtilityTierUnlocked : []));

        let highestBoughtIdx = -1;
        items.forEach((it, i) => {
            if ((Number(enhMap[it.key]) || 0) > 0) highestBoughtIdx = i;
        });

        const cards = items.map((item, idx) => {
            const lv = Math.max(0, Number(enhMap[item.key]) || 0);
            const maxLv = Number(item.maxLevel) || 0;
            const reqSpent = idx === 0 ? 0 : (discountedThresholds[idx - 1] || Infinity);
            const isUnlocked = lv > 0
                || Boolean(tierUnlockedArr[idx])
                || idx <= highestBoughtIdx
                || (highestBoughtIdx >= 0 && spent >= reqSpent);
            const isZeroLv = isUnlocked && lv === 0;
            const isMaxed = isUnlocked && maxLv > 0 && lv >= maxLv;
            const multTxt = item.fmt(lv);
            const pillTxt = isUnlocked ? `${lv} / ${maxLv}` : 'Locked';
            const pillColor = !isUnlocked ? '#64748b' : (isMaxed ? '#FFB51E' : (isZeroLv ? '#94a3b8' : '#38bdf8'));
            const cardOpacity = !isUnlocked ? '0.48' : (isZeroLv ? '0.82' : '1');
            return `<div style="background:#0f172a;border:1.5px solid ${isUnlocked ? 'rgba(56,189,248,0.4)' : 'rgba(148,163,184,0.2)'};border-radius:10px;padding:11px 13px;display:flex;justify-content:space-between;align-items:center;gap:10px;opacity:${cardOpacity};">
                <div style="min-width:0;text-align:left;">
                    <div style="color:${isUnlocked ? '#ffffff' : '#94a3b8'};font-size:0.86rem;font-weight:900;">${item.name}</div>
                    <div style="color:#38bdf8;font-size:0.74rem;font-weight:800;font-family:Consolas,monospace;margin-top:2px;">Bonus: ${multTxt}</div>
                </div>
                <div style="background:#131d33;border:1px solid ${isUnlocked ? 'rgba(56,189,248,0.34)' : 'rgba(148,163,184,0.2)'};border-radius:7px;padding:5px 10px;font-family:Consolas,monospace;font-size:0.82rem;font-weight:900;color:${pillColor};flex-shrink:0;">
                    ${pillTxt}
                </div>
            </div>`;
        }).join('');

        return `<div style="background:rgba(15,23,42,0.92);border:1.5px solid rgba(56,189,248,0.32);border-radius:14px;overflow:hidden;display:flex;flex-direction:column;">
            <div style="background:#131d33;border-bottom:1px solid rgba(56,189,248,0.25);padding:12px 14px;text-align:center;">
                <h3 style="color:#ffffff;font-size:1.46rem;font-weight:900;letter-spacing:0.4px;margin:0;">${title}</h3>
            </div>
            <div style="padding:10px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;">
                ${cards}
            </div>
        </div>`;
    };


    const getLabLv = (re) => {
        const found = allLabs.find((l) => l.name && re.test(l.name));
        return found ? (Number(found.level) || 0) : 0;
    };

    const harmonyNodes = Array.isArray(sdk.vault?.harmonyNodes) ? sdk.vault.harmonyNodes : [];
    const powerNodes = Array.isArray(sdk.vault?.powerNodes) ? sdk.vault.powerNodes : [];
    const allVaultNodes = [...harmonyNodes, ...powerNodes];

    let enhVaultDiscPct = 0;
    for (const node of allVaultNodes) {
        if (node && node.unlocked && /discount enhancements|enhancement.*discount/i.test(String(node.name || ''))) {
            const m = String(node.name).match(/([\d.]+)%/);
            if (m) enhVaultDiscPct += parseFloat(m) || 0;
        }
    }

    const getCatDiscInfo = (catKey) => {
        const labRe = catKey === 'attack'
            ? /enhancement attack - coin discount/i
            : (catKey === 'defense' ? /enhancement defense - coin discount/i : /enhancement utility - coin discount/i);
        const labDiscPct = getLabLv(labRe) * 0.5;
        const mult = Math.max(0.1, (1 - labDiscPct / 100) * (1 - enhVaultDiscPct / 100));
        const totalDiscPct = (1 - mult) * 100;
        return { mult, totalDiscPct };
    };

    const BASE_ENH_THRESHOLDS = Array.of(
        5e10, 5e11, 5e12, 5e13, 5e14,
        5e15, 5e16, 5e17, 5e18, 5e19,
        5e20, 5e21, 5e22, 5e23, 5e24
    );

    const calcPresetEnhSpent = (items, mapObj, costMult) => {
        const slotBases = Array.of(5e7, 5e8, 5e9, 5e10, 5e11, 5e12);
        let total = 0;
        items.forEach((it, idx) => {
            const lv = Math.max(0, Number(mapObj[it.key]) || 0);
            const base = slotBases.at(idx) || 5e7;
            for (let k = 1; k <= lv; k++) {
                total += base * Math.pow(1.158, k - 1) * costMult;
            }
        });
        return total;
    };
    const renderEnhColumn = (catKey, title, items, sdkSpent) => {
        const { mult: costMult, totalDiscPct } = getCatDiscInfo(catKey);
        const spent = (pIdx === activeCurIdx)
            ? (Number(sdkSpent) || 0)
            : calcPresetEnhSpent(items, enhMap, costMult);

        const activeCount = items.filter((it) => (Number(enhMap[it.key]) || 0) > 0).length;
        const minTierIdx = Math.max(0, activeCount - 1);
        const discountedThresholds = BASE_ENH_THRESHOLDS.map((t) => t * costMult);
        const nextThreshold = discountedThresholds.find((t, idx) => idx >= minTierIdx && spent < t) || null;
        const remaining = nextThreshold ? Math.max(0, nextThreshold - spent) : 0;
        const nextTxt = nextThreshold ? formatCoinsShort(nextThreshold) : 'MAX';
        const pct = nextThreshold ? Math.min(100, (spent / nextThreshold) * 100) : 100;

        const cards = items.map((item) => {
            const lv = Math.max(0, Number(enhMap[item.key]) || 0);
            const maxLv = Number(item.maxLevel) || 0;
            const isUnlocked = lv > 0;
            const isMaxed = isUnlocked && maxLv > 0 && lv >= maxLv;
            const multTxt = item.fmt(lv);
            const pillTxt = isUnlocked ? `${lv} / ${maxLv}` : 'Locked';
            const pillColor = !isUnlocked ? '#64748b' : (isMaxed ? '#FFB51E' : '#38bdf8');
            return `<div style="background:#0f172a;border:1.5px solid ${isUnlocked ? 'rgba(56,189,248,0.4)' : 'rgba(148,163,184,0.2)'};border-radius:10px;padding:11px 13px;display:flex;justify-content:space-between;align-items:center;gap:10px;opacity:${isUnlocked ? '1' : '0.48'};">
                <div style="min-width:0;text-align:left;">
                    <div style="color:${isUnlocked ? '#ffffff' : '#94a3b8'};font-size:0.86rem;font-weight:900;">${item.name}</div>
                    <div style="color:#38bdf8;font-size:0.74rem;font-weight:800;font-family:Consolas,monospace;margin-top:2px;">Bonus: ${multTxt}</div>
                </div>
                <div style="background:#131d33;border:1px solid ${isUnlocked ? 'rgba(56,189,248,0.34)' : 'rgba(148,163,184,0.2)'};border-radius:7px;padding:5px 10px;font-family:Consolas,monospace;font-size:0.82rem;font-weight:900;color:${pillColor};flex-shrink:0;">
                    ${pillTxt}
                </div>
            </div>`;
        }).join('');


        return `<div style="background:rgba(15,23,42,0.92);border:1.5px solid rgba(56,189,248,0.32);border-radius:14px;overflow:hidden;display:flex;flex-direction:column;">
            <div style="background:#131d33;border-bottom:1px solid rgba(56,189,248,0.25);padding:12px 14px;text-align:center;">
                <h3 style="color:#ffffff;font-size:1.46rem;font-weight:900;letter-spacing:0.4px;margin:0;">${title}</h3>
                ${totalDiscPct > 0 ? `<div style="color:#38bdf8;font-size:0.68rem;font-weight:800;margin-top:2px;">Lab &amp; Vault Discount: -${totalDiscPct.toFixed(1)}%</div>` : ''}
            </div>
            <div style="padding:11px;display:flex;flex-direction:column;gap:8px;flex:1;">
                ${cards}
            </div>
            <div style="background:#131d33;border-top:1px solid rgba(56,189,248,0.25);padding:12px 14px;display:flex;flex-direction:column;gap:5px;text-align:center;">
                <div style="color:#94a3b8;font-size:0.66rem;font-weight:800;letter-spacing:0.9px;text-transform:uppercase;">Spent / Next Unlock</div>
                <div style="font-family:Consolas,monospace;font-size:1.12rem;font-weight:900;color:#ffffff;">
                    <span style="color:#38bdf8;">${formatCoinsShort(spent)}</span> <span style="color:#64748b;">/</span> ${nextTxt}
                </div>
                <div style="color:#94a3b8;font-size:0.72rem;font-weight:800;font-family:Consolas,monospace;">
                    ${nextThreshold ? `Unlock after spending: ${truncCoins(remaining)}` : 'All Tiers Unlocked'}
                </div>
                <div style="width:100%;height:6px;background:#0f172a;border-radius:999px;overflow:hidden;border:1px solid rgba(56,189,248,0.25);margin-top:2px;">
                    <div style="width:${pct.toFixed(1)}%;height:100%;background:linear-gradient(90deg,#0284c7,#38bdf8);"></div>
                </div>
            </div>
        </div>`;
    };
    const presetButtonsHtml = presetNames
        .slice(0, maxUnlockedIdx + 1)
        .map((pName, idx) => {
            const selected = idx === pIdx;
            const isEquipped = idx === activeCurIdx;
            const cleanName = String(pName || `Preset ${idx + 1}`);
            return `<button type="button" onclick="window.setWorkshopPreset(${idx})" style="background:${selected ? 'rgba(56,189,248,0.2)' : '#0f172a'};border:1.5px solid ${selected ? '#38bdf8' : 'rgba(148,163,184,0.25)'};color:${selected ? '#ffffff' : '#94a3b8'};border-radius:9px;padding:6px 13px;font-size:0.78rem;font-weight:900;cursor:pointer;display:inline-flex;align-items:center;gap:6px;">
                <span>${cleanName}</span>
                ${isEquipped ? `<span style="background:rgba(56,189,248,0.22);border:1px solid #38bdf8;color:#38bdf8;font-size:0.6rem;padding:1px 6px;border-radius:999px;">ACTIVE</span>` : ''}
            </button>`;
        }).join('');
    const sections = !isEnhMode
        ? [
            `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));gap:12px;align-items:start;width:100%;">
                ${renderWorkshopColumn('Attack', getCatDefs('attack'))}
                ${renderWorkshopColumn('Defense', getCatDefs('defense'))}
                ${renderWorkshopColumn('Utility', getCatDefs('utility'))}
            </div>`
        ]
        : [
            `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:12px;align-items:start;width:100%;">
                ${renderEnhColumn('attack', 'Attack', ENH_DEFS.attack, meta.totalCoinsSpentAttackEnhancements)}
                ${renderEnhColumn('defense', 'Defense', ENH_DEFS.defense, meta.totalCoinsSpentDefenseEnhancements)}
                ${renderEnhColumn('utility', 'Utility', ENH_DEFS.utility, meta.totalCoinsSpentUtilityEnhancements)}
            </div>`
        ];

    const totalBought = Number(meta.totalUpgradesBought) || 0;
    const totalCoinsWs = formatCoinsShort(meta.totalCoinsSpentWorkshop);
    const totalCoinsEnh = formatCoinsShort(meta.totalCoinsSpentEnhancements);
    return `<div style="background:linear-gradient(180deg,rgba(15,23,42,0.92),rgba(11,18,34,0.94));border:1px solid rgba(56,189,248,0.35);border-top:3px solid #38bdf8;border-radius:18px;padding:clamp(18px,2.4vw,26px);box-shadow:0 22px 55px rgba(0,0,0,0.65);display:flex;flex-direction:column;gap:14px;">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;padding-bottom:12px;border-bottom:1px solid rgba(148,163,184,0.14);flex-shrink:0;text-align:left;">
            <div style="display:flex;align-items:center;gap:12px;">
                ${svgs?.SVG_TOWER || ''}
                <div>
                    <div style="color:#38bdf8;font-size:0.7rem;font-weight:800;letter-spacing:1.3px;text-transform:uppercase;">Tower Dashboard &bull;</div>
                    <h2 style="color:#ffffff;font-size:1.5rem;font-weight:900;">Workshop &amp; Enhancements</h2>
                </div>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:8px;">
                <div style="background:#0f172a;border:1px solid rgba(56,189,248,0.32);border-radius:9px;padding:6px 12px;text-align:center;">
                    <div style="color:#94a3b8;font-size:0.62rem;font-weight:800;">WORKSHOP SPENT</div>
                    <div style="color:#ffffff;font-size:0.95rem;font-weight:900;font-family:Consolas,monospace;">${totalCoinsWs}</div>
                </div>
                <div style="background:#0f172a;border:1px solid rgba(56,189,248,0.32);border-radius:9px;padding:6px 12px;text-align:center;">
                    <div style="color:#94a3b8;font-size:0.62rem;font-weight:800;">ENHANCEMENTS SPENT</div>
                    <div style="color:#ffffff;font-size:0.95rem;font-weight:900;font-family:Consolas,monospace;">${totalCoinsEnh}</div>
                </div>
            </div>
        </div>

        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;flex-shrink:0;">
            <div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;">
                ${presetButtonsHtml}
            </div>
            <div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;">
                <button type="button" onclick="window.setWorkshopMode('workshop')" style="background:${!isEnhMode ? 'rgba(56,189,248,0.22)' : '#0f172a'};border:1.5px solid ${!isEnhMode ? '#38bdf8' : 'rgba(148,163,184,0.25)'};color:${!isEnhMode ? '#ffffff' : '#94a3b8'};border-radius:8px;padding:6px 13px;font-size:0.78rem;font-weight:900;cursor:pointer;">Workshop</button>
                <button type="button" onclick="window.setWorkshopMode('enhancements')" style="background:${isEnhMode ? 'rgba(56,189,248,0.22)' : '#0f172a'};border:1.5px solid ${isEnhMode ? '#38bdf8' : 'rgba(148,163,184,0.25)'};color:${isEnhMode ? '#ffffff' : '#94a3b8'};border-radius:8px;padding:6px 13px;font-size:0.78rem;font-weight:900;cursor:pointer;">Enhancements Shop</button>
            </div>
        </div>

        <div style="flex:1;min-height:0;overflow-y:auto;padding-right:6px;">
            <div style="display:flex;flex-direction:column;gap:12px;width:100%;">
                ${sections.join('')}
            </div>
        </div>
    </div>`;
};
