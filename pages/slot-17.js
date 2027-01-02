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
            step: 'setup',
            type: 'Cannon',
            rarity: 'Ancestral',
            level: 141,
            slots: [],
            bans: { Cannon: [], Armor: [], Generator: [], Core: [] },
            initializedBans: false,
            shardsSpent: 0,
            rollsDone: 0,
            lastLog: 'Configure your desired substats below or lock the ones you already own.'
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
            st.slots.push({ label: nextSub.label, rarity: st.rarity, locked: false, active: st.slots.length === 0 });
        }
        if (st.slots.length > needed) st.slots.length = needed;
    };
    syncSlotsArray();

    const rerenderSim = () => {
        if (typeof renderActivePage === 'function' && Number(ACTIVE_SLOT) === 17) renderActivePage(17);
    };

    window.setSimStep = (nextStep) => { st.step = nextStep; syncSlotsArray(); rerenderSim(); };
    window.setSimModuleType = (newType) => {
        st.type = newType;
        st.slots = [];
        st.shardsSpent = 0;
        st.rollsDone = 0;
        syncSlotsArray();
        rerenderSim();
    };
    window.setSimRarity = (newRar) => {
        st.rarity = newRar;
        const maxCap = RARITY_CAPS[newRar] || 200;
        if (st.level > maxCap) st.level = maxCap;
        const maxIdx = RARITY_ORDER.indexOf(newRar);
        st.slots.forEach((s) => { if (RARITY_ORDER.indexOf(s.rarity) > maxIdx) s.rarity = newRar; });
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
        if (s.locked) s.active = false;
        rerenderSim();
    };

    window.toggleSimSlotWanted = (slotIdx) => {
        const s = st.slots[slotIdx];
        if (!s || s.locked) return;
        s.active = !s.active;
        rerenderSim();
    };

    window.setSimSlotSubstat = (slotIdx, newLabel) => {
        if (st.slots[slotIdx]) { st.slots[slotIdx].label = newLabel; rerenderSim(); }
    };

    window.setSimSlotRarity = (slotIdx, newRar) => {
        if (st.slots[slotIdx]) { st.slots[slotIdx].rarity = newRar; rerenderSim(); }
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

    window.resetSimCounter = () => {
        st.shardsSpent = 0;
        st.rollsDone = 0;
        st.lastLog = 'Reset simulator counters.';
        rerenderSim();
    };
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
            st.slots[i] = { ...st.slots[i], label: chosen.label, rarity: rolledRar };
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
        st.lastLog = `Simulated ${rolls.toLocaleString()} roll(s) for ${(rolls * costPerRoll).toLocaleString()} Reroll Shards.`;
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
    const currentRerollShards = Number(sdk.modules?.shards?.rerollCurrency ?? r.ModuleRerollCurrency_v2 ?? 0);
    if (st.step === 'setup') {
        const typeCardsHtml = TYPE_META.map((tm) => {
            const active = st.type === tm.key;
            const iconSrc = typeof resolveAssetPath === 'function' ? resolveAssetPath(tm.icon) : `assets/${tm.icon}`;
            return `<button type="button" onclick="window.setSimModuleType('${tm.key}')" style="background:${active ? 'linear-gradient(165deg,rgba(14,38,68,0.98),rgba(8,18,36,0.98))' : '#0f172a'};border:2px solid ${active ? '#38bdf8' : 'rgba(148,163,184,0.24)'};box-shadow:${active ? '0 0 18px rgba(56,189,248,0.28)' : 'none'};border-radius:14px;padding:16px 14px;display:flex;flex-direction:column;align-items:center;gap:10px;cursor:pointer;text-align:center;">
                <img src="${iconSrc}" alt="${tm.label}" style="width:52px;height:52px;object-fit:contain;filter:drop-shadow(0 0 8px rgba(56,189,248,0.35));" onerror="this.style.display='none'">
                <div style="color:${active ? '#ffffff' : '#cbd5e1'};font-size:1.05rem;font-weight:900;">${tm.label}</div>
                <div style="color:#94a3b8;font-size:0.74rem;font-weight:700;line-height:1.3;">${tm.desc}</div>
            </button>`;
        }).join('');

        const rarityBtnsHtml = RARITY_ORDER.map((rk) => {
            const active = st.rarity === rk;
            const rCol = RARITY_COLORS[rk];
            return `<button type="button" onclick="window.setSimRarity('${rk}')" style="background:${active ? 'rgba(56,189,248,0.16)' : '#0f172a'};border:2px solid ${active ? rCol : 'rgba(148,163,184,0.24)'};color:${active ? rCol : '#94a3b8'};border-radius:10px;padding:9px 16px;font-size:0.84rem;font-weight:900;cursor:pointer;">${rk}</button>`;
        }).join('');

        const levelPresets = [1, 41, 101, 141, 161, 201].filter((lv) => lv <= maxCap);
        const levelPresetBtnsHtml = levelPresets.map((lv) => {
            const active = st.level === lv;
            return `<button type="button" onclick="window.setSimLevel(${lv})" style="background:${active ? 'rgba(56,189,248,0.22)' : '#0f172a'};border:1.5px solid ${active ? '#38bdf8' : 'rgba(148,163,184,0.24)'};color:${active ? '#ffffff' : '#94a3b8'};border-radius:8px;padding:6px 11px;font-family:Consolas,monospace;font-size:0.76rem;font-weight:900;cursor:pointer;">Lv.${lv} (${getSlotCountForLevel(lv)})</button>`;
        }).join('');

        return `<div style="background:linear-gradient(180deg,rgba(15,23,42,0.92),rgba(11,18,34,0.94));border:1px solid rgba(56,189,248,0.35);border-top:3px solid #38bdf8;border-radius:18px;padding:clamp(18px,2.4vw,26px);box-shadow:0 22px 55px rgba(0,0,0,0.65);display:flex;flex-direction:column;gap:14px;">
            <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;padding-bottom:12px;border-bottom:1px solid rgba(148,163,184,0.14);flex-shrink:0;text-align:left;">
                <div style="display:flex;align-items:center;gap:12px;">${svgs?.SVG_TOWER || ''}<div><div style="color:#38bdf8;font-size:0.7rem;font-weight:800;letter-spacing:1.3px;text-transform:uppercase;">Calculators &amp; Sim &bull;</div><h2 style="color:#ffffff;font-size:1.5rem;font-weight:900;margin:0;">Module Reroll Simulator</h2></div></div>
                <span style="background:#0f172a;border:1px solid rgba(56,189,248,0.32);color:#cbd5e1;padding:6px 12px;border-radius:8px;font-family:Consolas,monospace;font-size:0.76rem;font-weight:900;">Your Reroll Shards: <strong style="color:#38bdf8;">${typeof fmtVal === 'function' ? fmtVal(currentRerollShards) : currentRerollShards.toLocaleString()}</strong></span>
            </div>
            <div style="background:#080d1a;border:1px solid rgba(56,189,248,0.25);border-radius:12px;padding:12px 16px;text-align:left;color:#cbd5e1;font-size:0.84rem;line-height:1.45;">
                <strong style="color:#ffffff;">How it works:</strong> Select your <span style="color:#38bdf8;font-weight:800;">Module Type</span>, <span style="color:#38bdf8;font-weight:800;">Rarity</span>, and <span style="color:#38bdf8;font-weight:800;">Level</span> below to determine how many Substat Slots are available. On the next screen, lock substats you already own, pick your target substats, and view exact roll odds &amp; Reroll Shard costs (with your <strong style="color:#ffffff;">Substat Ban Labs</strong> and <strong style="color:#ffffff;">Reroll Discounts</strong> applied).
            </div>
            <div style="flex:1;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:16px;padding-right:4px;text-align:left;">
                <div style="display:flex;flex-direction:column;gap:8px;">
                    <div style="color:#38bdf8;font-family:Consolas,monospace;font-size:0.78rem;font-weight:900;letter-spacing:0.6px;">STEP 1 &bull; CHOOSE MODULE TYPE</div>
                    <div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;">${typeCardsHtml}</div>
                </div>
                <div style="display:flex;flex-direction:column;gap:8px;">
                    <div style="color:#38bdf8;font-family:Consolas,monospace;font-size:0.78rem;font-weight:900;letter-spacing:0.6px;">STEP 2 &bull; CHOOSE MODULE RARITY</div>
                    <div style="display:flex;flex-wrap:wrap;gap:8px;">${rarityBtnsHtml}</div>
                </div>
                <div style="display:flex;flex-direction:column;gap:8px;">
                    <div style="color:#38bdf8;font-family:Consolas,monospace;font-size:0.78rem;font-weight:900;letter-spacing:0.6px;">STEP 3 &bull; CHOOSE MODULE LEVEL (MAX LV.${maxCap} FOR ${st.rarity.toUpperCase()})</div>
                    <div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;background:#0f172a;border:1px solid rgba(56,189,248,0.28);border-radius:12px;padding:12px 14px;">
                        <input type="number" min="1" max="${maxCap}" value="${st.level}" onchange="window.setSimLevel(this.value)" style="width:78px;background:#080d1a;border:1.5px solid #38bdf8;border-radius:8px;padding:7px 8px;color:#ffffff;font-family:Consolas,monospace;font-size:0.95rem;font-weight:900;text-align:center;">
                        <span style="color:#38bdf8;font-family:Consolas,monospace;font-size:0.86rem;font-weight:900;">= ${slotCount} Substat Slots</span>
                        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-left:auto;">${levelPresetBtnsHtml}</div>
                    </div>
                </div>
            </div>
            <div style="display:flex;justify-content:flex-end;padding-top:8px;border-top:1px solid rgba(148,163,184,0.14);flex-shrink:0;">
                <button type="button" onclick="window.setSimStep('sim')" style="background:linear-gradient(135deg,#0284c7,#38bdf8);border:1.5px solid #7dd3fc;color:#ffffff;border-radius:10px;padding:10px 22px;font-size:0.9rem;font-weight:900;cursor:pointer;box-shadow:0 0 18px rgba(56,189,248,0.35);">Continue with ${st.type} (${st.rarity} Lv.${st.level}) &rarr;</button>
            </div>
        </div>`;
    }
    const maxRarIdx = RARITY_ORDER.indexOf(st.rarity);
    const allowedRars = RARITY_ORDER.slice(0, maxRarIdx + 1);
    const totalW = allowedRars.reduce((sum, rk) => sum + (RARITY_WEIGHTS[rk] || 0), 0);
    const eligibleCount = Math.max(1, pool.filter((p) => !activeBans.includes(p.label) && !st.slots.some((s) => s.locked && s.label === p.label)).length);

    const wantedSlots = st.slots.filter((s) => !s.locked && s.active && !activeBans.includes(s.label));
    let singleOpenHitProb = 0;
    for (const ws of wantedSlots) {
        const minIdx = RARITY_ORDER.indexOf(ws.rarity);
        const rarProb = allowedRars
            .filter((rk) => RARITY_ORDER.indexOf(rk) >= minIdx)
            .reduce((sum, rk) => sum + (RARITY_WEIGHTS[rk] || 0), 0) / Math.max(0.0001, totalW);
        singleOpenHitProb += rarProb * (1 / eligibleCount);
    }
    singleOpenHitProb = Math.min(0.9999, singleOpenHitProb);
    const rollHitProb = wantedSlots.length > 0 ? (1 - Math.pow(1 - singleOpenHitProb, openSlots)) : 0;
    const expectedRolls = rollHitProb > 0 ? Math.round(1 / rollHitProb) : 0;
    const expectedShards = expectedRolls * finalCostPerRoll;

    const slotsHtml = st.slots.map((slot, idx) => {
        const rCol = RARITY_COLORS[slot.rarity] || '#94a3b8';
        const subMeta = pool.find((p) => p.label === slot.label);
        const valPreview = subMeta?.valuesByRarity?.[slot.rarity] || '';
        const subOptions = pool.map((p) => `<option value="${p.label.replace(/"/g, '&quot;')}" ${p.label === slot.label ? 'selected' : ''}>${p.label}</option>`).join('');
        const rarOptions = allowedRars.map((rk) => `<option value="${rk}" ${rk === slot.rarity ? 'selected' : ''}>${rk}</option>`).join('');

        return `<div style="background:#0f172a;border:1.5px solid ${slot.locked ? '#38bdf8' : (slot.active ? 'rgba(56,189,248,0.5)' : 'rgba(148,163,184,0.22)')};border-left:4px solid ${rCol};border-radius:10px;padding:9px 12px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;">
            <div style="display:flex;align-items:center;gap:8px;flex:1;min-width:220px;">
                <span style="color:#64748b;font-family:Consolas,monospace;font-size:0.74rem;font-weight:900;">#${idx + 1}</span>
                <select onchange="window.setSimSlotSubstat(${idx}, this.value)" style="background:#080d1a;border:1px solid rgba(148,163,184,0.28);border-radius:7px;padding:5px 8px;color:#ffffff;font-size:0.8rem;font-weight:800;flex:1;min-width:145px;">${subOptions}</select>
                <select onchange="window.setSimSlotRarity(${idx}, this.value)" style="background:#080d1a;border:1px solid ${rCol};border-radius:7px;padding:5px 8px;color:${rCol};font-size:0.76rem;font-weight:900;">${rarOptions}</select>
                ${valPreview ? `<span style="color:${rCol};font-family:Consolas,monospace;font-size:0.8rem;font-weight:900;min-width:50px;text-align:right;">${valPreview}</span>` : ''}
            </div>
            <div style="display:flex;align-items:center;gap:6px;">
                ${!slot.locked ? `<button type="button" onclick="window.toggleSimSlotWanted(${idx})" style="background:${slot.active ? 'rgba(56,189,248,0.18)' : '#080d1a'};border:1px solid ${slot.active ? '#38bdf8' : 'rgba(148,163,184,0.25)'};color:${slot.active ? '#38bdf8' : '#64748b'};border-radius:7px;padding:5px 9px;font-family:Consolas,monospace;font-size:0.7rem;font-weight:900;cursor:pointer;">${slot.active ? 'TARGET' : 'IGNORE'}</button>` : ''}
                <button type="button" onclick="window.toggleSimSlotLock(${idx})" style="background:${slot.locked ? 'rgba(56,189,248,0.24)' : '#080d1a'};border:1.5px solid ${slot.locked ? '#38bdf8' : 'rgba(148,163,184,0.28)'};color:${slot.locked ? '#ffffff' : '#94a3b8'};border-radius:7px;padding:5px 10px;font-family:Consolas,monospace;font-size:0.7rem;font-weight:900;cursor:pointer;">${slot.locked ? 'LOCKED' : 'LOCK'}</button>
            </div>
        </div>`;
    }).join('');

    const banPillsHtml = pool.map((p) => {
        const isBanned = activeBans.includes(p.label);
        return `<button type="button" onclick="window.toggleSimBan('${p.label.replace(/'/g, "\\'")}')" style="background:${isBanned ? 'rgba(248,113,113,0.18)' : '#080d1a'};border:1px solid ${isBanned ? '#f87171' : 'rgba(148,163,184,0.22)'};color:${isBanned ? '#fca5a5' : '#94a3b8'};border-radius:7px;padding:4px 8px;font-size:0.7rem;font-weight:800;cursor:pointer;text-decoration:${isBanned ? 'line-through' : 'none'};">${p.label}</button>`;
    }).join('');
    const oddsPctStr = wantedSlots.length === 0 ? '0%' : (rollHitProb * 100).toFixed(3) + '%';
    const avgRollsStr = wantedSlots.length === 0 ? '—' : expectedRolls.toLocaleString();
    const avgShardsStr = wantedSlots.length === 0 ? '—' : (typeof fmtVal === 'function' ? fmtVal(expectedShards) : expectedShards.toLocaleString());
    const userShardsStr = typeof fmtVal === 'function' ? fmtVal(currentRerollShards) : currentRerollShards.toLocaleString();

    return `<div style="background:linear-gradient(180deg,rgba(15,23,42,0.92),rgba(11,18,34,0.94));border:1px solid rgba(56,189,248,0.35);border-top:3px solid #38bdf8;border-radius:18px;padding:clamp(18px,2.4vw,26px);box-shadow:0 22px 55px rgba(0,0,0,0.65);display:flex;flex-direction:column;gap:12px;">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;padding-bottom:12px;border-bottom:1px solid rgba(148,163,184,0.14);flex-shrink:0;text-align:left;">
            <div style="display:flex;align-items:center;gap:12px;">
                <button type="button" onclick="window.setSimStep('setup')" style="background:#0f172a;border:1.5px solid #38bdf8;color:#38bdf8;border-radius:9px;padding:7px 12px;font-size:0.78rem;font-weight:900;cursor:pointer;">&larr; Change Setup</button>
                <div><div style="color:#38bdf8;font-size:0.7rem;font-weight:800;letter-spacing:1.3px;text-transform:uppercase;">${st.type} &bull; ${st.rarity} &bull; Level ${st.level} (${slotCount} Slots)</div><h2 style="color:#ffffff;font-size:1.45rem;font-weight:900;margin:0;">Substat Odds &amp; Reroll Cost</h2></div>
            </div>
            <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;font-family:Consolas,monospace;font-size:0.76rem;font-weight:900;">
                <span style="background:#0f172a;border:1px solid rgba(56,189,248,0.32);color:#cbd5e1;padding:6px 11px;border-radius:8px;">Your Shards: <strong style="color:#38bdf8;">${userShardsStr}</strong></span>
                <span style="background:#0f172a;border:1px solid rgba(56,189,248,0.32);color:#cbd5e1;padding:6px 11px;border-radius:8px;">Cost / Roll: <strong style="color:#38bdf8;">${finalCostPerRoll.toLocaleString()}</strong>${rerollDiscPct > 0 ? ` (-${rerollDiscPct.toFixed(0)}%)` : ''}</span>
            </div>
        </div>
        <div style="flex:1;min-height:0;overflow-y:auto;padding-right:6px;display:grid;grid-template-columns:1.35fr 1fr;gap:12px;">
            <div style="display:flex;flex-direction:column;gap:8px;text-align:left;">
                <div style="display:flex;justify-content:space-between;align-items:center;"><span style="color:#ffffff;font-size:0.86rem;font-weight:900;">Configure Substats (LOCK owned &bull; TARGET wanted)</span><button type="button" onclick="window.resetSimCounter()" style="background:#0f172a;border:1px solid rgba(148,163,184,0.3);color:#94a3b8;border-radius:7px;padding:4px 10px;font-size:0.7rem;font-weight:800;cursor:pointer;">Reset Sim</button></div>
                ${slotsHtml}
                <div style="background:#080d1a;border:1px solid rgba(56,189,248,0.28);border-radius:11px;padding:11px 13px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-top:2px;">
                    <div style="display:flex;gap:7px;flex-wrap:wrap;">
                        <button type="button" onclick="window.runSimReroll(1)" style="background:linear-gradient(135deg,#0284c7,#38bdf8);border:1px solid #7dd3fc;color:#ffffff;border-radius:8px;padding:7px 14px;font-size:0.78rem;font-weight:900;cursor:pointer;">Test Roll 1x</button>
                        <button type="button" onclick="window.runSimReroll(10)" style="background:#0f172a;border:1.5px solid #38bdf8;color:#38bdf8;border-radius:8px;padding:7px 12px;font-size:0.78rem;font-weight:900;cursor:pointer;">10x</button>
                        <button type="button" onclick="window.runSimReroll(100)" style="background:#0f172a;border:1.5px solid #38bdf8;color:#38bdf8;border-radius:8px;padding:7px 12px;font-size:0.78rem;font-weight:900;cursor:pointer;">100x</button>
                    </div>
                    <div style="font-family:Consolas,monospace;font-size:0.76rem;font-weight:900;color:#cbd5e1;">Sim Rolls: <span style="color:#38bdf8;">${st.rollsDone.toLocaleString()}</span> &bull; Spent: <span style="color:#38bdf8;">${st.shardsSpent.toLocaleString()}</span></div>
                </div>
                <div style="color:#94a3b8;font-family:Consolas,monospace;font-size:0.74rem;font-weight:700;">${st.lastLog}</div>
            </div>
            <div style="display:flex;flex-direction:column;gap:10px;text-align:left;">
                <div style="background:#0f172a;border:1.5px solid rgba(56,189,248,0.32);border-radius:12px;padding:14px;display:flex;flex-direction:column;gap:10px;">
                    <div style="color:#ffffff;font-size:0.88rem;font-weight:900;">Expected Chance &amp; Shard Cost</div>
                    <div style="color:#94a3b8;font-size:0.75rem;line-height:1.4;">Probability to hit any of your <strong style="color:#38bdf8;">${wantedSlots.length} TARGET</strong> substat(s) across <strong style="color:#ffffff;">${openSlots} open slot(s)</strong>:</div>
                    <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;font-family:Consolas,monospace;text-align:center;">
                        <div style="background:#080d1a;border:1px solid rgba(56,189,248,0.24);border-radius:8px;padding:8px 6px;"><div style="color:#94a3b8;font-size:0.62rem;">ODDS / ROLL</div><div style="color:#ffffff;font-size:0.86rem;font-weight:900;margin-top:2px;">${oddsPctStr}</div></div>
                        <div style="background:#080d1a;border:1px solid rgba(56,189,248,0.24);border-radius:8px;padding:8px 6px;"><div style="color:#94a3b8;font-size:0.62rem;">AVG ROLLS</div><div style="color:#38bdf8;font-size:0.86rem;font-weight:900;margin-top:2px;">${avgRollsStr}</div></div>
                        <div style="background:#080d1a;border:1px solid rgba(56,189,248,0.24);border-radius:8px;padding:8px 6px;"><div style="color:#94a3b8;font-size:0.62rem;">AVG SHARDS</div><div style="color:#38bdf8;font-size:0.86rem;font-weight:900;margin-top:2px;">${avgShardsStr}</div></div>
                    </div>
                </div>
                <div style="background:#0f172a;border:1.5px solid rgba(56,189,248,0.32);border-radius:12px;padding:14px;display:flex;flex-direction:column;gap:8px;flex:1;">
                    <div style="display:flex;justify-content:space-between;align-items:center;"><span style="color:#ffffff;font-size:0.84rem;font-weight:900;">Substat Bans (${st.type})</span><span style="color:#38bdf8;font-family:Consolas,monospace;font-size:0.74rem;font-weight:900;">${activeBans.length} / ${banCap} Lab Slots</span></div>
                    <div style="display:flex;flex-wrap:wrap;gap:5px;">${banPillsHtml}</div>
                </div>
            </div>
        </div>
    </div>`;
};
