window.TOWER_PAGES = window.TOWER_PAGES || {};

window.TOWER_PAGES.slot17 = function renderModuleRerollSimPage({ fullData, raw, svgs }) {
    const sdk = fullData?.sdk || {};
    const r = fullData?.fullRawPlayerData || raw || {};
    const labsList = Array.isArray(sdk.labs?.researches) ? sdk.labs.researches : [];

    const TYPE_META = [
        { key: 'Cannon', label: 'Cannon', icon: 'currencies/cannon_shard_icon.png', desc: 'Attack Speed, Crit, Multishot & Rend' },
        { key: 'Armor', label: 'Armor', icon: 'currencies/armor_shard_icon.png', desc: 'Defense %, Wall Health, Regen & Thorns' },
        { key: 'Generator', label: 'Generator', icon: 'currencies/generator_shard_icon.png', desc: 'Coins/Kill, ELS, Free Upgrades & Packages' },
        { key: 'Core', label: 'Core', icon: 'currencies/core_shard_icon.png', desc: 'Golden Tower, Black Hole, DW, CL & SL' }
    ];

    const MODULES_BY_TYPE = {
        Cannon: [
            { name: 'Astral Deliverance', icon: 'cannon/u/ad.png', unique: true },
            { name: 'Being Annihilator', icon: 'cannon/u/ba.png', unique: true },
            { name: 'Death Penalty', icon: 'cannon/u/dp.png', unique: true },
            { name: 'Havoc Bringer', icon: 'cannon/u/hb.png', unique: true },
            { name: 'Shrink Ray', icon: 'cannon/u/sr.png', unique: true },
            { name: 'Amplifying Strike', icon: 'cannon/u/as.png', unique: true },
            { name: 'Gravimetric Strike', icon: 'cannon/u/gs.png', unique: true },
            { name: 'Bounce Blitzer', icon: 'cannon/nu/nu_bb.png', unique: false },
            { name: 'Omniboost', icon: 'cannon/nu/nu_ob.png', unique: false },
            { name: 'Rapidfire', icon: 'cannon/nu/nu_rb.png', unique: false },
            { name: 'Sub-Zero', icon: 'cannon/nu/nu_sb.png', unique: false },
            { name: 'Electron Cannon', icon: 'cannon/nu/nu_ec.png', unique: false },
            { name: 'Micro Cannon', icon: 'cannon/nu/nu_mc.png', unique: false }
        ],
        Armor: [
            { name: 'Anti-Cube Portal', icon: 'armor/u/acp.png', unique: true },
            { name: 'Negative Mass Projector', icon: 'armor/u/nmp.png', unique: true },
            { name: 'Space Displacer', icon: 'armor/u/sd.png', unique: true },
            { name: 'Wormhole Redirector', icon: 'armor/u/wr.png', unique: true },
            { name: 'Sharp Fortitude', icon: 'armor/u/sf.png', unique: true },
            { name: 'Orbital Augment', icon: 'armor/u/oa.png', unique: true },
            { name: 'Stasis Pulse', icon: 'armor/u/sp.png', unique: true },
            { name: 'Diamond Nanowall', icon: 'armor/nu/nu_dn.png', unique: false },
            { name: 'Nano Intercept', icon: 'armor/nu/nu_ni.png', unique: false },
            { name: 'Photon Counter', icon: 'armor/nu/nu_pc.png', unique: false },
            { name: 'Solar Reflector', icon: 'armor/nu/nu_sr.png', unique: false },
            { name: 'Electron Barrier', icon: 'armor/nu/nu_eb.png', unique: false },
            { name: 'Micro Barrier', icon: 'armor/nu/nu_mb.png', unique: false }
        ],
        Generator: [
            { name: 'Black Hole Digestor', icon: 'generator/u/bhd.png', unique: true },
            { name: 'Galaxy Compressor', icon: 'generator/u/gc.png', unique: true },
            { name: 'Pulsar Harvester', icon: 'generator/u/ph.png', unique: true },
            { name: 'Singularity Harness', icon: 'generator/u/sh.png', unique: true },
            { name: 'Project Funding', icon: 'generator/u/pf.png', unique: true },
            { name: 'Restorative Bonus', icon: 'generator/u/rb.png', unique: true },
            { name: 'Inertia Thruster', icon: 'generator/u/it.png', unique: true },
            { name: 'Orbital Sail', icon: 'generator/nu/nu_os.png', unique: false },
            { name: 'Stellar Lift', icon: 'generator/nu/nu_sl.png', unique: false },
            { name: 'Astral Reactor', icon: 'generator/nu/nu_ar.png', unique: false },
            { name: 'Solar Drive', icon: 'generator/nu/nu_sds.png', unique: false },
            { name: 'Electron Core', icon: 'generator/nu/nu_ec.png', unique: false },
            { name: 'Micro Core', icon: 'generator/nu/nu_mc.png', unique: false }
        ],
        Core: [
            { name: 'Dimension Core', icon: 'core/u/dc.png', unique: true },
            { name: 'Harmony Conductor', icon: 'core/u/hc.png', unique: true },
            { name: 'Multiverse Nexus', icon: 'core/u/mvn.png', unique: true },
            { name: 'Om Chip', icon: 'core/u/oc.png', unique: true },
            { name: 'Primordial Collapse', icon: 'core/u/pc.png', unique: true },
            { name: 'Magnetic Hook', icon: 'core/u/mh.png', unique: true },
            { name: 'Temporal Beacon', icon: 'core/u/tb.png', unique: true },
            { name: 'Eon Mind', icon: 'core/nu/nu_em.png', unique: false },
            { name: 'Galacton', icon: 'core/nu/nu_gl.png', unique: false },
            { name: 'Matrix Sim', icon: 'core/nu/nu_ms.png', unique: false },
            { name: 'Electron Conduit', icon: 'core/nu/nu_ec.png', unique: false },
            { name: 'Micro Conduit', icon: 'core/nu/nu_mc.png', unique: false }
        ]
    };
    const RARITY_ORDER = ['Common', 'Rare', 'Epic', 'Legendary', 'Mythic', 'Ancestral'];
    const RARITY_COLORS = { Common: '#94a3b8', Rare: '#38bdf8', Epic: '#c084fc', Legendary: '#facc15', Mythic: '#f87171', Ancestral: '#4ade80' };
    const RARITY_CAPS = { Common: 20, Rare: 30, Epic: 60, Legendary: 100, Mythic: 140, Ancestral: 200 };
    const REROLL_COSTS = new Array(40, 160, 500, 1000, 1600, 2250, 3000);
    const RARITY_WEIGHTS = { Common: 0.462, Rare: 0.40, Epic: 0.10, Legendary: 0.025, Mythic: 0.01, Ancestral: 0.003 };

    const FALLBACK_POOLS = {
        Cannon: ['Attack Speed', 'Critical Chance', 'Critical Factor', 'Attack Range', 'Damage / Meter', 'Multishot Chance', 'Multishot Targets', 'Rapid Fire Chance', 'Rapid Fire Duration', 'Bounce Shot Chance', 'Bounce Shot Targets', 'Bounce Shot Range', 'Super Crit Chance', 'Super Crit Mult', 'Rend Armor Chance', 'Rend Armor Mult'],
        Armor: ['Health Regen', 'Defense %', 'Defense Absolute', 'Thorns', 'Lifesteal', 'Knockback Chance', 'Knockback Force', 'Orb Speed', 'Orbs', 'Shockwave Size', 'Shockwave Frequency', 'Land Mine Chance', 'Land Mine Damage', 'Land Mine Radius', 'Death Defy', 'Wall Health', 'Wall Rebuild'],
        Generator: ['Cash Bonus', 'Cash / Wave', 'Coins / Kill Bonus', 'Coins / Wave', 'Free Attack Upgrade', 'Free Defense Upgrade', 'Free Utility Upgrade', 'Recovery Amount', 'Max Recovery', 'Package Chance', 'Enemy Attack Level Skip', 'Enemy Health Level Skip', 'Interest / Wave', 'Max Interest'],
        Core: ['Chain Lightning - Damage', 'Chain Lightning - Quantity', 'Chain Lightning - Chance', 'Smart Missiles - Damage', 'Smart Missiles - Quantity', 'Smart Missiles - Cooldown', 'Death Wave - Damage', 'Death Wave - Quantity', 'Death Wave - Cooldown', 'Chrono Field - Duration', 'Chrono Field - Speed Reduction', 'Chrono Field - Cooldown', 'Inner Land Mines - Damage', 'Inner Land Mines - Quantity', 'Inner Land Mines - Cooldown', 'Golden Tower - Bonus', 'Golden Tower - Duration', 'Golden Tower - Cooldown', 'Poison Swamp - Damage', 'Poison Swamp - Duration', 'Poison Swamp - Cooldown', 'Black Hole - Size', 'Black Hole - Duration', 'Black Hole - Cooldown', 'Spotlight - Bonus', 'Spotlight - Angle', 'Spotlight - Quantity']
    };

    const getPoolForType = (modType) => {
        const catObj = sdk.substatCatalog?.[modType];
        if (catObj && Array.isArray(catObj.substats) && catObj.substats.length > 0) {
            return catObj.substats.map((s) => ({
                label: String(s.label || ''),
                valuesByRarity: s.valuesByRarity || {},
                availableRarities: Array.isArray(s.availableRarities) ? s.availableRarities : RARITY_ORDER
            }));
        }
        return (FALLBACK_POOLS[modType] || []).map((lbl) => ({ label: lbl, valuesByRarity: {}, availableRarities: RARITY_ORDER }));
    };

    const getSlotCountForLevel = (lv) => {
        const n = Math.max(1, Number(lv) || 1);
        if (n >= 201) return 7;
        if (n >= 161) return 6;
        if (n >= 141) return 5;
        if (n >= 101) return 4;
        if (n >= 41) return 3;
        return 2;
    };

    const getAssetUrl = (relPath) => (typeof resolveAssetPath === 'function' ? resolveAssetPath(relPath) : `assets/${relPath}`);
    const getModImgUrl = (relPath) => getAssetUrl(`modules/${relPath}`);
    const getRarityBgUrl = (modType, rarityLabel) => {
        const cat = String(modType || 'cannon').toLowerCase();
        const clean = String(rarityLabel || 'Common').trim().toLowerCase();
        if (clean.startsWith('ancestral')) return getAssetUrl(`modules/${cat}/bg/bg_ancestral.png`);
        const base = clean.replace('+', '').trim() || 'common';
        return getAssetUrl(`modules/${cat}/bg/bg_${base}.png`);
    };
    const getBanCapForType = (modType) => {
        const kw = modType.toLowerCase();
        const found = labsList.find((l) => l && /ban/i.test(`${l.slug || ''} ${l.displayName || ''}`) && new RegExp(kw, 'i').test(`${l.slug || ''} ${l.displayName || ''}`));
        return Math.max(0, Number(found?.level) || 0);
    };

    let rerollDiscPct = 0;
    for (const l of labsList) {
        if (!l) continue;
        const txt = `${l.slug || ''} ${l.displayName || ''}`;
        if (/reroll.*cost|reroll.*discount/i.test(txt)) rerollDiscPct += (Number(l.level) || 0) * 1.0;
    }
    const allVaultNodes = [...(Array.isArray(sdk.vault?.harmonyNodes) ? sdk.vault.harmonyNodes : []), ...(Array.isArray(sdk.vault?.powerNodes) ? sdk.vault.powerNodes : [])];
    for (const node of allVaultNodes) {
        if (node && node.unlocked && /reroll.*cost|reroll.*discount/i.test(String(node.name || ''))) {
            const m = String(node.name).match(/([\d.]+)%/);
            if (m) rerollDiscPct += parseFloat(m) || 0;
        }
    }
    const rerollCostMult = Math.max(0.1, 1 - rerollDiscPct / 100);

    if (!window.__RS_STATE) {
        window.__RS_STATE = {
            step: 'type',
            type: 'Cannon',
            moduleName: 'Astral Deliverance',
            rarity: 'Ancestral',
            level: 141,
            slots: [],
            bans: { Cannon: [], Armor: [], Generator: [], Core: [] },
            initializedBans: false,
            calcResult: null,
            animating: false,
            animFrame: 0
        };
    }
    const st = window.__RS_STATE;

    if (!st.initializedBans) {
        st.initializedBans = true;
        ['Cannon', 'Armor', 'Generator', 'Core'].forEach((t) => {
            const rawArr = r[`${t}SubstatBans`];
            const pool = getPoolForType(t);
            if (Array.isArray(rawArr)) st.bans[t] = rawArr.map((idx) => pool[Number(idx)]?.label).filter(Boolean);
        });
    }
    const syncSlotsArray = () => {
        const needed = getSlotCountForLevel(st.level);
        const pool = getPoolForType(st.type);
        while (st.slots.length < needed) {
            const used = new Set(st.slots.map((x) => x.label));
            const nextSub = pool.find((p) => !used.has(p.label)) || pool[0] || { label: 'Attack Speed', valuesByRarity: {} };
            st.slots.push({ label: nextSub.label, rarity: st.rarity, locked: false, active: st.slots.length === 0 });
        }
        if (st.slots.length > needed) st.slots.length = needed;
    };
    syncSlotsArray();

    const rerenderSim = () => {
        if (typeof renderActivePage === 'function' && Number(ACTIVE_SLOT) === 17) renderActivePage(17);
    };

    window.setSimStep = (nextStep) => {
        if (window.__RS_ANIM_TIMER) clearInterval(window.__RS_ANIM_TIMER);
        st.animating = false;
        st.step = nextStep;
        syncSlotsArray();
        rerenderSim();
    };

    window.pickSimType = (newType) => {
        st.type = newType;
        const firstMod = MODULES_BY_TYPE[newType]?.[0];
        st.moduleName = firstMod ? firstMod.name : newType;
        st.slots = [];
        st.calcResult = null;
        st.animating = false;
        st.step = 'module';
        syncSlotsArray();
        rerenderSim();
    };

    window.pickSimModule = (modName) => {
        st.moduleName = modName;
        const modObj = (MODULES_BY_TYPE[st.type] || []).find((m) => m.name === modName);
        if (modObj?.unique && RARITY_ORDER.indexOf(st.rarity) < 2) st.rarity = 'Epic';
        st.calcResult = null;
        st.animating = false;
        st.step = 'config';
        syncSlotsArray();
        rerenderSim();
    };

    window.setSimRarity = (newRar) => {
        st.rarity = newRar;
        const maxCap = RARITY_CAPS[newRar] || 200;
        if (st.level > maxCap) st.level = maxCap;
        const maxIdx = RARITY_ORDER.indexOf(newRar);
        st.slots.forEach((s) => { if (RARITY_ORDER.indexOf(s.rarity) > maxIdx) s.rarity = newRar; });
        st.calcResult = null;
        st.animating = false;
        syncSlotsArray();
        rerenderSim();
    };

    window.setSimLevel = (newLv) => {
        const maxCap = RARITY_CAPS[st.rarity] || 200;
        st.level = Math.max(1, Math.min(maxCap, Number(newLv) || 1));
        st.calcResult = null;
        st.animating = false;
        syncSlotsArray();
        rerenderSim();
    };
    window.toggleSimSlotLock = (slotIdx) => {
        const s = st.slots[slotIdx];
        if (!s) return;
        const lockedCount = st.slots.filter((x) => x.locked).length;
        if (!s.locked && lockedCount >= st.slots.length - 1) return;
        s.locked = !s.locked;
        if (s.locked) s.active = false;
        st.calcResult = null;
        st.animating = false;
        rerenderSim();
    };

    window.toggleSimSlotWanted = (slotIdx) => {
        const s = st.slots[slotIdx];
        if (!s || s.locked) return;
        s.active = !s.active;
        st.calcResult = null;
        st.animating = false;
        rerenderSim();
    };

    window.setSimSlotSubstat = (slotIdx, newLabel) => {
        if (st.slots[slotIdx]) { st.slots[slotIdx].label = newLabel; st.calcResult = null; st.animating = false; rerenderSim(); }
    };

    window.setSimSlotRarity = (slotIdx, newRar) => {
        if (st.slots[slotIdx]) { st.slots[slotIdx].rarity = newRar; st.calcResult = null; st.animating = false; rerenderSim(); }
    };

    window.toggleSimBan = (subLabel) => {
        const maxBans = getBanCapForType(st.type);
        const curBans = st.bans[st.type] || [];
        const existsIdx = curBans.indexOf(subLabel);
        if (existsIdx >= 0) {
            curBans.splice(existsIdx, 1);
        } else {
            if (curBans.length >= maxBans) return;
            curBans.push(subLabel);
        }
        st.bans[st.type] = curBans;
        st.calcResult = null;
        st.animating = false;
        rerenderSim();
    };
    const runMonteCarloPlan = (wantedList, initialLockedLabels, bannedLabels, maxRarIdx, openSlotCount) => {
        if (!wantedList.length || openSlotCount <= 0) return null;
        const allowedRars = RARITY_ORDER.slice(0, maxRarIdx + 1);
        const totalW = allowedRars.reduce((sum, rk) => sum + (RARITY_WEIGHTS[rk] || 0), 0);
        const pool = getPoolForType(st.type);
        const bannedSet = new Set(bannedLabels);

        const rarProbGe = (minRarName) => {
            const minIdx = RARITY_ORDER.indexOf(minRarName);
            return allowedRars
                .filter((rk) => RARITY_ORDER.indexOf(rk) >= minIdx)
                .reduce((sum, rk) => sum + (RARITY_WEIGHTS[rk] || 0), 0) / Math.max(0.0001, totalW);
        };

        const basePoolCount = Math.max(1, pool.filter((p) => !bannedSet.has(p.label)).length);
        const items = wantedList.map((w) => ({ label: w.label, pRar: rarProbGe(w.rarity) }));
        items.sort((a, b) => b.pRar - a.pRar);

        let totalAvgRolls = 0;
        let totalAvgShards = 0;
        let totalVarianceRolls = 0;
        let totalVarianceShards = 0;

        for (let step = 0; step < items.length; step++) {
            const curLocked = initialLockedLabels.length + step;
            const slotsOpen = Math.max(1, st.slots.length - curLocked);
            const stepCost = Math.round((REROLL_COSTS[curLocked] || 3000) * rerollCostMult);
            const availSubs = Math.max(1, basePoolCount - curLocked);

            const remainingItems = items.slice(step);
            let sumSingleProb = 0;
            for (const it of remainingItems) {
                sumSingleProb += Math.min(0.99, it.pRar * (1 / availSubs));
            }
            const pHitThisRoll = Math.min(0.9999, 1 - Math.pow(1 - Math.min(0.99, sumSingleProb), slotsOpen));
            const expRollsStep = 1 / Math.max(1e-7, pHitThisRoll);
            const varRollsStep = (1 - pHitThisRoll) / Math.max(1e-12, pHitThisRoll * pHitThisRoll);

            totalAvgRolls += expRollsStep;
            totalAvgShards += expRollsStep * stepCost;
            totalVarianceRolls += varRollsStep;
            totalVarianceShards += varRollsStep * stepCost * stepCost;
        }

        const stdRolls = Math.sqrt(totalVarianceRolls);
        const stdShards = Math.sqrt(totalVarianceShards);
        const wallet = Number(sdk.modules?.shards?.rerollCurrency ?? r.ModuleRerollCurrency_v2 ?? 0);

        let affordPct = null;
        if (wallet > 0 && totalAvgShards > 0) {
            const ratio = wallet / totalAvgShards;
            const estPct = Math.max(0.1, Math.min(99.9, (1 - Math.exp(-ratio)) * 100));
            affordPct = estPct.toFixed(1);
        }

        return {
            avgRolls: Math.round(totalAvgRolls),
            medianRolls: Math.max(1, Math.round(totalAvgRolls * 0.693)),
            p80Rolls: Math.max(1, Math.round(totalAvgRolls + 0.84 * stdRolls)),
            avgShards: Math.round(totalAvgShards),
            medianShards: Math.max(1, Math.round(totalAvgShards * 0.693)),
            p80Shards: Math.max(1, Math.round(totalAvgShards + 0.84 * stdShards)),
            affordPct
        };
    };
    window.calculateSimPlan = () => {
        const maxRarIdx = RARITY_ORDER.indexOf(st.rarity);
        const activeBans = st.bans[st.type] || [];
        const lockedLabels = st.slots.filter((s) => s.locked).map((s) => s.label);
        const wantedList = st.slots.filter((s) => !s.locked && s.active && !activeBans.includes(s.label) && !lockedLabels.includes(s.label));
        const openSlotCount = Math.max(0, st.slots.length - lockedLabels.length);

        if (wantedList.length === 0) {
            st.calcResult = { error: 'Mark at least 1 unlocked substat slot as WANTED before calculating.' };
            rerenderSim();
            return;
        }
        if (wantedList.length > openSlotCount) {
            st.calcResult = { error: 'Too many WANTED substats for the number of open slots.' };
            rerenderSim();
            return;
        }

        const finalStats = runMonteCarloPlan(wantedList, lockedLabels, activeBans, maxRarIdx, openSlotCount);
        st.calcResult = finalStats;
        st.animating = true;
        st.animFrame = 0;

        if (window.__RS_ANIM_TIMER) clearInterval(window.__RS_ANIM_TIMER);
        rerenderSim();

        const totalFrames = 18;
        window.__RS_ANIM_TIMER = setInterval(() => {
            if (!window.__RS_STATE || Number(ACTIVE_SLOT) !== 17) {
                clearInterval(window.__RS_ANIM_TIMER);
                return;
            }
            window.__RS_STATE.animFrame += 1;
            if (window.__RS_STATE.animFrame >= totalFrames) {
                window.__RS_STATE.animating = false;
                clearInterval(window.__RS_ANIM_TIMER);
            }
            rerenderSim();
        }, 60);
    };

    const pool = getPoolForType(st.type);
    const chosenModObj = (MODULES_BY_TYPE[st.type] || []).find((m) => m.name === st.moduleName) || MODULES_BY_TYPE[st.type]?.[0] || { name: st.type, icon: 'cannon/u/ad.png', unique: true };
    const chosenModImg = getModImgUrl(chosenModObj.icon);
    const chosenBgImg = getRarityBgUrl(st.type, st.rarity);
    const slotCount = getSlotCountForLevel(st.level);
    const lockedCount = st.slots.filter((s) => s.locked).length;
    const openSlots = Math.max(1, slotCount - lockedCount);
    const baseCostPerRoll = REROLL_COSTS[lockedCount] || 40;
    const finalCostPerRoll = Math.round(baseCostPerRoll * rerollCostMult);
    const banCap = getBanCapForType(st.type);
    const activeBans = st.bans[st.type] || [];
    const currentRerollShards = Number(sdk.modules?.shards?.rerollCurrency ?? r.ModuleRerollCurrency_v2 ?? 0);
    const userShardsStr = typeof fmtVal === 'function' ? fmtVal(currentRerollShards) : currentRerollShards.toLocaleString();
    if (st.step === 'type') {
        const grid2x2Html = TYPE_META.map((tm) => {
            const iconSrc = getAssetUrl(tm.icon);
            return `<button type="button" onclick="window.pickSimType('${tm.key}')" style="background:linear-gradient(165deg,rgba(15,23,42,0.96),rgba(8,13,26,0.98));border:2px solid rgba(56,189,248,0.35);border-radius:16px;padding:24px 18px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;cursor:pointer;text-align:center;min-height:165px;">
                <img src="${iconSrc}" alt="${tm.label}" style="width:64px;height:64px;object-fit:contain;filter:drop-shadow(0 0 12px rgba(56,189,248,0.4));" onerror="this.style.display='none'">
                <div style="color:#ffffff;font-size:1.25rem;font-weight:900;letter-spacing:0.3px;">${tm.label}</div>
                <div style="color:#94a3b8;font-size:0.78rem;font-weight:700;max-width:240px;line-height:1.35;">${tm.desc}</div>
            </button>`;
        }).join('');

        return `<div style="background:linear-gradient(180deg,rgba(15,23,42,0.92),rgba(11,18,34,0.94));border:1px solid rgba(56,189,248,0.35);border-top:3px solid #38bdf8;border-radius:18px;padding:clamp(18px,2.4vw,26px);box-shadow:0 22px 55px rgba(0,0,0,0.65);display:flex;flex-direction:column;gap:14px;">
            <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;padding-bottom:12px;border-bottom:1px solid rgba(148,163,184,0.14);flex-shrink:0;text-align:left;">
                <div style="display:flex;align-items:center;gap:12px;">${svgs?.SVG_TOWER || ''}<div><div style="color:#38bdf8;font-size:0.7rem;font-weight:800;letter-spacing:1.3px;text-transform:uppercase;">Calculators &amp; Sim &bull;</div><h2 style="color:#ffffff;font-size:1.5rem;font-weight:900;margin:0;">Module Reroll Simulator</h2></div></div>
                <span style="background:#0f172a;border:1px solid rgba(56,189,248,0.32);color:#cbd5e1;padding:6px 12px;border-radius:8px;font-family:Consolas,monospace;font-size:0.76rem;font-weight:900;">Your Reroll Shards: <strong style="color:#38bdf8;">${userShardsStr}</strong></span>
            </div>
            <div style="background:#080d1a;border:1px solid rgba(56,189,248,0.25);border-radius:12px;padding:12px 16px;text-align:left;color:#cbd5e1;font-size:0.84rem;line-height:1.45;">
                <strong style="color:#ffffff;">Module Reroll Planner:</strong> Choose a module category below, pick the exact module you want to roll, and set its <span style="color:#38bdf8;font-weight:800;">Rarity</span> &amp; <span style="color:#38bdf8;font-weight:800;">Level</span>. We automatically apply your <strong style="color:#ffffff;">Substat Ban Labs</strong> and <strong style="color:#ffffff;">Reroll Cost Discounts</strong> from your savegame.
            </div>
            <div style="flex:1;min-height:0;overflow-y:auto;display:flex;align-items:center;justify-content:center;padding:6px;">
                <div style="display:grid;grid-template-columns:repeat(2,minmax(220px,340px));gap:18px;width:100%;max-width:700px;justify-content:center;">${grid2x2Html}</div>
            </div>
        </div>`;
    }

    if (st.step === 'module') {
        const modCardsHtml = (MODULES_BY_TYPE[st.type] || []).map((m) => {
            const imgUrl = getModImgUrl(m.icon);
            const bgUrl = getRarityBgUrl(st.type, m.unique ? 'Epic' : 'Rare');
            const borderCol = m.unique ? 'rgba(192,132,252,0.5)' : 'rgba(56,189,248,0.32)';
            return `<button type="button" onclick="window.pickSimModule('${m.name.replace(/'/g, "\\'")}')" style="background:#0f172a;border:1.5px solid ${borderCol};border-radius:13px;padding:14px 10px;display:flex;flex-direction:column;align-items:center;gap:9px;cursor:pointer;text-align:center;">
                <div style="position:relative;width:68px;height:68px;display:flex;align-items:center;justify-content:center;">
                    <img src="${bgUrl}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;" onerror="this.style.display='none'">
                    <img src="${imgUrl}" alt="${m.name}" style="position:relative;width:54px;height:54px;object-fit:contain;z-index:1;" onerror="this.style.display='none'">
                </div>
                <div style="color:#ffffff;font-size:0.82rem;font-weight:900;line-height:1.2;">${m.name}</div>
                <span style="font-family:Consolas,monospace;font-size:0.62rem;font-weight:900;color:${m.unique ? '#c084fc' : '#38bdf8'};">${m.unique ? 'UNIQUE' : 'STANDARD'}</span>
            </button>`;
        }).join('');

        return `<div style="background:linear-gradient(180deg,rgba(15,23,42,0.92),rgba(11,18,34,0.94));border:1px solid rgba(56,189,248,0.35);border-top:3px solid #38bdf8;border-radius:18px;padding:clamp(18px,2.4vw,26px);box-shadow:0 22px 55px rgba(0,0,0,0.65);display:flex;flex-direction:column;gap:14px;">
            <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;padding-bottom:12px;border-bottom:1px solid rgba(148,163,184,0.14);flex-shrink:0;text-align:left;">
                <div style="display:flex;align-items:center;gap:12px;">
                    <button type="button" onclick="window.setSimStep('type')" style="background:#0f172a;border:1.5px solid #38bdf8;color:#38bdf8;border-radius:9px;padding:7px 12px;font-size:0.78rem;font-weight:900;cursor:pointer;">&larr; All Types</button>
                    <div><div style="color:#38bdf8;font-size:0.7rem;font-weight:800;letter-spacing:1.3px;text-transform:uppercase;">Step 2 &bull; Select ${st.type} Module</div><h2 style="color:#ffffff;font-size:1.45rem;font-weight:900;margin:0;">Choose Your ${st.type}</h2></div>
                </div>
            </div>
            <div style="flex:1;min-height:0;overflow-y:auto;padding-right:4px;">
                <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(145px,1fr));gap:11px;">${modCardsHtml}</div>
            </div>
        </div>`;
    }
    if (st.step === 'config') {
        const availableRarsForMod = chosenModObj.unique ? RARITY_ORDER.slice(2) : RARITY_ORDER;
        if (!availableRarsForMod.includes(st.rarity)) st.rarity = availableRarsForMod[0];
        const curCap = RARITY_CAPS[st.rarity] || 200;
        const rarityBtnsHtml = availableRarsForMod.map((rk) => {
            const active = st.rarity === rk;
            const rCol = RARITY_COLORS[rk];
            return `<button type="button" onclick="window.setSimRarity('${rk}')" style="background:${active ? 'rgba(56,189,248,0.16)' : '#0f172a'};border:2px solid ${active ? rCol : 'rgba(148,163,184,0.24)'};color:${active ? rCol : '#94a3b8'};border-radius:10px;padding:9px 15px;font-size:0.84rem;font-weight:900;cursor:pointer;">${rk}</button>`;
        }).join('');

        const levelPresets = [1, 41, 101, 141, 161, 201].filter((lv) => lv <= curCap);
        const levelPresetBtnsHtml = levelPresets.map((lv) => {
            const active = st.level === lv;
            return `<button type="button" onclick="window.setSimLevel(${lv})" style="background:${active ? 'rgba(56,189,248,0.22)' : '#0f172a'};border:1.5px solid ${active ? '#38bdf8' : 'rgba(148,163,184,0.24)'};color:${active ? '#ffffff' : '#94a3b8'};border-radius:8px;padding:6px 10px;font-family:Consolas,monospace;font-size:0.75rem;font-weight:900;cursor:pointer;">Lv.${lv} (${getSlotCountForLevel(lv)})</button>`;
        }).join('');
        const rarColor = RARITY_COLORS[st.rarity] || '#38bdf8';

        return `<div style="background:linear-gradient(180deg,rgba(15,23,42,0.92),rgba(11,18,34,0.94));border:1px solid rgba(56,189,248,0.35);border-top:3px solid #38bdf8;border-radius:18px;padding:clamp(18px,2.4vw,26px);box-shadow:0 22px 55px rgba(0,0,0,0.65);display:flex;flex-direction:column;gap:14px;">
            <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;padding-bottom:12px;border-bottom:1px solid rgba(148,163,184,0.14);flex-shrink:0;text-align:left;">
                <div style="display:flex;align-items:center;gap:12px;">
                    <button type="button" onclick="window.setSimStep('module')" style="background:#0f172a;border:1.5px solid #38bdf8;color:#38bdf8;border-radius:9px;padding:7px 12px;font-size:0.78rem;font-weight:900;cursor:pointer;">&larr; Change ${st.type}</button>
                    <div><div style="color:#38bdf8;font-size:0.7rem;font-weight:800;letter-spacing:1.3px;text-transform:uppercase;">Step 3 &bull; Rarity &amp; Level</div><h2 style="color:#ffffff;font-size:1.45rem;font-weight:900;margin:0;">Configure ${chosenModObj.name}</h2></div>
                </div>
            </div>
            <div style="flex:1;min-height:0;overflow-y:auto;display:grid;grid-template-columns:230px 1fr;gap:16px;align-items:start;text-align:left;">
                <div style="background:#0f172a;border:2px solid ${rarColor};border-radius:16px;padding:20px 14px;display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center;">
                    <div style="position:relative;width:104px;height:104px;display:flex;align-items:center;justify-content:center;">
                        <img src="${chosenBgImg}" alt="${st.rarity}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;" onerror="this.style.display='none'">
                        <img src="${chosenModImg}" alt="${chosenModObj.name}" style="position:relative;width:82px;height:82px;object-fit:contain;z-index:1;" onerror="this.style.display='none'">
                    </div>
                    <div style="color:#ffffff;font-size:1.05rem;font-weight:900;">${chosenModObj.name}</div>
                    <div style="color:${rarColor};font-family:Consolas,monospace;font-size:0.84rem;font-weight:900;">${st.rarity} &bull; Lv.${st.level}</div>
                    <div style="background:#080d1a;border:1px solid rgba(56,189,248,0.3);border-radius:8px;padding:5px 12px;color:#38bdf8;font-family:Consolas,monospace;font-size:0.78rem;font-weight:900;">${slotCount} Substat Slots</div>
                </div>
                <div style="display:flex;flex-direction:column;gap:16px;">
                    <div style="display:flex;flex-direction:column;gap:8px;">
                        <div style="color:#38bdf8;font-family:Consolas,monospace;font-size:0.78rem;font-weight:900;">SELECT RARITY OF ${chosenModObj.name.toUpperCase()}</div>
                        <div style="display:flex;flex-wrap:wrap;gap:8px;">${rarityBtnsHtml}</div>
                    </div>
                    <div style="display:flex;flex-direction:column;gap:8px;">
                        <div style="color:#38bdf8;font-family:Consolas,monospace;font-size:0.78rem;font-weight:900;">SELECT LEVEL (MAX LV.${curCap})</div>
                        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;background:#0f172a;border:1px solid rgba(56,189,248,0.28);border-radius:12px;padding:12px 14px;">
                            <input type="number" min="1" max="${curCap}" value="${st.level}" onchange="window.setSimLevel(this.value)" style="width:78px;background:#080d1a;border:1.5px solid #38bdf8;border-radius:8px;padding:7px 8px;color:#ffffff;font-family:Consolas,monospace;font-size:0.95rem;font-weight:900;text-align:center;">
                            <span style="color:#38bdf8;font-family:Consolas,monospace;font-size:0.84rem;font-weight:900;">= ${slotCount} Substat Slots</span>
                            <div style="display:flex;flex-wrap:wrap;gap:6px;margin-left:auto;">${levelPresetBtnsHtml}</div>
                        </div>
                    </div>
                </div>
            </div>
            <div style="display:flex;justify-content:flex-end;padding-top:8px;border-top:1px solid rgba(148,163,184,0.14);flex-shrink:0;">
                <button type="button" onclick="window.setSimStep('sim')" style="background:linear-gradient(135deg,#0284c7,#38bdf8);border:1.5px solid #7dd3fc;color:#ffffff;border-radius:10px;padding:10px 22px;font-size:0.9rem;font-weight:900;cursor:pointer;">Equip &amp; Set Substats &rarr;</button>
            </div>
        </div>`;
    }
    const maxRarIdx = RARITY_ORDER.indexOf(st.rarity);
    const allowedRars = RARITY_ORDER.slice(0, maxRarIdx + 1);
    const totalW = allowedRars.reduce((sum, rk) => sum + (RARITY_WEIGHTS[rk] || 0), 0);
    const eligibleCount = Math.max(1, pool.filter((p) => !activeBans.includes(p.label) && !st.slots.some((s) => s.locked && s.label === p.label)).length);

    const wantedSlots = st.slots.filter((s) => !s.locked && s.active && !activeBans.includes(s.label));
    let nextHitProb = 0;
    for (const ws of wantedSlots) {
        const minIdx = RARITY_ORDER.indexOf(ws.rarity);
        const rarProb = allowedRars.filter((rk) => RARITY_ORDER.indexOf(rk) >= minIdx).reduce((sum, rk) => sum + (RARITY_WEIGHTS[rk] || 0), 0) / Math.max(0.0001, totalW);
        nextHitProb += rarProb * (1 / eligibleCount);
    }
    nextHitProb = Math.min(0.9999, nextHitProb);
    const firstRollHitOdds = wantedSlots.length > 0 ? (1 - Math.pow(1 - nextHitProb, openSlots)) : 0;

    const slotsHtml = st.slots.map((slot, idx) => {
        const rCol = RARITY_COLORS[slot.rarity] || '#94a3b8';
        const subMeta = pool.find((p) => p.label === slot.label);
        const valPreview = subMeta?.valuesByRarity?.[slot.rarity] || '';
        const subOptions = pool.map((p) => `<option value="${p.label.replace(/"/g, '&quot;')}" ${p.label === slot.label ? 'selected' : ''}>${p.label}</option>`).join('');
        const rarOptions = allowedRars.map((rk) => `<option value="${rk}" ${rk === slot.rarity ? 'selected' : ''}>${rk}</option>`).join('');

        return `<div style="background:#0f172a;border:1.5px solid ${slot.locked ? '#38bdf8' : (slot.active ? 'rgba(56,189,248,0.45)' : 'rgba(148,163,184,0.2)')};border-left:4px solid ${rCol};border-radius:10px;padding:9px 12px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;">
            <div style="display:flex;align-items:center;gap:8px;flex:1;min-width:220px;">
                <span style="color:#64748b;font-family:Consolas,monospace;font-size:0.74rem;font-weight:900;">#${idx + 1}</span>
                <select onchange="window.setSimSlotSubstat(${idx}, this.value); window.__RS_STATE.calcResult = null;" style="background:#080d1a;border:1px solid rgba(148,163,184,0.28);border-radius:7px;padding:5px 8px;color:#ffffff;font-size:0.8rem;font-weight:800;flex:1;min-width:145px;">${subOptions}</select>
                <select onchange="window.setSimSlotRarity(${idx}, this.value); window.__RS_STATE.calcResult = null;" style="background:#080d1a;border:1px solid ${rCol};border-radius:7px;padding:5px 8px;color:${rCol};font-size:0.76rem;font-weight:900;">${rarOptions}</select>
                ${valPreview ? `<span style="color:${rCol};font-family:Consolas,monospace;font-size:0.8rem;font-weight:900;min-width:50px;text-align:right;">${valPreview}</span>` : ''}
            </div>
            <div style="display:flex;align-items:center;gap:6px;">
                ${!slot.locked ? `<button type="button" onclick="window.toggleSimSlotWanted(${idx}); window.__RS_STATE.calcResult = null;" style="background:${slot.active ? 'rgba(56,189,248,0.2)' : '#080d1a'};border:1px solid ${slot.active ? '#38bdf8' : 'rgba(148,163,184,0.25)'};color:${slot.active ? '#38bdf8' : '#64748b'};border-radius:7px;padding:5px 10px;font-family:Consolas,monospace;font-size:0.7rem;font-weight:900;cursor:pointer;">${slot.active ? 'WANTED' : 'ANY'}</button>` : ''}
                <button type="button" onclick="window.toggleSimSlotLock(${idx}); window.__RS_STATE.calcResult = null;" style="background:${slot.locked ? 'rgba(56,189,248,0.26)' : '#080d1a'};border:1.5px solid ${slot.locked ? '#38bdf8' : 'rgba(148,163,184,0.28)'};color:${slot.locked ? '#ffffff' : '#94a3b8'};border-radius:7px;padding:5px 10px;font-family:Consolas,monospace;font-size:0.7rem;font-weight:900;cursor:pointer;">${slot.locked ? 'LOCKED' : 'UNLOCKED'}</button>
            </div>
        </div>`;
    }).join('');

    const leftColHtml = `
        <div style="display:flex;flex-direction:column;gap:9px;text-align:left;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
                <span style="color:#ffffff;font-size:0.86rem;font-weight:900;">Configure Your Substats (${lockedCount} Locked &bull; ${wantedSlots.length} Wanted)</span>
                <span style="color:#94a3b8;font-size:0.72rem;font-weight:700;">Set owned slots to LOCKED</span>
            </div>
            ${slotsHtml}
            <button type="button" onclick="window.calculateSimPlan()" style="background:linear-gradient(135deg,#0284c7,#38bdf8);border:1.5px solid #7dd3fc;color:#ffffff;border-radius:11px;padding:12px 18px;font-size:0.92rem;font-weight:900;cursor:pointer;box-shadow:0 0 20px rgba(56,189,248,0.35);margin-top:4px;">Calculate Shards, Odds &amp; Rolls</button>
        </div>`;
    const banPillsHtml = pool.map((p) => {
        const isBanned = activeBans.includes(p.label);
        return `<button type="button" onclick="window.toggleSimBan('${p.label.replace(/'/g, "\\'")}'); window.__RS_STATE.calcResult = null;" style="background:${isBanned ? 'rgba(248,113,113,0.18)' : '#080d1a'};border:1px solid ${isBanned ? '#f87171' : 'rgba(148,163,184,0.22)'};color:${isBanned ? '#fca5a5' : '#94a3b8'};border-radius:7px;padding:4px 8px;font-size:0.7rem;font-weight:800;cursor:pointer;text-decoration:${isBanned ? 'line-through' : 'none'};">${p.label}</button>`;
    }).join('');

    const res = st.calcResult;
    const fmtNum = (n) => (typeof fmtVal === 'function' ? fmtVal(n) : Number(n || 0).toLocaleString());

    let resultBoxHtml = `<div style="background:#080d1a;border:1px dashed rgba(56,189,248,0.35);border-radius:10px;padding:14px;color:#94a3b8;font-size:0.78rem;line-height:1.45;text-align:center;">
        Select the substats &amp; rarities you want on the left (and mark any substats you already have as <strong style="color:#ffffff;">LOCKED</strong>), then click <strong style="color:#38bdf8;">Calculate Shards, Odds &amp; Rolls</strong>.
    </div>`;

    if (res?.error) {
        resultBoxHtml = `<div style="background:rgba(248,113,113,0.12);border:1px solid #f87171;border-radius:10px;padding:12px;color:#fca5a5;font-size:0.78rem;font-weight:800;">${res.error}</div>`;
    } else if (res) {
        const isAnim = Boolean(st.animating);
        const frame = Number(st.animFrame) || 0;
        const rarColor = RARITY_COLORS[st.rarity] || '#38bdf8';
        const allowedAnimRars = RARITY_ORDER.slice(0, maxRarIdx + 1);

        const activeTargetSlots = st.slots.filter((s) => s.locked || s.active);
        const cardRowsHtml = activeTargetSlots.map((slot, sIdx) => {
            const lockThreshold = Math.floor(((sIdx + 1) / Math.max(1, activeTargetSlots.length)) * 15);
            const isSettled = !isAnim || slot.locked || frame >= lockThreshold;

            let dispName = slot.label;
            let dispRar = slot.rarity;
            if (!isSettled) {
                const rndSub = pool[(frame * 3 + sIdx * 7) % pool.length] || { label: slot.label };
                dispName = rndSub.label;
                dispRar = allowedAnimRars[(frame + sIdx) % allowedAnimRars.length] || slot.rarity;
            }
            const rCol = RARITY_COLORS[dispRar] || '#38bdf8';
            const subMeta = pool.find((p) => p.label === dispName);
            const statVal = subMeta?.valuesByRarity?.[dispRar] || '';
            const badgeText = slot.locked ? 'LOCKED' : (isSettled ? 'HIT' : 'ROLLING');

            return `<div style="background:${isSettled ? 'rgba(15,23,42,0.95)' : 'rgba(8,13,26,0.9)'};border:1px solid ${isSettled ? rCol : 'rgba(56,189,248,0.35)'};border-left:3.5px solid ${rCol};border-radius:7px;padding:5px 9px;display:flex;justify-content:space-between;align-items:center;gap:6px;font-family:Consolas,monospace;font-size:0.73rem;">
                <span style="color:${isSettled ? '#ffffff' : '#94a3b8'};font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${dispName}</span>
                <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
                    <span style="color:${rCol};font-weight:900;">${statVal || dispRar}</span>
                    <span style="background:${isSettled ? 'rgba(56,189,248,0.18)' : 'rgba(148,163,184,0.12)'};color:${isSettled ? '#38bdf8' : '#64748b'};font-size:0.58rem;font-weight:900;padding:1px 5px;border-radius:4px;">${badgeText}</span>
                </div>
            </div>`;
        }).join('');

        const animProgressPct = isAnim ? Math.min(99, Math.round((frame / 18) * 100)) : 100;
        const dispRolls = isAnim ? Math.round((res.avgRolls * animProgressPct) / 100) : res.avgRolls;
        const dispShards = isAnim ? Math.round((res.avgShards * animProgressPct) / 100) : res.avgShards;

        resultBoxHtml = `
            <div style="background:linear-gradient(165deg,#091122,#060a14);border:1.5px solid ${isAnim ? '#38bdf8' : rarColor};box-shadow:${isAnim ? '0 0 22px rgba(56,189,248,0.45)' : '0 0 14px rgba(56,189,248,0.18)'};border-radius:12px;padding:11px;display:flex;flex-direction:column;gap:8px;">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding-bottom:7px;border-bottom:1px solid rgba(148,163,184,0.14);">
                    <div style="display:flex;align-items:center;gap:9px;">
                        <div style="position:relative;width:48px;height:48px;display:flex;align-items:center;justify-content:center;transform:${isAnim ? (frame % 2 === 0 ? 'scale(1.06)' : 'scale(0.98)') : 'scale(1)'};">
                            <img src="${chosenBgImg}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;" onerror="this.style.display='none'">
                            <img src="${chosenModImg}" alt="${chosenModObj.name}" style="position:relative;width:38px;height:38px;object-fit:contain;z-index:1;" onerror="this.style.display='none'">
                        </div>
                        <div><div style="color:#ffffff;font-size:0.86rem;font-weight:900;">${chosenModObj.name}</div><div style="color:${rarColor};font-family:Consolas,monospace;font-size:0.7rem;font-weight:900;">${st.rarity} &bull; Lv.${st.level}</div></div>
                    </div>
                    <span style="background:${isAnim ? 'rgba(56,189,248,0.22)' : 'rgba(74,222,128,0.16)'};border:1px solid ${isAnim ? '#38bdf8' : '#4ade80'};color:${isAnim ? '#38bdf8' : '#4ade80'};font-family:Consolas,monospace;font-size:0.64rem;font-weight:900;padding:3px 8px;border-radius:999px;">${isAnim ? 'REROLLING...' : 'TARGET LOCKED'}</span>
                </div>
                <div style="display:flex;flex-direction:column;gap:4px;">${cardRowsHtml}</div>
            </div>
            <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;font-family:Consolas,monospace;text-align:center;">
                <div style="background:#080d1a;border:1px solid rgba(56,189,248,0.28);border-radius:9px;padding:8px 6px;"><div style="color:#94a3b8;font-size:0.62rem;">NEXT HIT ODDS</div><div style="color:#ffffff;font-size:0.88rem;font-weight:900;margin-top:2px;">${(firstRollHitOdds * 100).toFixed(3)}%</div></div>
                <div style="background:#080d1a;border:1px solid rgba(56,189,248,0.28);border-radius:9px;padding:8px 6px;"><div style="color:#94a3b8;font-size:0.62rem;">AVG ROLLS</div><div style="color:#38bdf8;font-size:0.88rem;font-weight:900;margin-top:2px;">${dispRolls.toLocaleString()}</div></div>
                <div style="background:#080d1a;border:1px solid rgba(56,189,248,0.28);border-radius:9px;padding:8px 6px;"><div style="color:#94a3b8;font-size:0.62rem;">AVG SHARDS</div><div style="color:#38bdf8;font-size:0.88rem;font-weight:900;margin-top:2px;">${fmtNum(dispShards)}</div></div>
            </div>
            <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;font-family:Consolas,monospace;text-align:center;">
                <div style="background:#080d1a;border:1px solid rgba(148,163,184,0.22);border-radius:8px;padding:7px 6px;"><div style="color:#94a3b8;font-size:0.6rem;">MEDIAN (50%)</div><div style="color:#cbd5e1;font-size:0.76rem;font-weight:900;margin-top:2px;">${res.medianRolls.toLocaleString()} rolls &bull; ${fmtNum(res.medianShards)}</div></div>
                <div style="background:#080d1a;border:1px solid rgba(148,163,184,0.22);border-radius:8px;padding:7px 6px;"><div style="color:#94a3b8;font-size:0.6rem;">SAFE BUDGET (80%)</div><div style="color:#cbd5e1;font-size:0.76rem;font-weight:900;margin-top:2px;">${res.p80Rolls.toLocaleString()} rolls &bull; ${fmtNum(res.p80Shards)}</div></div>
            </div>
            ${res.affordPct !== null ? `<div style="background:#080d1a;border:1px solid rgba(56,189,248,0.25);border-radius:8px;padding:7px 10px;font-family:Consolas,monospace;font-size:0.73rem;color:#cbd5e1;text-align:center;">Success chance with your <strong style="color:#ffffff;">${userShardsStr}</strong> shards: <strong style="color:#38bdf8;">${res.affordPct}%</strong></div>` : ''}`;
    }
    const rightColHtml = `
        <div style="display:flex;flex-direction:column;gap:10px;text-align:left;">
            <div style="background:#0f172a;border:1.5px solid rgba(56,189,248,0.32);border-radius:12px;padding:14px;display:flex;flex-direction:column;gap:10px;">
                <div style="color:#ffffff;font-size:0.88rem;font-weight:900;">Calculation Results (${wantedSlots.length} Wanted Substat${wantedSlots.length === 1 ? '' : 's'})</div>
                ${resultBoxHtml}
            </div>
            <div style="background:#0f172a;border:1.5px solid rgba(56,189,248,0.32);border-radius:12px;padding:14px;display:flex;flex-direction:column;gap:8px;flex:1;">
                <div style="display:flex;justify-content:space-between;align-items:center;"><span style="color:#ffffff;font-size:0.84rem;font-weight:900;">Substat Bans (${st.type})</span><span style="color:#38bdf8;font-family:Consolas,monospace;font-size:0.74rem;font-weight:900;">${activeBans.length} / ${banCap} Lab Slots</span></div>
                <div style="display:flex;flex-wrap:wrap;gap:5px;">${banPillsHtml}</div>
            </div>
        </div>`;

    return `<div style="background:linear-gradient(180deg,rgba(15,23,42,0.92),rgba(11,18,34,0.94));border:1px solid rgba(56,189,248,0.35);border-top:3px solid #38bdf8;border-radius:18px;padding:clamp(18px,2.4vw,26px);box-shadow:0 22px 55px rgba(0,0,0,0.65);display:flex;flex-direction:column;gap:12px;">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;padding-bottom:12px;border-bottom:1px solid rgba(148,163,184,0.14);flex-shrink:0;text-align:left;">
            <div style="display:flex;align-items:center;gap:12px;"><button type="button" onclick="window.setSimStep('config')" style="background:#0f172a;border:1.5px solid #38bdf8;color:#38bdf8;border-radius:9px;padding:7px 12px;font-size:0.78rem;font-weight:900;cursor:pointer;">&larr; Setup</button><div style="position:relative;width:44px;height:44px;display:flex;align-items:center;justify-content:center;"><img src="${chosenBgImg}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;" onerror="this.style.display='none'"><img src="${chosenModImg}" alt="${chosenModObj.name}" style="position:relative;width:36px;height:36px;object-fit:contain;z-index:1;" onerror="this.style.display='none'"></div><div><div style="color:#38bdf8;font-size:0.7rem;font-weight:800;letter-spacing:1.3px;text-transform:uppercase;">${chosenModObj.name} &bull; ${st.rarity} &bull; Lv.${st.level} (${slotCount} Slots)</div><h2 style="color:#ffffff;font-size:1.4rem;font-weight:900;margin:0;">Substats, Odds &amp; Reroll Cost</h2></div></div>
            <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;font-family:Consolas,monospace;font-size:0.76rem;font-weight:900;"><span style="background:#0f172a;border:1px solid rgba(56,189,248,0.32);color:#cbd5e1;padding:6px 11px;border-radius:8px;">Your Shards: <strong style="color:#38bdf8;">${userShardsStr}</strong></span><span style="background:#0f172a;border:1px solid rgba(56,189,248,0.32);color:#cbd5e1;padding:6px 11px;border-radius:8px;">Current Roll Cost: <strong style="color:#38bdf8;">${finalCostPerRoll.toLocaleString()}</strong>${rerollDiscPct > 0 ? ` (-${rerollDiscPct.toFixed(0)}%)` : ''}</span></div>
        </div>
        <div style="flex:1;min-height:0;overflow-y:auto;padding-right:6px;display:grid;grid-template-columns:1.35fr 1fr;gap:12px;">${leftColHtml}${rightColHtml}</div>
    </div>`;
};
