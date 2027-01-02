window.TOWER_PAGES = window.TOWER_PAGES || {};

window.TOWER_PAGES.slot17 = function renderModuleRerollSimPage({ fullData, raw, svgs }) {
    const sdk = fullData?.sdk || {};
    const r = fullData?.fullRawPlayerData || raw || {};
    const labsList = Array.isArray(sdk.labs?.researches) ? sdk.labs.researches : [];

    const RARITY_ORDER = ['Common', 'Rare', 'Epic', 'Legendary', 'Mythic', 'Ancestral'];
    const RARITY_COLORS = {
        Common: '#94a3b8',
        Rare: '#38bdf8',
        Epic: '#c084fc',
        Legendary: '#facc15',
        Mythic: '#f87171',
        Ancestral: '#4ade80'
    };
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
    const getBanCapForType = (modType) => {
        const kw = modType.toLowerCase();
        const found = labsList.find((l) => l && /ban/i.test(`${l.slug || ''} ${l.displayName || ''}`) && new RegExp(kw, 'i').test(`${l.slug || ''} ${l.displayName || ''}`));
        return Math.max(0, Number(found?.level) || 0);
    };

    let rerollDiscPct = 0;
    for (const l of labsList) {
        if (!l) continue;
        const txt = `${l.slug || ''} ${l.displayName || ''}`;
        if (/reroll.*cost|reroll.*discount/i.test(txt)) {
            rerollDiscPct += (Number(l.level) || 0) * 1.0;
        }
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
            type: 'Cannon',
            rarity: 'Ancestral',
            level: 141,
            slots: [],
            bans: { Cannon: [], Armor: [], Generator: [], Core: [] },
            initializedBans: false,
            targetSub: '',
            targetMinRarity: 'Ancestral',
            shardsSpent: 0,
            rollsDone: 0,
            lastLog: 'Select a Module Type, Rarity, and Level to begin.'
        };
    }
    const st = window.__RS_STATE;

    if (!st.initializedBans) {
        st.initializedBans = true;
        ['Cannon', 'Armor', 'Generator', 'Core'].forEach((t) => {
            const rawArr = r[`${t}SubstatBans`];
            const pool = getPoolForType(t);
            if (Array.isArray(rawArr)) {
                st.bans[t] = rawArr.map((idx) => pool[Number(idx)]?.label).filter(Boolean);
            }
        });
    }

    const syncSlotsArray = () => {
        const needed = getSlotCountForLevel(st.level);
        const pool = getPoolForType(st.type);
        while (st.slots.length < needed) {
            const used = new Set(st.slots.map((x) => x.label));
            const nextSub = pool.find((p) => !used.has(p.label)) || pool[0] || { label: 'Attack Speed', valuesByRarity: {} };
            st.slots.push({ label: nextSub.label, rarity: 'Common', locked: false });
        }
        if (st.slots.length > needed) st.slots.length = needed;
        if (!st.targetSub || !pool.some((p) => p.label === st.targetSub)) {
            st.targetSub = pool[0]?.label || '';
        }
    };
    syncSlotsArray();
    const rerenderSim = () => {
        if (typeof renderActivePage === 'function' && Number(ACTIVE_SLOT) === 17) renderActivePage(17);
    };

    window.setSimModuleType = (newType) => {
        st.type = newType;
        st.slots = [];
        st.shardsSpent = 0;
        st.rollsDone = 0;
        syncSlotsArray();
        st.lastLog = `Switched to ${newType} module.`;
        rerenderSim();
    };

    window.setSimRarity = (newRar) => {
        st.rarity = newRar;
        const maxCap = RARITY_CAPS[newRar] || 200;
        if (st.level > maxCap) st.level = maxCap;
        syncSlotsArray();
        rerenderSim();
    };

    window.setSimLevel = (newLv) => {
        const maxCap = RARITY_CAPS[st.rarity] || 200;
        st.level = Math.max(1, Math.min(maxCap, Number(newLv) || 1));
        syncSlotsArray();
        rerenderSim();
    };

    window.toggleSimSlotLock = (slotIdx) => {
        const s = st.slots[slotIdx];
        if (!s) return;
        const lockedCount = st.slots.filter((x) => x.locked).length;
        if (!s.locked && lockedCount >= st.slots.length - 1) {
            st.lastLog = 'At least 1 substat slot must remain unlocked to reroll.';
            rerenderSim();
            return;
        }
        s.locked = !s.locked;
        rerenderSim();
    };

    window.setSimSlotSubstat = (slotIdx, newLabel) => {
        if (!st.slots[slotIdx]) return;
        st.slots[slotIdx].label = newLabel;
        rerenderSim();
    };

    window.setSimSlotRarity = (slotIdx, newRar) => {
        if (!st.slots[slotIdx]) return;
        st.slots[slotIdx].rarity = newRar;
        rerenderSim();
    };

    window.toggleSimBan = (subLabel) => {
        const maxBans = getBanCapForType(st.type);
        const curBans = st.bans[st.type] || [];
        const existsIdx = curBans.indexOf(subLabel);
        if (existsIdx >= 0) {
            curBans.splice(existsIdx, 1);
        } else {
            if (curBans.length >= maxBans) {
                st.lastLog = `Ban cap reached (${curBans.length}/${maxBans} from ${st.type} Substat Bans lab).`;
                rerenderSim();
                return;
            }
            curBans.push(subLabel);
        }
        st.bans[st.type] = curBans;
        rerenderSim();
    };

    window.setSimTargetSub = (lbl) => { st.targetSub = lbl; rerenderSim(); };
    window.setSimTargetRar = (rar) => { st.targetMinRarity = rar; rerenderSim(); };
    window.resetSimCounter = () => { st.shardsSpent = 0; st.rollsDone = 0; st.lastLog = 'Reset simulator counters.'; rerenderSim(); };
    const rollOneStep = () => {
        const maxRarIdx = RARITY_ORDER.indexOf(st.rarity);
        const allowedRars = RARITY_ORDER.slice(0, maxRarIdx + 1);
        const totalWeight = allowedRars.reduce((sum, rk) => sum + (RARITY_WEIGHTS[rk] || 0), 0);

        const pickRarity = () => {
            let rnd = Math.random() * totalWeight;
            for (const rk of allowedRars) {
                rnd -= (RARITY_WEIGHTS[rk] || 0);
                if (rnd <= 0) return rk;
            }
            return allowedRars[allowedRars.length - 1];
        };

        const pool = getPoolForType(st.type);
        const bannedSet = new Set(st.bans[st.type] || []);
        const usedSet = new Set(st.slots.filter((s) => s.locked).map((s) => s.label));

        for (let i = 0; i < st.slots.length; i++) {
            if (st.slots[i].locked) continue;
            const rolledRar = pickRarity();
            const eligible = pool.filter((p) => !usedSet.has(p.label) && !bannedSet.has(p.label) && p.availableRarities.includes(rolledRar));
            const fallbackPool = eligible.length > 0 ? eligible : pool.filter((p) => !usedSet.has(p.label) && !bannedSet.has(p.label));
            const chosen = fallbackPool[Math.floor(Math.random() * fallbackPool.length)] || pool[0];
            st.slots[i] = { label: chosen.label, rarity: rolledRar, locked: false };
            usedSet.add(chosen.label);
        }
    };

    window.runSimReroll = (count) => {
        const lockedCount = st.slots.filter((s) => s.locked).length;
        if (lockedCount >= st.slots.length) return;
        const costPerRoll = Math.round((REROLL_COSTS[lockedCount] || 40) * rerollCostMult);
        const rolls = Math.max(1, Number(count) || 1);

        for (let step = 0; step < rolls; step++) {
            rollOneStep();
            st.shardsSpent += costPerRoll;
            st.rollsDone += 1;
        }
        st.lastLog = `Rolled ${rolls}x (${(rolls * costPerRoll).toLocaleString()} Shards).`;
        rerenderSim();
    };

    window.runSimUntilTarget = () => {
        const lockedCount = st.slots.filter((s) => s.locked).length;
        if (lockedCount >= st.slots.length) return;
        const costPerRoll = Math.round((REROLL_COSTS[lockedCount] || 40) * rerollCostMult);
        const minRarIdx = RARITY_ORDER.indexOf(st.targetMinRarity);
        let hits = 0;

        for (let step = 0; step < 25000; step++) {
            rollOneStep();
            st.shardsSpent += costPerRoll;
            st.rollsDone += 1;
            hits++;
            const found = st.slots.some((s) => !s.locked && s.label === st.targetSub && RARITY_ORDER.indexOf(s.rarity) >= minRarIdx);
            if (found) {
                st.lastLog = `Hit ${st.targetSub} (${st.targetMinRarity}+) in ${hits.toLocaleString()} rolls (${(hits * costPerRoll).toLocaleString()} Shards)!`;
                rerenderSim();
                return;
            }
        }
        st.lastLog = `Stopped after 25,000 rolls without hitting ${st.targetSub} (${st.targetMinRarity}+).`;
        rerenderSim();
    };
    const pool = getPoolForType(st.type);
    const maxCap = RARITY_CAPS[st.rarity] || 200;
    const slotCount = getSlotCountForLevel(st.level);
    const lockedCount = st.slots.filter((s) => s.locked).length;
    const openSlots = Math.max(1, slotCount - lockedCount);
    const baseCostPerRoll = REROLL_COSTS[lockedCount] || 40;
    const finalCostPerRoll = Math.round(baseCostPerRoll * rerollCostMult);
    const banCap = getBanCapForType(st.type);
    const activeBans = st.bans[st.type] || [];

    const maxRarIdx = RARITY_ORDER.indexOf(st.rarity);
    const minTargetIdx = RARITY_ORDER.indexOf(st.targetMinRarity);
    const allowedRars = RARITY_ORDER.slice(0, maxRarIdx + 1);
    const totalW = allowedRars.reduce((sum, rk) => sum + (RARITY_WEIGHTS[rk] || 0), 0);
    const targetRarProb = allowedRars
        .filter((rk) => RARITY_ORDER.indexOf(rk) >= minTargetIdx)
        .reduce((sum, rk) => sum + (RARITY_WEIGHTS[rk] || 0), 0) / Math.max(0.0001, totalW);

    const eligibleCount = Math.max(1, pool.filter((p) => !activeBans.includes(p.label) && !st.slots.some((s) => s.locked && s.label === p.label)).length);
    const isTargetBlocked = activeBans.includes(st.targetSub) || st.slots.some((s) => s.locked && s.label === st.targetSub) || minTargetIdx > maxRarIdx;
    const singleSlotHitProb = isTargetBlocked ? 0 : (targetRarProb * (1 / eligibleCount));
    const rollHitProb = isTargetBlocked ? 0 : (1 - Math.pow(1 - singleSlotHitProb, openSlots));
    const expectedRolls = rollHitProb > 0 ? Math.round(1 / rollHitProb) : 0;
    const expectedShards = expectedRolls * finalCostPerRoll;

    const currentRerollShards = Number(sdk.modules?.shards?.rerollCurrency ?? r.ModuleRerollCurrency_v2 ?? 0);

    const typeButtonsHtml = ['Cannon', 'Armor', 'Generator', 'Core'].map((t) => {
        const active = st.type === t;
        return `<button type="button" onclick="window.setSimModuleType('${t}')" style="background:${active ? 'rgba(56,189,248,0.22)' : '#0f172a'};border:1.5px solid ${active ? '#38bdf8' : 'rgba(148,163,184,0.25)'};color:${active ? '#ffffff' : '#94a3b8'};border-radius:9px;padding:7px 14px;font-size:0.8rem;font-weight:900;cursor:pointer;">${t}</button>`;
    }).join('');

    const rarityButtonsHtml = RARITY_ORDER.map((rk) => {
        const active = st.rarity === rk;
        const rCol = RARITY_COLORS[rk];
        return `<button type="button" onclick="window.setSimRarity('${rk}')" style="background:${active ? 'rgba(56,189,248,0.18)' : '#0f172a'};border:1.5px solid ${active ? rCol : 'rgba(148,163,184,0.25)'};color:${active ? rCol : '#94a3b8'};border-radius:8px;padding:6px 11px;font-size:0.76rem;font-weight:900;cursor:pointer;">${rk}</button>`;
    }).join('');

    const slotsHtml = st.slots.map((slot, idx) => {
        const rCol = RARITY_COLORS[slot.rarity] || '#94a3b8';
        const subMeta = pool.find((p) => p.label === slot.label);
        const valPreview = subMeta?.valuesByRarity?.[slot.rarity] || '';
        const subOptions = pool.map((p) => `<option value="${p.label.replace(/"/g, '&quot;')}" ${p.label === slot.label ? 'selected' : ''}>${p.label}</option>`).join('');
        const rarOptions = RARITY_ORDER.slice(0, maxRarIdx + 1).map((rk) => `<option value="${rk}" ${rk === slot.rarity ? 'selected' : ''}>${rk}</option>`).join('');

        return `<div style="background:#0f172a;border:1.5px solid ${slot.locked ? '#38bdf8' : 'rgba(56,189,248,0.28)'};border-left:4px solid ${rCol};border-radius:10px;padding:9px 12px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;">
            <div style="display:flex;align-items:center;gap:8px;flex:1;min-width:220px;">
                <span style="color:#64748b;font-family:Consolas,monospace;font-size:0.74rem;font-weight:900;">#${idx + 1}</span>
                <select onchange="window.setSimSlotSubstat(${idx}, this.value)" style="background:#080d1a;border:1px solid rgba(148,163,184,0.28);border-radius:7px;padding:5px 8px;color:#ffffff;font-size:0.8rem;font-weight:800;flex:1;min-width:150px;">${subOptions}</select>
                <select onchange="window.setSimSlotRarity(${idx}, this.value)" style="background:#080d1a;border:1px solid ${rCol};border-radius:7px;padding:5px 8px;color:${rCol};font-size:0.76rem;font-weight:900;">${rarOptions}</select>
                ${valPreview ? `<span style="color:${rCol};font-family:Consolas,monospace;font-size:0.8rem;font-weight:900;min-width:54px;text-align:right;">${valPreview}</span>` : ''}
            </div>
            <button type="button" onclick="window.toggleSimSlotLock(${idx})" style="background:${slot.locked ? 'rgba(56,189,248,0.22)' : '#080d1a'};border:1.5px solid ${slot.locked ? '#38bdf8' : 'rgba(148,163,184,0.28)'};color:${slot.locked ? '#38bdf8' : '#94a3b8'};border-radius:8px;padding:5px 11px;font-family:Consolas,monospace;font-size:0.74rem;font-weight:900;cursor:pointer;">${slot.locked ? 'LOCKED' : 'UNLOCKED'}</button>
        </div>`;
    }).join('');
    const banPillsHtml = pool.map((p) => {
        const isBanned = activeBans.includes(p.label);
        return `<button type="button" onclick="window.toggleSimBan('${p.label.replace(/'/g, "\\'")}')" style="background:${isBanned ? 'rgba(248,113,113,0.18)' : '#080d1a'};border:1px solid ${isBanned ? '#f87171' : 'rgba(148,163,184,0.22)'};color:${isBanned ? '#fca5a5' : '#94a3b8'};border-radius:7px;padding:4px 8px;font-size:0.7rem;font-weight:800;cursor:pointer;text-decoration:${isBanned ? 'line-through' : 'none'};">${p.label}</button>`;
    }).join('');

    const targetSubOptions = pool.map((p) => `<option value="${p.label.replace(/"/g, '&quot;')}" ${p.label === st.targetSub ? 'selected' : ''}>${p.label}</option>`).join('');
    const targetRarOptions = RARITY_ORDER.slice(0, maxRarIdx + 1).map((rk) => `<option value="${rk}" ${rk === st.targetMinRarity ? 'selected' : ''}>${rk}</option>`).join('');

    return `<div style="background:linear-gradient(180deg,rgba(15,23,42,0.92),rgba(11,18,34,0.94));border:1px solid rgba(56,189,248,0.35);border-top:3px solid #38bdf8;border-radius:18px;padding:clamp(18px,2.4vw,26px);box-shadow:0 22px 55px rgba(0,0,0,0.65);display:flex;flex-direction:column;gap:12px;">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;padding-bottom:12px;border-bottom:1px solid rgba(148,163,184,0.14);flex-shrink:0;text-align:left;">
            <div style="display:flex;align-items:center;gap:12px;">${svgs?.SVG_TOWER || ''}<div><div style="color:#38bdf8;font-size:0.7rem;font-weight:800;letter-spacing:1.3px;text-transform:uppercase;">Calculators &amp; Sim &bull;</div><h2 style="color:#ffffff;font-size:1.5rem;font-weight:900;margin:0;">Module Reroll Simulator</h2></div></div>
            <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;font-family:Consolas,monospace;font-size:0.76rem;font-weight:900;">
                <span style="background:#0f172a;border:1px solid rgba(56,189,248,0.32);color:#cbd5e1;padding:6px 11px;border-radius:8px;">Your Reroll Shards: <strong style="color:#38bdf8;">${typeof fmtVal === 'function' ? fmtVal(currentRerollShards) : currentRerollShards.toLocaleString()}</strong></span>
                <span style="background:#0f172a;border:1px solid rgba(56,189,248,0.32);color:#cbd5e1;padding:6px 11px;border-radius:8px;">Cost / Roll: <strong style="color:#38bdf8;">${finalCostPerRoll.toLocaleString()}</strong>${rerollDiscPct > 0 ? ` (-${rerollDiscPct.toFixed(0)}%)` : ''}</span>
            </div>
        </div>

        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;flex-shrink:0;">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;"><span style="color:#94a3b8;font-size:0.74rem;font-weight:900;">1. TYPE:</span>${typeButtonsHtml}</div>
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;"><span style="color:#94a3b8;font-size:0.74rem;font-weight:900;">2. RARITY:</span>${rarityButtonsHtml}</div>
            <div style="display:flex;align-items:center;gap:8px;background:#080d1a;border:1px solid rgba(56,189,248,0.28);border-radius:9px;padding:5px 11px;">
                <span style="color:#94a3b8;font-size:0.74rem;font-weight:900;">3. LEVEL:</span>
                <input type="number" min="1" max="${maxCap}" value="${st.level}" onchange="window.setSimLevel(this.value)" style="width:62px;background:#0f172a;border:1px solid #38bdf8;border-radius:6px;padding:3px 6px;color:#ffffff;font-family:Consolas,monospace;font-size:0.82rem;font-weight:900;text-align:center;">
                <span style="color:#38bdf8;font-family:Consolas,monospace;font-size:0.74rem;font-weight:900;">/ ${maxCap} (${slotCount} Slots)</span>
            </div>
        </div>

        <div style="flex:1;min-height:0;overflow-y:auto;padding-right:6px;display:grid;grid-template-columns:1.35fr 1fr;gap:12px;">
            <div style="display:flex;flex-direction:column;gap:8px;text-align:left;">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                    <span style="color:#ffffff;font-size:0.86rem;font-weight:900;">Active Substat Slots (${lockedCount}/${slotCount} Locked)</span>
                    <button type="button" onclick="window.resetSimCounter()" style="background:#0f172a;border:1px solid rgba(148,163,184,0.3);color:#94a3b8;border-radius:7px;padding:4px 10px;font-size:0.7rem;font-weight:800;cursor:pointer;">Reset Counter</button>
                </div>
                ${slotsHtml}
                <div style="background:#080d1a;border:1px solid rgba(56,189,248,0.28);border-radius:11px;padding:11px 13px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-top:2px;">
                    <div style="display:flex;gap:7px;flex-wrap:wrap;">
                        <button type="button" onclick="window.runSimReroll(1)" style="background:linear-gradient(135deg,#0284c7,#38bdf8);border:1px solid #7dd3fc;color:#ffffff;border-radius:8px;padding:7px 14px;font-size:0.78rem;font-weight:900;cursor:pointer;">Reroll 1x (${finalCostPerRoll.toLocaleString()})</button>
                        <button type="button" onclick="window.runSimReroll(10)" style="background:#0f172a;border:1.5px solid #38bdf8;color:#38bdf8;border-radius:8px;padding:7px 12px;font-size:0.78rem;font-weight:900;cursor:pointer;">10x</button>
                        <button type="button" onclick="window.runSimReroll(100)" style="background:#0f172a;border:1.5px solid #38bdf8;color:#38bdf8;border-radius:8px;padding:7px 12px;font-size:0.78rem;font-weight:900;cursor:pointer;">100x</button>
                    </div>
                    <div style="font-family:Consolas,monospace;font-size:0.76rem;font-weight:900;color:#cbd5e1;">
                        Rolls: <span style="color:#38bdf8;">${st.rollsDone.toLocaleString()}</span> &bull; Spent: <span style="color:#38bdf8;">${st.shardsSpent.toLocaleString()}</span>
                    </div>
                </div>
                <div style="color:#94a3b8;font-family:Consolas,monospace;font-size:0.74rem;font-weight:700;">${st.lastLog}</div>
            </div>

            <div style="display:flex;flex-direction:column;gap:10px;text-align:left;">
                <div style="background:#0f172a;border:1.5px solid rgba(56,189,248,0.32);border-radius:12px;padding:12px 14px;display:flex;flex-direction:column;gap:9px;">
                    <div style="color:#ffffff;font-size:0.86rem;font-weight:900;">Target Odds &amp; Auto-Roll</div>
                    <div style="display:flex;gap:7px;flex-wrap:wrap;">
                        <select onchange="window.setSimTargetSub(this.value)" style="background:#080d1a;border:1px solid rgba(148,163,184,0.28);border-radius:7px;padding:6px 8px;color:#ffffff;font-size:0.78rem;font-weight:800;flex:1;min-width:140px;">${targetSubOptions}</select>
                        <select onchange="window.setSimTargetRar(this.value)" style="background:#080d1a;border:1px solid rgba(56,189,248,0.4);border-radius:7px;padding:6px 8px;color:#38bdf8;font-size:0.78rem;font-weight:900;">${targetRarOptions}</select>
                    </div>
                    <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;font-family:Consolas,monospace;text-align:center;">
                        <div style="background:#080d1a;border:1px solid rgba(56,189,248,0.24);border-radius:8px;padding:7px 6px;"><div style="color:#94a3b8;font-size:0.62rem;">ODDS / ROLL</div><div style="color:#ffffff;font-size:0.84rem;font-weight:900;margin-top:2px;">${isTargetBlocked ? '0%' : (rollHitProb * 100).toFixed(3) + '%'}</div></div>
                        <div style="background:#080d1a;border:1px solid rgba(56,189,248,0.24);border-radius:8px;padding:7px 6px;"><div style="color:#94a3b8;font-size:0.62rem;">AVG ROLLS</div><div style="color:#38bdf8;font-size:0.84rem;font-weight:900;margin-top:2px;">${isTargetBlocked ? '—' : expectedRolls.toLocaleString()}</div></div>
                        <div style="background:#080d1a;border:1px solid rgba(56,189,248,0.24);border-radius:8px;padding:7px 6px;"><div style="color:#94a3b8;font-size:0.62rem;">AVG SHARDS</div><div style="color:#38bdf8;font-size:0.84rem;font-weight:900;margin-top:2px;">${isTargetBlocked ? '—' : (typeof fmtVal === 'function' ? fmtVal(expectedShards) : expectedShards.toLocaleString())}</div></div>
                    </div>
                    <button type="button" onclick="window.runSimUntilTarget()" style="background:rgba(56,189,248,0.18);border:1.5px solid #38bdf8;color:#ffffff;border-radius:8px;padding:7px 12px;font-size:0.78rem;font-weight:900;cursor:pointer;">Simulate Until Target Hit</button>
                </div>

                <div style="background:#0f172a;border:1.5px solid rgba(56,189,248,0.32);border-radius:12px;padding:12px 14px;display:flex;flex-direction:column;gap:8px;flex:1;">
                    <div style="display:flex;justify-content:space-between;align-items:center;">
                        <span style="color:#ffffff;font-size:0.84rem;font-weight:900;">Substat Bans (${st.type})</span>
                        <span style="color:#38bdf8;font-family:Consolas,monospace;font-size:0.74rem;font-weight:900;">${activeBans.length} / ${banCap} Slots</span>
                    </div>
                    <div style="display:flex;flex-wrap:wrap;gap:5px;">${banPillsHtml}</div>
                </div>
            </div>
        </div>
    </div>`;
};
