window.TOWER_PAGES = window.TOWER_PAGES || {};

window.TOWER_PAGES.slot17 = function renderModuleRerollSimPage({ fullData, raw, svgs }) {
    const sdk = fullData?.sdk || {};
    const r = fullData?.fullRawPlayerData || raw || {};
    const labsList = Array.isArray(sdk.labs?.researches) ? sdk.labs.researches : [];

    const TYPE_META = [
        { key: 'Cannon', label: 'Cannon', statLabel: 'Tower Damage', icon: 'currencies/cannon_shard_icon.png', desc: 'Attack Speed, Crit, Multishot & Rend' },
        { key: 'Armor', label: 'Armor', statLabel: 'Tower Health', icon: 'currencies/armor_shard_icon.png', desc: 'Defense %, Wall Health, Regen & Thorns' },
        { key: 'Generator', label: 'Generator', statLabel: 'Coin Bonus', icon: 'currencies/generator_shard_icon.png', desc: 'Coins/Kill, ELS, Free Upgrades & Packages' },
        { key: 'Core', label: 'Core', statLabel: 'UW Damage', icon: 'currencies/core_shard_icon.png', desc: 'Golden Tower, Black Hole, DW, CL & SL' }
    ];

    const MODULES_BY_TYPE = {
        Cannon: [
            { name: 'Astral Deliverance', icon: 'cannon/u/ad.png', unique: true, effect: "Bounce Shot's range is increased by 3% of the Tower's total range. Each bounce increases the projectile damage by +60%." },
            { name: 'Being Annihilator', icon: 'cannon/u/ba.png', unique: true, effect: 'When you Super Crit, your next 4 shots are guaranteed to Super Crit.' },
            { name: 'Death Penalty', icon: 'cannon/u/dp.png', unique: true, effect: 'Chance of 15% to mark an enemy for death when it spawns. Marked enemies die on the first hit.' },
            { name: 'Havoc Bringer', icon: 'cannon/u/hb.png', unique: true, effect: '20% chance for Rend Armor to instantly reach max multiplier.' },
            { name: 'Shrink Ray', icon: 'cannon/u/sr.png', unique: true, effect: 'Attacks have a 1% chance to apply a non-stacking effect that decreases enemy mass by 40%.' },
            { name: 'Amplifying Strike', icon: 'cannon/u/as.png', unique: true, effect: 'Killing a Boss or Elite increases Tower Damage by 5x for 26 seconds.' },
            { name: 'Gravimetric Strike', icon: 'cannon/u/gs.png', unique: true, effect: 'Projectiles pull nearby enemies inward on impact and deal bonus damage based on distance.' },
            { name: 'Bounce Blitzer', icon: 'cannon/nu/nu_bb.png', unique: false },
            { name: 'Omniboost', icon: 'cannon/nu/nu_ob.png', unique: false },
            { name: 'Rapidfire', icon: 'cannon/nu/nu_rb.png', unique: false },
            { name: 'Sub-Zero', icon: 'cannon/nu/nu_sb.png', unique: false },
            { name: 'Electron Cannon', icon: 'cannon/nu/nu_ec.png', unique: false },
            { name: 'Micro Cannon', icon: 'cannon/nu/nu_mc.png', unique: false }
        ],
        Armor: [
            { name: 'Anti-Cube Portal', icon: 'armor/u/acp.png', unique: true, effect: 'Enemies take 25x damage for 7s after they are hit by a Shockwave.' },
            { name: 'Negative Mass Projector', icon: 'armor/u/nmp.png', unique: true, effect: 'Orbs reduce enemy damage by 2.5% and speed by 2.5% per hit, up to 50%.' },
            { name: 'Space Displacer', icon: 'armor/u/sd.png', unique: true, effect: 'Land Mines have a 30% chance to spawn as an Inner Land Mine instead of a normal mine.' },
            { name: 'Wormhole Redirector', icon: 'armor/u/wr.png', unique: true, effect: 'Health Regen can heal up to 100% of Package Max Recovery.' },
            { name: 'Sharp Fortitude', icon: 'armor/u/sf.png', unique: true, effect: 'Increases The Wall health and regen by 2.5x. Wall thorns increase by +1% per hit.' },
            { name: 'Orbital Augment', icon: 'armor/u/oa.png', unique: true, effect: 'Spawns 2 extra electrons orbiting your tower that deal plasma damage to enemies.' },
            { name: 'Stasis Pulse', icon: 'armor/u/sp.png', unique: true, effect: 'Periodically emits a stasis pulse that briefly freezes nearby enemies and reduces attack speed.' },
            { name: 'Diamond Nanowall', icon: 'armor/nu/nu_dn.png', unique: false },
            { name: 'Nano Intercept', icon: 'armor/nu/nu_ni.png', unique: false },
            { name: 'Photon Counter', icon: 'armor/nu/nu_pc.png', unique: false },
            { name: 'Solar Reflector', icon: 'armor/nu/nu_sr.png', unique: false },
            { name: 'Electron Barrier', icon: 'armor/nu/nu_eb.png', unique: false },
            { name: 'Micro Barrier', icon: 'armor/nu/nu_mb.png', unique: false }
        ],
        Generator: [
            { name: 'Black Hole Digestor', icon: 'generator/u/bhd.png', unique: true, effect: 'Temporarily get +10% extra Coins / Kill bonus for each free upgrade you got on the current wave.' },
            { name: 'Galaxy Compressor', icon: 'generator/u/gc.png', unique: true, effect: 'Collecting a recovery package reduces the cooldown of all Ultimate Weapons by 20 seconds.' },
            { name: 'Pulsar Harvester', icon: 'generator/u/ph.png', unique: true, effect: 'Each time a projectile hits an enemy, there is a 2.5% chance to reduce its Health and Attack level by 1.' },
            { name: 'Singularity Harness', icon: 'generator/u/sh.png', unique: true, effect: 'Increases the range of each bot by +15m. Enemies inside Flame Bot range take 2x damage.' },
            { name: 'Project Funding', icon: 'generator/u/pf.png', unique: true, effect: 'Increases Tower Damage by a multiplier based on the digits of your current Cash.' },
            { name: 'Restorative Bonus', icon: 'generator/u/rb.png', unique: true, effect: 'Recovery Packages also grant a temporary boost to Attack Speed and Coin Gain.' },
            { name: 'Inertia Thruster', icon: 'generator/u/it.png', unique: true, effect: 'Increases projectile speed and knockback impulse based on waves skipped.' },
            { name: 'Orbital Sail', icon: 'generator/nu/nu_os.png', unique: false },
            { name: 'Stellar Lift', icon: 'generator/nu/nu_sl.png', unique: false },
            { name: 'Astral Reactor', icon: 'generator/nu/nu_ar.png', unique: false },
            { name: 'Solar Drive', icon: 'generator/nu/nu_sds.png', unique: false },
            { name: 'Electron Core', icon: 'generator/nu/nu_ec.png', unique: false },
            { name: 'Micro Core', icon: 'generator/nu/nu_mc.png', unique: false }
        ],
        Core: [
            { name: 'Dimension Core', icon: 'core/u/dc.png', unique: true, effect: 'Chain Lightning has a 60% chance of hitting the initial target. Shock chance and multiplier are doubled.' },
            { name: 'Harmony Conductor', icon: 'core/u/hc.png', unique: true, effect: 'Poisoned enemies have a 30% chance to miss their attack (15% for Bosses).' },
            { name: 'Multiverse Nexus', icon: 'core/u/mvn.png', unique: true, effect: 'Death Wave, Golden Tower, and Black Hole will always activate at the same time using their average cooldown -10s.' },
            { name: 'Om Chip', icon: 'core/u/oc.png', unique: true, effect: 'Spotlight will rotate to focus a Boss whenever one spawns until it is destroyed.' },
            { name: 'Primordial Collapse', icon: 'core/u/pc.png', unique: true, effect: 'Increases Black Hole size and causes enemies inside Black Hole to deal reduced damage.' },
            { name: 'Magnetic Hook', icon: 'core/u/mh.png', unique: true, effect: 'Fires Inner Land Mines directly at Bosses and Elites as they enter tower range.' },
            { name: 'Temporal Beacon', icon: 'core/u/tb.png', unique: true, effect: 'Extends Chrono Field slow effect briefly after enemies exit the field.' },
            { name: 'Eon Mind', icon: 'core/nu/nu_em.png', unique: false },
            { name: 'Galacton', icon: 'core/nu/nu_gl.png', unique: false },
            { name: 'Matrix Sim', icon: 'core/nu/nu_ms.png', unique: false },
            { name: 'Electron Conduit', icon: 'core/nu/nu_ec.png', unique: false },
            { name: 'Micro Conduit', icon: 'core/nu/nu_mc.png', unique: false }
        ]
    };
    const RARITY_ORDER = ['Common', 'Rare', 'Epic', 'Legendary', 'Mythic', 'Ancestral'];
    const RARITY_COLORS = { Common: '#94a3b8', Rare: '#38bdf8', Epic: '#c084fc', Legendary: '#f59e0b', Mythic: '#f87171', Ancestral: '#4ade80' };
    const RARITY_CAPS = { Common: 20, Rare: 30, Epic: 60, Legendary: 100, Mythic: 140, Ancestral: 200 };
    const SLOT_UNLOCK_LEVELS = new Array(1, 1, 41, 101, 141, 161, 201);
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
            modalOpen: false,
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

    window.closeSimModal = () => {
        if (window.__RS_ANIM_TIMER) clearInterval(window.__RS_ANIM_TIMER);
        st.modalOpen = false;
        st.animating = false;
        rerenderSim();
    };

    window.setSimStep = (nextStep) => { st.step = nextStep; st.modalOpen = false; syncSlotsArray(); rerenderSim(); };

    window.pickSimType = (newType) => {
        st.type = newType;
        const firstMod = MODULES_BY_TYPE[newType]?.[0];
        st.moduleName = firstMod ? firstMod.name : newType;
        st.slots = [];
        st.calcResult = null;
        st.modalOpen = false;
        st.step = 'module';
        syncSlotsArray();
        rerenderSim();
    };

    window.pickSimModule = (modName) => {
        st.moduleName = modName;
        const modObj = (MODULES_BY_TYPE[st.type] || []).find((m) => m.name === modName);
        if (modObj?.unique && RARITY_ORDER.indexOf(st.rarity) < 2) st.rarity = 'Epic';
        st.calcResult = null;
        st.modalOpen = false;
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
        syncSlotsArray();
        rerenderSim();
    };

    window.setSimLevel = (newLv) => {
        const maxCap = RARITY_CAPS[st.rarity] || 200;
        st.level = Math.max(1, Math.min(maxCap, Number(newLv) || 1));
        st.calcResult = null;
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
        rerenderSim();
    };

    window.toggleSimSlotWanted = (slotIdx) => {
        const s = st.slots[slotIdx];
        if (!s || s.locked) return;
        s.active = !s.active;
        st.calcResult = null;
        rerenderSim();
    };

    window.setSimSlotSubstat = (slotIdx, newLabel) => {
        if (st.slots[slotIdx]) { st.slots[slotIdx].label = newLabel; st.calcResult = null; rerenderSim(); }
    };

    window.setSimSlotRarity = (slotIdx, newRar) => {
        if (st.slots[slotIdx]) { st.slots[slotIdx].rarity = newRar; st.calcResult = null; rerenderSim(); }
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
            st.modalOpen = false;
            rerenderSim();
            return;
        }
        if (wantedList.length > openSlotCount) {
            st.calcResult = { error: 'Too many WANTED substats for the number of open slots.' };
            st.modalOpen = false;
            rerenderSim();
            return;
        }

        const finalStats = runMonteCarloPlan(wantedList, lockedLabels, activeBans, maxRarIdx, openSlotCount);
        st.calcResult = finalStats;
        st.modalOpen = true;
        st.animating = true;
        st.animFrame = 0;

        if (window.__RS_ANIM_TIMER) clearInterval(window.__RS_ANIM_TIMER);
        rerenderSim();

        const totalFrames = 18;
        window.__RS_ANIM_TIMER = setInterval(() => {
            if (!window.__RS_STATE || !window.__RS_STATE.modalOpen || Number(ACTIVE_SLOT) !== 17) {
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
    const chosenTypeObj = TYPE_META.find((t) => t.key === st.type) || TYPE_META[0];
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
                    <div style="color:${rarColor};font-family:Consolas,monospace;font-size:0.84rem;font-weight:900;">${st.rarity} &bull; Lv.${st.level}/${curCap}</div>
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
                <select onchange="window.setSimSlotSubstat(${idx}, this.value)" style="background:#080d1a;border:1px solid rgba(148,163,184,0.28);border-radius:7px;padding:5px 8px;color:#ffffff;font-size:0.8rem;font-weight:800;flex:1;min-width:145px;">${subOptions}</select>
                <select onchange="window.setSimSlotRarity(${idx}, this.value)" style="background:#080d1a;border:1px solid ${rCol};border-radius:7px;padding:5px 8px;color:${rCol};font-size:0.76rem;font-weight:900;">${rarOptions}</select>
                ${valPreview ? `<span style="color:${rCol};font-family:Consolas,monospace;font-size:0.8rem;font-weight:900;min-width:50px;text-align:right;">${valPreview}</span>` : ''}
            </div>
            <div style="display:flex;align-items:center;gap:6px;">
                ${!slot.locked ? `<button type="button" onclick="window.toggleSimSlotWanted(${idx})" style="background:${slot.active ? 'rgba(56,189,248,0.2)' : '#080d1a'};border:1px solid ${slot.active ? '#38bdf8' : 'rgba(148,163,184,0.25)'};color:${slot.active ? '#38bdf8' : '#64748b'};border-radius:7px;padding:5px 10px;font-family:Consolas,monospace;font-size:0.7rem;font-weight:900;cursor:pointer;">${slot.active ? 'WANTED' : 'ANY'}</button>` : ''}
                <button type="button" onclick="window.toggleSimSlotLock(${idx})" style="background:${slot.locked ? 'rgba(56,189,248,0.26)' : '#080d1a'};border:1.5px solid ${slot.locked ? '#38bdf8' : 'rgba(148,163,184,0.28)'};color:${slot.locked ? '#ffffff' : '#94a3b8'};border-radius:7px;padding:5px 10px;font-family:Consolas,monospace;font-size:0.7rem;font-weight:900;cursor:pointer;">${slot.locked ? 'LOCKED' : 'UNLOCKED'}</button>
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
        return `<button type="button" onclick="window.toggleSimBan('${p.label.replace(/'/g, "\\'")}')" style="background:${isBanned ? 'rgba(248,113,113,0.18)' : '#080d1a'};border:1px solid ${isBanned ? '#f87171' : 'rgba(148,163,184,0.22)'};color:${isBanned ? '#fca5a5' : '#94a3b8'};border-radius:7px;padding:4px 8px;font-size:0.7rem;font-weight:800;cursor:pointer;text-decoration:${isBanned ? 'line-through' : 'none'};">${p.label}</button>`;
    }).join('');

    const res = st.calcResult;
    const fmtNum = (n) => (typeof fmtVal === 'function' ? fmtVal(n) : Number(n || 0).toLocaleString());

    let modalHtml = '';
    if (st.modalOpen && res && !res.error) {
        const isAnim = Boolean(st.animating);
        const frame = Number(st.animFrame) || 0;
        const rarColor = RARITY_COLORS[st.rarity] || '#38bdf8';
        const curCap = RARITY_CAPS[st.rarity] || 200;
        const allowedAnimRars = RARITY_ORDER.slice(0, maxRarIdx + 1);

        let all7RowsHtml = '';
        for (let idx = 0; idx < 7; idx++) {
            const slotObj = st.slots[idx];
            if (!slotObj) {
                const reqLv = SLOT_UNLOCK_LEVELS[idx] || 201;
                all7RowsHtml += `<div style="background:rgba(15,23,42,0.55);border:1px solid rgba(148,163,184,0.16);border-radius:9px;padding:9px 14px;display:flex;justify-content:space-between;align-items:center;font-family:Consolas,monospace;font-size:0.78rem;color:#64748b;">
                    <span>Slot ${idx + 1}: Locked</span>
                    <span>Unlock at Lv. ${reqLv}</span>
                </div>`;
                continue;
            }

            const lockThreshold = Math.floor(((idx + 1) / Math.max(1, slotCount)) * 15);
            const isSettled = !isAnim || slotObj.locked || frame >= lockThreshold;

            let dispName = slotObj.label;
            let dispRar = slotObj.rarity;
            if (!isSettled) {
                const rndSub = pool[(frame * 3 + idx * 7) % pool.length] || { label: slotObj.label };
                dispName = rndSub.label;
                dispRar = allowedAnimRars[(frame + idx) % allowedAnimRars.length] || slotObj.rarity;
            }
            const rCol = RARITY_COLORS[dispRar] || '#38bdf8';
            const subMeta = pool.find((p) => p.label === dispName);
            const statVal = subMeta?.valuesByRarity?.[dispRar] || '';
            const prefixTxt = statVal ? `${statVal} ${dispName}` : dispName;

            all7RowsHtml += `<div style="background:rgba(15,23,42,0.92);border:1.5px solid ${isSettled ? rCol : 'rgba(56,189,248,0.4)'};border-left:4px solid ${rCol};border-radius:9px;padding:8px 12px;display:flex;align-items:center;justify-content:space-between;gap:10px;">
                <div style="display:flex;align-items:center;gap:10px;min-width:0;">
                    <span style="background:rgba(15,23,42,0.95);border:1.5px solid ${rCol};color:${rCol};font-family:Consolas,monospace;font-size:0.68rem;font-weight:900;padding:2px 8px;border-radius:6px;text-transform:uppercase;flex-shrink:0;">${dispRar}</span>
                    <span style="color:#ffffff;font-size:0.86rem;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${prefixTxt}</span>
                </div>
                <span style="color:${slotObj.locked ? '#38bdf8' : (isSettled ? '#4ade80' : '#64748b')};font-family:Consolas,monospace;font-size:0.66rem;font-weight:900;flex-shrink:0;">${slotObj.locked ? 'OWNED' : (isSettled ? (slotObj.active ? 'WANTED HIT' : 'ANY') : 'ROLLING...')}</span>
            </div>`;
        }

        const uniqueBoxHtml = (chosenModObj.unique && chosenModObj.effect) ? `
            <div style="display:flex;flex-direction:column;gap:8px;">
                <div style="color:#ffffff;font-size:0.95rem;font-weight:900;text-align:center;">Unique Effect</div>
                <div style="background:rgba(15,23,42,0.75);border:1.5px solid rgba(56,189,248,0.35);border-radius:11px;padding:12px 16px;color:#e2e8f0;font-size:0.84rem;font-weight:700;line-height:1.45;text-align:center;">${chosenModObj.effect}</div>
            </div>` : '';

        const animPct = isAnim ? Math.min(99, Math.round((frame / 18) * 100)) : 100;
        const dispRolls = isAnim ? Math.round((res.avgRolls * animPct) / 100) : res.avgRolls;
        const dispShards = isAnim ? Math.round((res.avgShards * animPct) / 100) : res.avgShards;

        modalHtml = `<div onclick="if(event.target===this) window.closeSimModal()" style="position:fixed;inset:0;background:rgba(3,7,18,0.82);backdrop-filter:blur(5px);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px;">
            <div style="background:linear-gradient(180deg,#0b1326 0%,#060b18 100%);border:2px solid #38bdf8;border-radius:18px;width:100%;max-width:520px;max-height:92vh;overflow-y:auto;padding:20px 22px;box-shadow:0 25px 70px rgba(0,0,0,0.85);display:flex;flex-direction:column;gap:14px;text-align:left;">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;">
                    <div style="display:flex;align-items:center;gap:14px;">
                        <div style="position:relative;width:86px;height:86px;display:flex;align-items:center;justify-content:center;flex-shrink:0;transform:${isAnim ? (frame % 2 === 0 ? 'scale(1.05)' : 'scale(0.98)') : 'scale(1)'};">
                            <img src="${chosenBgImg}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;" onerror="this.style.display='none'">
                            <img src="${chosenModImg}" alt="${chosenModObj.name}" style="position:relative;width:68px;height:68px;object-fit:contain;z-index:1;" onerror="this.style.display='none'">
                        </div>
                        <div style="display:flex;flex-direction:column;gap:5px;">
                            <span style="align-self:flex-start;background:rgba(15,23,42,0.95);border:1.5px solid ${rarColor};color:${rarColor};font-family:Consolas,monospace;font-size:0.72rem;font-weight:900;padding:2px 10px;border-radius:6px;text-transform:uppercase;">${st.rarity}</span>
                            <div style="color:#ffffff;font-size:1.25rem;font-weight:900;line-height:1.15;">${chosenModObj.name}</div>
                            <div style="color:#38bdf8;font-family:Consolas,monospace;font-size:0.84rem;font-weight:900;">${chosenTypeObj.statLabel}</div>
                            <div style="color:#94a3b8;font-size:0.78rem;font-weight:800;">Equipped: <strong style="color:#38bdf8;">Primary</strong></div>
                        </div>
                    </div>
                    <button type="button" onclick="window.closeSimModal()" style="background:#0f172a;border:1.5px solid rgba(56,189,248,0.45);color:#4ade80;border-radius:8px;width:32px;height:32px;font-size:1rem;font-weight:900;cursor:pointer;flex-shrink:0;">&#10005;</button>
                </div>
                <div style="font-family:Consolas,monospace;font-size:0.9rem;font-weight:900;color:#ffffff;">Lv. <span style="color:#f59e0b;">${st.level}</span><span style="color:#64748b;">/${curCap}</span></div>
                ${uniqueBoxHtml}
                <div style="display:flex;flex-direction:column;gap:7px;">
                    <div style="color:#ffffff;font-size:0.95rem;font-weight:900;text-align:center;">Effects</div>
                    ${all7RowsHtml}
                </div>
                <div style="background:#080d1a;border:1.5px solid rgba(56,189,248,0.35);border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:8px;font-family:Consolas,monospace;">
                    <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;text-align:center;">
                        <div><div style="color:#94a3b8;font-size:0.62rem;">NEXT HIT ODDS</div><div style="color:#ffffff;font-size:0.9rem;font-weight:900;">${(firstRollHitOdds * 100).toFixed(3)}%</div></div>
                        <div><div style="color:#94a3b8;font-size:0.62rem;">AVG ROLLS</div><div style="color:#38bdf8;font-size:0.9rem;font-weight:900;">${dispRolls.toLocaleString()}</div></div>
                        <div><div style="color:#94a3b8;font-size:0.62rem;">AVG SHARDS</div><div style="color:#38bdf8;font-size:0.9rem;font-weight:900;">${fmtNum(dispShards)}</div></div>
                    </div>
                    <div style="display:flex;justify-content:space-between;font-size:0.72rem;color:#94a3b8;padding-top:6px;border-top:1px solid rgba(148,163,184,0.14);">
                        <span>Median (50%): <strong style="color:#cbd5e1;">${fmtNum(res.medianShards)}</strong></span>
                        <span>Safe (80%): <strong style="color:#cbd5e1;">${fmtNum(res.p80Shards)}</strong></span>
                    </div>
                </div>
            </div>
        </div>`;
    }
    let inlineStatusHtml = `<div style="background:#080d1a;border:1px dashed rgba(56,189,248,0.35);border-radius:10px;padding:14px;color:#94a3b8;font-size:0.78rem;line-height:1.45;text-align:center;">
        Select the substats &amp; rarities you want on the left (and mark owned slots as <strong style="color:#ffffff;">LOCKED</strong>), then click <strong style="color:#38bdf8;">Calculate Shards, Odds &amp; Rolls</strong> to open the in-game Module Preview &amp; Cost Breakdown.
    </div>`;

    if (res?.error) {
        inlineStatusHtml = `<div style="background:rgba(248,113,113,0.12);border:1px solid #f87171;border-radius:10px;padding:12px;color:#fca5a5;font-size:0.78rem;font-weight:800;">${res.error}</div>`;
    } else if (res) {
        inlineStatusHtml = `
            <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;font-family:Consolas,monospace;text-align:center;">
                <div style="background:#080d1a;border:1px solid rgba(56,189,248,0.28);border-radius:9px;padding:8px 6px;"><div style="color:#94a3b8;font-size:0.62rem;">NEXT HIT ODDS</div><div style="color:#ffffff;font-size:0.88rem;font-weight:900;margin-top:2px;">${(firstRollHitOdds * 100).toFixed(3)}%</div></div>
                <div style="background:#080d1a;border:1px solid rgba(56,189,248,0.28);border-radius:9px;padding:8px 6px;"><div style="color:#94a3b8;font-size:0.62rem;">AVG ROLLS</div><div style="color:#38bdf8;font-size:0.88rem;font-weight:900;margin-top:2px;">${res.avgRolls.toLocaleString()}</div></div>
                <div style="background:#080d1a;border:1px solid rgba(56,189,248,0.28);border-radius:9px;padding:8px 6px;"><div style="color:#94a3b8;font-size:0.62rem;">AVG SHARDS</div><div style="color:#38bdf8;font-size:0.88rem;font-weight:900;margin-top:2px;">${fmtNum(res.avgShards)}</div></div>
            </div>
            <button type="button" onclick="window.calculateSimPlan()" style="background:#080d1a;border:1.5px solid #38bdf8;color:#38bdf8;border-radius:8px;padding:7px 12px;font-size:0.76rem;font-weight:900;cursor:pointer;">Re-Open Module Popup &amp; Replay Animation</button>`;
    }

    const rightColHtml = `
        <div style="display:flex;flex-direction:column;gap:10px;text-align:left;">
            <div style="background:#0f172a;border:1.5px solid rgba(56,189,248,0.32);border-radius:12px;padding:14px;display:flex;flex-direction:column;gap:10px;">
                <div style="color:#ffffff;font-size:0.88rem;font-weight:900;">Calculation Summary (${wantedSlots.length} Wanted Substat${wantedSlots.length === 1 ? '' : 's'})</div>
                ${inlineStatusHtml}
            </div>
            <div style="background:#0f172a;border:1.5px solid rgba(56,189,248,0.32);border-radius:12px;padding:14px;display:flex;flex-direction:column;gap:8px;flex:1;">
                <div style="display:flex;justify-content:space-between;align-items:center;"><span style="color:#ffffff;font-size:0.84rem;font-weight:900;">Substat Bans (${st.type})</span><span style="color:#38bdf8;font-family:Consolas,monospace;font-size:0.74rem;font-weight:900;">${activeBans.length} / ${banCap} Lab Slots</span></div>
                <div style="display:flex;flex-wrap:wrap;gap:5px;">${banPillsHtml}</div>
            </div>
        </div>`;

    return `${modalHtml}<div style="background:linear-gradient(180deg,rgba(15,23,42,0.92),rgba(11,18,34,0.94));border:1px solid rgba(56,189,248,0.35);border-top:3px solid #38bdf8;border-radius:18px;padding:clamp(18px,2.4vw,26px);box-shadow:0 22px 55px rgba(0,0,0,0.65);display:flex;flex-direction:column;gap:12px;">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;padding-bottom:12px;border-bottom:1px solid rgba(148,163,184,0.14);flex-shrink:0;text-align:left;">
            <div style="display:flex;align-items:center;gap:12px;"><button type="button" onclick="window.setSimStep('config')" style="background:#0f172a;border:1.5px solid #38bdf8;color:#38bdf8;border-radius:9px;padding:7px 12px;font-size:0.78rem;font-weight:900;cursor:pointer;">&larr; Setup</button><div style="position:relative;width:44px;height:44px;display:flex;align-items:center;justify-content:center;"><img src="${chosenBgImg}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;" onerror="this.style.display='none'"><img src="${chosenModImg}" alt="${chosenModObj.name}" style="position:relative;width:36px;height:36px;object-fit:contain;z-index:1;" onerror="this.style.display='none'"></div><div><div style="color:#38bdf8;font-size:0.7rem;font-weight:800;letter-spacing:1.3px;text-transform:uppercase;">${chosenModObj.name} &bull; ${st.rarity} &bull; Lv.${st.level} (${slotCount} Slots)</div><h2 style="color:#ffffff;font-size:1.4rem;font-weight:900;margin:0;">Substats, Odds &amp; Reroll Cost</h2></div></div>
            <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;font-family:Consolas,monospace;font-size:0.76rem;font-weight:900;"><span style="background:#0f172a;border:1px solid rgba(56,189,248,0.32);color:#cbd5e1;padding:6px 11px;border-radius:8px;">Your Shards: <strong style="color:#38bdf8;">${userShardsStr}</strong></span><span style="background:#0f172a;border:1px solid rgba(56,189,248,0.32);color:#cbd5e1;padding:6px 11px;border-radius:8px;">Current Roll Cost: <strong style="color:#38bdf8;">${finalCostPerRoll.toLocaleString()}</strong>${rerollDiscPct > 0 ? ` (-${rerollDiscPct.toFixed(0)}%)` : ''}</span></div>
        </div>
        <div style="flex:1;min-height:0;overflow-y:auto;padding-right:6px;display:grid;grid-template-columns:1.35fr 1fr;gap:12px;">${leftColHtml}${rightColHtml}</div>
    </div>`;
};
