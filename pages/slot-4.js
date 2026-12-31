window.TOWER_PAGES = window.TOWER_PAGES || {};

window.TOWER_PAGES.slot4 = function renderUltimateWeaponsPage({ fullData, svgs }) {
    const sdk = fullData?.sdk || {};
    const uws = Array.isArray(fullData?.parsedLookups?.ultimateWeapons) ? fullData.parsedLookups.ultimateWeapons : [];
    const allLabs = Array.isArray(fullData?.parsedLookups?.labs) ? fullData.parsedLookups.labs : [];

    const getLabByName = (labName) => {
        const found = allLabs.find((l) => l.name && l.name.toLowerCase() === labName.toLowerCase());
        return found ? (Number(found.level) || 0) : 0;
    };

    const getActiveEffects = (mod) => {
        if (!mod || !Array.isArray(mod.resolvedEffects)) return [];
        const lvl = Number(mod.level) || 0;
        const maxActive = lvl >= 201 ? 7 : (lvl >= 161 ? 6 : (lvl >= 141 ? 5 : (lvl >= 101 ? 4 : (lvl >= 41 ? 3 : (lvl >= 1 ? 2 : 0)))));
        return mod.resolvedEffects.slice(0, maxActive).filter(Boolean);
    };

    const sdkMods = Array.isArray(sdk.modules?.equipped) ? sdk.modules.equipped : [];
    const primaryCore = sdkMods.find((m) => m.role === 'primary' && m.category === 'Core' && m.infoIndex !== null) || null;
    const assistCore = sdkMods.find((m) => m.role === 'assist' && m.category === 'Core' && m.infoIndex !== null) || null;
    const activeSubs = [...getActiveEffects(primaryCore), ...getActiveEffects(assistCore)];
    const getSubBonus = (matchText) => {
        let sum = 0;
        for (const sub of activeSubs) {
            if (sub.label && sub.label.toLowerCase().includes(matchText.toLowerCase())) {
                let val = Number(sub.benefitValue) || 0;
                if (sub.label.toLowerCase().includes('black hole - size') && val < 2) val = val * 10;
                sum += val;
            }
        }
        return sum;
    };

    const unlockedRelics = Array.isArray(sdk.relics?.relics) ? sdk.relics.relics.filter((r) => r && r.unlocked && r.description) : [];
    let relicUltPct = 0;
    for (const rel of unlockedRelics) {
        const m = String(rel.description).match(/increase\s+ultimate\s+damage\s+by\s+([\d.]+)%/i);
        if (m) relicUltPct += parseFloat(m) || 0;
    }

    const powerNodes = Array.isArray(sdk.vault?.powerNodes) ? sdk.vault.powerNodes : [];
    let vaultUltPct = 0;
    for (const node of powerNodes) {
        if (node && node.unlocked && /ultimate\s+weapon\s+damage/i.test(String(node.name || ''))) {
            const m = String(node.name).match(/([\d.]+)%/);
            if (m) vaultUltPct += parseFloat(m) || 0;
        }
    }

    const parseVal = (v, fallback) => {
        if (typeof v === 'number') return v;
        if (typeof v === 'string') {
            const n = parseFloat(v.replace(/[^0-9.-]/g, ''));
            return Number.isFinite(n) ? n : fallback;
        }
        return fallback;
    };

    const getBase = (u, idx, fb) => {
        const st = u && Array.isArray(u.stats) ? u.stats.at(idx) : null;
        return (st && st.sdkBaseValue !== null && st.sdkBaseValue !== undefined) ? parseVal(st.sdkBaseValue, fb) : fb;
    };

    const formatCd = (sec) => {
        const s = Math.max(0, Math.round(sec));
        return Math.floor(s / 60) > 0 ? `${Math.floor(s / 60)}m ${s % 60}s` : `${s % 60}s`;
    };
    const STONE_COSTS = {
        0: Array.of(
            Array.of(5, 11, 17, 23, 29, 35, 41, 47, 53, 61, 71, 84, 100, 120, 144, 174, 210, 252, 302, 362, 434, 525, 636, 767, 923, 1109, 1295, 1521, 1787, 2103, 2469),
            Array.of(30, 75, 150, 400),
            Array.of(8, 26, 44, 62, 80, 98, 116, 134, 152, 170, 188, 206, 224, 242, 260)
        ),
        1: Array.of(
            Array.of(5, 11, 17, 23, 29, 35, 41, 47, 53, 61, 71, 84, 100, 120, 144, 174, 210, 252, 302, 362, 432, 528, 654, 810, 996, 1222, 1488, 1804, 2180, 2636, 2742, 2848, 2954, 3060, 3166),
            Array.of(4, 12, 35, 70, 120, 180, 275, 350, 420, 500, 600, 750, 950, 1200, 1500),
            Array.of(8, 24, 40, 56, 72, 88, 104, 120, 136, 152, 168, 184, 200, 216, 232, 750)
        ),
        2: Array.of(
            Array.of(5, 11, 17, 23, 29, 35, 41, 47, 53, 61, 71, 84, 100, 120, 144, 174, 210, 254, 308, 374, 452, 558, 694, 880, 1126, 1432, 1813, 2269, 2800, 3406),
            Array.of(200, 500, 850, 1400),
            Array.of(8, 24, 40, 56, 72, 88, 104, 120, 136, 152, 168, 184, 200, 216, 232, 248, 264, 280, 346, 512, 688, 874, 1070, 1276, 1492)
        ),
        3: Array.of(
            Array.of(5, 14, 23, 32, 41, 50, 59, 68, 77, 86, 95, 104, 113, 122, 131, 140, 149, 158, 167, 176, 185, 194, 203, 212, 221, 230, 239, 248, 257, 266, 275, 284, 293, 302, 311),
            Array.of(15, 25, 40, 60, 120, 150, 200, 300, 450, 650, 900),
            Array.of(10, 31, 52, 73, 94, 115, 136, 157, 178, 199, 220, 241)
        ),
        4: Array.of(
            Array.of(5, 11, 17, 23, 29, 35, 41, 47, 53, 61, 71, 84, 100, 120, 144, 174, 210, 254, 308, 374, 454, 540, 632, 730, 834, 944, 1060, 1182, 1312, 1448, 1592, 1742, 1898, 2060, 2228),
            Array.of(50, 125, 250),
            Array.of(8, 24, 40, 56, 72, 88, 104, 120, 136, 152, 168, 184, 200, 216, 232)
        )
    };
    Object.assign(STONE_COSTS, {
        5: Array.of(
            Array.of(5, 13, 22, 32, 43, 55, 68, 82, 98, 116, 138, 162, 250, 350, 500, 700, 950, 1250, 1600, 2000),
            Array.of(5, 14, 23, 32, 41, 50, 59, 68, 77, 87, 98, 110, 123, 137, 152, 168, 185, 203, 222, 242, 263, 285, 308, 332, 356, 380, 404, 428, 452, 476, 530, 614, 728, 872, 1046, 1250, 1484, 1748),
            Array.of(10, 28, 46, 64, 82, 100, 118, 136, 154, 172, 190, 208, 226, 244, 262, 300, 368, 476, 644, 872)
        ),
        6: Array.of(
            Array.of(5, 11, 17, 23, 29, 35, 41, 47, 53, 61, 71, 84, 100, 120, 144, 174, 210, 252, 302, 362, 434, 525, 636, 772, 938, 1134, 1360, 1616, 1902, 2228, 2594, 2800, 3006, 3212, 3418),
            Array.of(10, 20, 35, 55, 100, 120, 150, 200, 260, 330, 410, 500, 600, 710),
            Array.of(8, 26, 44, 62, 80, 98, 116, 134, 152, 170, 188, 206, 224, 242, 260)
        ),
        7: Array.of(
            Array.of(5, 12, 19, 26, 34, 43, 53, 64, 76, 89, 103, 118, 134, 151, 169, 189, 211, 236, 264, 295),
            Array.of(5, 14, 23, 32, 41, 50, 59, 68, 77, 86, 95, 104, 113, 122, 131, 165, 224, 308, 417, 551, 710, 894, 1103),
            Array.of(10, 28, 46, 64, 82, 100, 118, 136, 154, 172, 190, 208, 226, 244, 262)
        ),
        8: Array.of(
            Array.of(5, 13, 21, 30, 40, 52, 65, 80, 95, 112, 133, 150, 180, 220, 280, 320, 360, 420, 500, 600, 720, 850, 1000, 1175, 1400, 1650, 1925, 2225, 2550, 2900),
            Array.of(5, 16, 27, 38, 49, 60, 71, 82, 93, 104, 115, 126, 137, 148, 159, 170, 181, 192, 203, 214, 225, 236, 247, 258, 269, 280, 291, 302, 313, 324, 337, 352, 369, 388, 409, 432, 457, 484, 513, 544, 577, 612, 649, 688, 729, 772, 817, 864, 913, 964, 1017, 1072, 1129, 1188, 1249, 1312, 1377, 1444, 1513, 1584),
            Array.of(375, 850, 2500)
        )
    });
    const rawPrimaryCore = (primaryCore && Number(primaryCore.mainStatMult) > 0) ? Number(primaryCore.mainStatMult) : 1;
    const primaryCoreMult = rawPrimaryCore > 1 ? (1 + (rawPrimaryCore - 1) * 1.56) : 1;
    const rawAssistCore = (assistCore && Number(assistCore.mainStatMult) > 0) ? Number(assistCore.mainStatMult) : 1;
    const assistCoreMult = rawAssistCore > 1 ? (1 + (rawAssistCore - 1) * 1.56) : 1;
    const totalUwDmgMult = primaryCoreMult * assistCoreMult * (1 + relicUltPct / 100) * (1 + vaultUltPct / 100);
    const uwDurLab = getLabByName('Ultimate Weapon Durations');

    const gtUw = uws.find((u) => u.id === 5);
    const bhUw = uws.find((u) => u.id === 7);
    const dwUw = uws.find((u) => u.id === 2);
    const baseGtCd = getBase(gtUw, 2, 300) + getSubBonus('Golden Tower - Cooldown');
    const baseBhCd = getBase(bhUw, 2, 200) + getSubBonus('Black Hole - Cooldown');
    const baseDwCd = getBase(dwUw, 2, 300) + getSubBonus('Death Wave - Cooldown');

    const mvnMod = [primaryCore, assistCore].find((m) => m && m.mappedName === 'Multiverse Nexus') || null;
    let mvnAvgCd = null;
    if (mvnMod) {
        const mvnOffsets = { 'Epic': 20, 'Epic +': 20, 'Legendary': 10, 'Legendary +': 10, 'Mythic': 1, 'Mythic +': 1, 'Ancestral': -10 };
        const rLabel = mvnMod.role === 'assist' ? (mvnMod.assistSlotUniqueRarity || mvnMod.rarityLabel) : mvnMod.rarityLabel;
        const mvnOffset = mvnOffsets[rLabel] ?? 0;
        const activeCds = [];
        if (gtUw && gtUw.unlocked) activeCds.push(baseGtCd);
        if (bhUw && bhUw.unlocked) activeCds.push(baseBhCd);
        if (dwUw && dwUw.unlocked) activeCds.push(baseDwCd);
        if (activeCds.length > 0) mvnAvgCd = Math.round(activeCds.reduce((a, b) => a + b, 0) / activeCds.length) + mvnOffset;
    }
    const UW_CALC = {
        0: (u) => [
            { label: 'Damage', val: 'x' + Math.round((getBase(u, 0, 2) + getSubBonus('Chain Lightning - Damage')) * totalUwDmgMult) },
            { label: 'Quantity', val: '' + (Math.max(2, getBase(u, 1, 2)) + getSubBonus('Chain Lightning - Quantity')) },
            { label: 'Chance', val: (getBase(u, 2, 5) + getSubBonus('Chain Lightning - Chance')).toFixed(2) + '%' }
        ],
        1: (u) => [
            { label: 'Damage', val: 'x' + Math.round((getBase(u, 0, 10) + getSubBonus('Smart Missiles - Damage')) * totalUwDmgMult) },
            { label: 'Quantity', val: '' + (getBase(u, 1, 5) + getSubBonus('Smart Missiles - Quantity')) },
            { label: 'Cooldown', val: formatCd(getBase(u, 2, 180) + getSubBonus('Smart Missiles - Cooldown')) }
        ],
        2: (u) => [
            { label: 'Damage', val: 'x' + Math.round((getBase(u, 0, 2) + getSubBonus('Death Wave - Damage')) * totalUwDmgMult) },
            { label: 'Quantity', val: '' + (getBase(u, 1, 1) + getSubBonus('Death Wave - Quantity')) },
            { label: 'Cooldown', val: formatCd(mvnAvgCd !== null ? mvnAvgCd : baseDwCd) }
        ],
        3: (u) => [
            { label: 'Duration', val: (Math.max(5, getBase(u, 0, 5)) + getLabByName('Chrono Field Duration') + uwDurLab + getSubBonus('Chrono Field - Duration')) + 's' },
            { label: 'Slow', val: Math.min(90, getBase(u, 1, 20) + getLabByName('Chrono Field Reduction %') * 0.5 + getSubBonus('Chrono Field - Speed Reduction')) + '%' },
            { label: 'Cooldown', val: formatCd(getBase(u, 2, 180) + getSubBonus('Chrono Field - Cooldown')) }
        ],
        4: (u) => [
            { label: 'Damage', val: 'x' + Math.round((getBase(u, 0, 10) + getSubBonus('Inner Land Mines - Damage')) * totalUwDmgMult) },
            { label: 'Quantity', val: '' + (getBase(u, 1, 3) + getSubBonus('Inner Land Mines - Quantity')) },
            { label: 'Cooldown', val: formatCd(getBase(u, 2, 200) + getSubBonus('Inner Land Mines - Cooldown')) }
        ],
        5: (u) => [
            { label: 'Bonus', val: 'x' + (getBase(u, 0, 5) + getLabByName('Golden Tower Bonus') * 0.15 + getSubBonus('Golden Tower - Bonus')).toFixed(1) },
            { label: 'Duration', val: (getBase(u, 1, 15) + getLabByName('Golden Tower Duration') + uwDurLab + getSubBonus('Golden Tower - Duration')) + 's' },
            { label: 'Cooldown', val: formatCd(mvnAvgCd !== null ? mvnAvgCd : baseGtCd) }
        ],
        6: (u) => [
            { label: 'Damage', val: 'x' + ((getBase(u, 0, 10) + getSubBonus('Poison Swamp - Damage')) * totalUwDmgMult).toFixed(1) },
            { label: 'Duration', val: (getBase(u, 1, 30) + uwDurLab + getSubBonus('Poison Swamp - Duration')).toFixed(1) + 's' },
            { label: 'Cooldown', val: formatCd(getBase(u, 2, 125) + getSubBonus('Poison Swamp - Cooldown')) }
        ],
        7: (u) => [
            { label: 'Size', val: (getBase(u, 0, 30) + getSubBonus('Black Hole - Size')).toFixed(2) + 'm' },
            { label: 'Duration', val: (getBase(u, 1, 15) + uwDurLab + getSubBonus('Black Hole - Duration')) + 's' },
            { label: 'Cooldown', val: formatCd(mvnAvgCd !== null ? mvnAvgCd : baseBhCd) }
        ],
        8: (u) => [
            { label: 'Bonus', val: 'x' + (getBase(u, 0, 8) + getSubBonus('Spotlight - Bonus')).toFixed(1) },
            { label: 'Angle', val: (getBase(u, 1, 30) + getSubBonus('Spotlight - Angle')) + '°' },
            { label: 'Quantity', val: '' + (getBase(u, 2, 1) + getSubBonus('Spotlight - Quantity')) }
        ],
        9: (u) => [
            { label: 'Block %', val: (40.0 + (Number(u?.stats?.at(0)?.level) || 0) * 1.0 + getSubBonus('Dome - Block')).toFixed(1) + '%' },
            { label: 'Amplification', val: (1.0 + (Number(u?.stats?.at(1)?.level) || 0) * 0.5 + getSubBonus('Dome - Amplification')).toFixed(1) + '%' },
            { label: 'Cooldown', val: formatCd(300 - (Number(u?.stats?.at(2)?.level) || 0) * 10 + getSubBonus('Dome - Cooldown')) }
        ]

    };
    if (!document.getElementById('uwInspectAnimStyle')) {
        const st = document.createElement('style');
        st.id = 'uwInspectAnimStyle';
        st.textContent = `
            @keyframes uwCardTopIn { 0% { opacity: 0; transform: translateY(-14px) scale(0.96); } 100% { opacity: 1; transform: translateY(0) scale(1); } }
            @keyframes uwIconPulse { 0%, 100% { transform: scale(1); filter: drop-shadow(0 0 12px rgba(56,189,248,0.55)); } 50% { transform: scale(1.07); filter: drop-shadow(0 0 22px rgba(56,189,248,0.9)); } }
            .uw-inspect-top { animation: uwCardTopIn 0.36s cubic-bezier(0.22, 1, 0.36, 1) both; }
            .uw-inspect-icon { animation: uwIconPulse 2.4s ease-in-out infinite; }
            .uw-row-card { transition: transform 0.18s ease, box-shadow 0.18s ease; }
            .uw-row-card:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(56,189,248,0.22); }
        `;
        document.head.appendChild(st);
    }

    const UW_ICON_SLUG = { 0: 'cl_uw', 1: 'sm_uw', 2: 'dw_uw', 3: 'cf_uw', 4: 'ilm_uw', 5: 'gt_uw', 6: 'ps_uw', 7: 'bh_uw', 8: 'sl_uw', 9: 'td_uw' };

    const getModSubRow = (subLabel) => {
        const found = activeSubs.find((s) => s && s.label && s.label.toLowerCase() === subLabel.toLowerCase());
        const val = found && found.displayText ? String(found.displayText).split(' ').at(0) : '';
        return { text: `${subLabel} Module Effect`, val, active: Boolean(found) };
    };

    const getUniqueRow = (modName, fallbackDesc) => {
        const eqMod = [primaryCore, assistCore].find((m) => m && m.mappedName === modName) || null;
        const text = eqMod && eqMod.uniqueEffect ? String(eqMod.uniqueEffect).replace(/<[^>]+>/g, '') : fallbackDesc;
        return { text, val: eqMod ? eqMod.mappedName : '', active: Boolean(eqMod) };
    };

    const getLabEnhRow = (labName, labelText, formatFn) => {
        const lv = getLabByName(labName);
        return { text: labelText, val: lv > 0 ? formatFn(lv) : 'Locked', active: lv > 0 };
    };
    const UW_INSPECT_META = {
        0: {
            desc: (s) => `On Hit: ${s.at(2)?.val} chance to cast ${s.at(1)?.val} Chain Lightnings dealing ${s.at(0)?.val} Tower Damage (scales with all Crit).`,
            getEnhancements: () => {
                const shockUnlock = getLabByName('Chain Lightning Shock') > 0;
                const shockChanceLv = getLabByName('Shock Chance');
                const shockMultLv = getLabByName('Shock Multiplier');
                const chainThunderLv = getLabByName('Chain Thunder');
                const scatterAmpLv = getLabByName('Lightning Amplifier - Scatter');
                return [
                    { text: 'Chain Lightning Hit: Chance to Shock (Increase Damage).', val: '', active: shockUnlock },
                    { text: 'Chance for Chain Lightning to apply Shock.', val: shockUnlock ? `${(3 + Math.max(0, shockChanceLv - 1) * 0.5).toFixed(2)}%` : 'Locked', active: shockUnlock },
                    { text: 'Bonus Damage taken by Shocked Enemies.', val: shockUnlock ? `${(1.10 + shockMultLv * 0.04).toFixed(2)}x` : 'Locked', active: shockUnlock },
                    { text: '-10% Enemy Damage per 6% Health lost (Max 90%).', val: chainThunderLv > 0 ? `${chainThunderLv * 3}%` : 'T16 W60', active: chainThunderLv > 0 },
                    { text: 'Consecutive hits amplify Damage on Scatters.', val: scatterAmpLv > 0 ? `${(1 + scatterAmpLv * 0.3).toFixed(2)}x` : 'T16 W60', active: scatterAmpLv > 0 },
                    { text: 'Ultimate Weapons Overall Damage Bonus from The Vault', val: `+${vaultUltPct}%`, active: vaultUltPct > 0 },
                    getUniqueRow('Dimension Core', '60% hit. 2x Shock Chance/Multi (Stacking, Max 0).'),
                    getModSubRow('Chain Lightning - Damage'),
                    getModSubRow('Chain Lightning - Quantity'),
                    getModSubRow('Chain Lightning - Chance')
                ];
            }
        },
        1: {
            desc: (s) => `Fires ${s.at(1)?.val} Smart Missiles every ${s.at(2)?.val}, each dealing ${s.at(0)?.val} Tower Damage in an area.`,
            getEnhancements: () => [
                getLabEnhRow('Missiles Explosion', 'Smart Missiles explode dealing AoE Damage.', () => 'Active'),
                getLabEnhRow('Missile Radius', 'Increases Smart Missile explosion radius.', (lv) => `+${(lv * 0.05).toFixed(2)}m`),
                getLabEnhRow('Missiles Amplifier', 'Subsequent missile hits deal amplified damage.', (lv) => `+${(lv * 1.5).toFixed(1)}x`),
                getLabEnhRow('Missile Barrage', 'Fires a volley of Smart Missiles on activation.', (lv) => `${20 + (lv - 1) * 5} Missiles`),
                getLabEnhRow('Missile Despawn Time', 'Increases Smart Missile flight duration.', (lv) => `+${(lv * 0.5).toFixed(1)}s`),
                { text: 'Ultimate Weapons Overall Damage Bonus from The Vault', val: `+${vaultUltPct}%`, active: vaultUltPct > 0 },
                getModSubRow('Smart Missiles - Damage'),
                getModSubRow('Smart Missiles - Quantity'),
                getModSubRow('Smart Missiles - Cooldown')
            ]
        },
        2: {
            desc: (s) => `Fires ${s.at(1)?.val} Death Wave(s) every ${s.at(2)?.val} dealing ${s.at(0)?.val} Tower Damage and applying health & coin bonuses.`,
            getEnhancements: () => [
                getLabEnhRow('Death Wave Health', 'Enemies hit increase Tower Max Health.', (lv) => `+${lv * 25}%`),
                getLabEnhRow('Death Wave Coin Bonus', 'Enemies hit drop bonus Coins.', (lv) => `${(1.5 + lv * 0.05).toFixed(2)}x`),
                getLabEnhRow('Death Wave Cells Bonus', 'Elites hit drop bonus Cells.', (lv) => `${(1 + lv * 0.1).toFixed(1)}x`),
                getLabEnhRow('Death Wave Damage Amplifier', 'Effect waves amplify Death Wave damage.', (lv) => `+${(lv * 1.5).toFixed(1)}x`),
                getLabEnhRow('Death Wave Armor Stripping', 'Effect waves strip enemy armor.', (lv) => `${(lv * 0.5).toFixed(1)}%`),
                { text: 'Ultimate Weapons Overall Damage Bonus from The Vault', val: `+${vaultUltPct}%`, active: vaultUltPct > 0 },
                getUniqueRow('Multiverse Nexus', 'Syncs Golden Tower, Black Hole, and Death Wave cooldowns to their average.'),
                getModSubRow('Death Wave - Damage'),
                getModSubRow('Death Wave - Quantity'),
                getModSubRow('Death Wave - Cooldown')
            ]
        },
        3: {
            desc: (s) => `Deploys a Chrono Field for ${s.at(0)?.val} every ${s.at(2)?.val}, slowing enemy speed by ${s.at(1)?.val}.`,
            getEnhancements: () => [
                getLabEnhRow('Chrono Field Duration', 'Increases Chrono Field active duration.', (lv) => `+${lv}s`),
                getLabEnhRow('Chrono Field Reduction %', 'Increases enemy slow percentage inside Chrono Field.', (lv) => `+${(lv * 0.5).toFixed(1)}%`),
                getLabEnhRow('Chrono Field Damage Reduction', 'Reduces enemy damage while inside Chrono Field.', (lv) => `${(10 + (lv - 1) * 0.5).toFixed(1)}%`),
                getLabEnhRow('Chrono Field Range', 'Increases Chrono Field radius.', (lv) => `+${lv * 3}m`),
                getModSubRow('Chrono Field - Duration'),
                getModSubRow('Chrono Field - Speed Reduction'),
                getModSubRow('Chrono Field - Cooldown')
            ]
        },
        4: {
            desc: (s) => `Spawns ${s.at(1)?.val} Inner Land Mines every ${s.at(2)?.val}, each dealing ${s.at(0)?.val} Tower Damage on contact.`,
            getEnhancements: () => [
                getLabEnhRow('Inner Mine Stun', 'Inner Land Mines stun enemies on detonation.', () => 'Active'),
                getLabEnhRow('Inner Mine Blast Radius', 'Increases Inner Land Mine explosion radius.', (lv) => `+${(lv * 0.1).toFixed(1)}m`),
                getLabEnhRow('Inner Mine Rotation Speed', 'Increases rotation speed of Inner Land Mines.', (lv) => `+${(lv * 0.8).toFixed(1)}`),
                { text: 'Ultimate Weapons Overall Damage Bonus from The Vault', val: `+${vaultUltPct}%`, active: vaultUltPct > 0 },
                getUniqueRow('Magnetic Hook', 'Fires Inner Land Mines directly at Bosses.'),
                getModSubRow('Inner Land Mines - Damage'),
                getModSubRow('Inner Land Mines - Quantity'),
                getModSubRow('Inner Land Mines - Cooldown')
            ]
        },
        5: {
            desc: (s) => `Multiplies all Cash & Coins earned by ${s.at(0)?.val} for ${s.at(1)?.val} every ${s.at(2)?.val}.`,
            getEnhancements: () => [
                getLabEnhRow('Golden Tower Bonus', 'Increases Golden Tower Cash & Coin multiplier.', (lv) => `+${(lv * 0.15).toFixed(2)}x`),
                getLabEnhRow('Golden Tower Duration', 'Increases Golden Tower active duration.', (lv) => `+${lv}s`),
                getLabEnhRow('Ultimate Weapon Durations', 'Increases duration of Golden Tower.', (lv) => `+${lv}s`),
                getUniqueRow('Multiverse Nexus', 'Syncs Golden Tower, Black Hole, and Death Wave cooldowns to their average.'),
                getModSubRow('Golden Tower - Bonus'),
                getModSubRow('Golden Tower - Duration'),
                getModSubRow('Golden Tower - Cooldown')
            ]
        },
        6: {
            desc: (s) => `Creates a Poison Swamp lasting ${s.at(1)?.val} every ${s.at(2)?.val}, dealing ${s.at(0)?.val} Tower Damage per second.`,
            getEnhancements: () => [
                getLabEnhRow('Swamp Stun', 'Enemies entering Poison Swamp have a chance to be stunned.', () => 'Active'),
                getLabEnhRow('Swamp Stun Chance', 'Chance to stun enemies inside Poison Swamp.', (lv) => `${(5 + lv * 2.5).toFixed(1)}%`),
                getLabEnhRow('Swamp Stun Time', 'Duration of Poison Swamp stun.', (lv) => `${(1 + lv * 0.3).toFixed(1)}s`),
                getLabEnhRow('Swamp Radius', 'Increases Poison Swamp radius.', (lv) => `+${(lv * 0.04).toFixed(2)}x`),
                { text: 'Ultimate Weapons Overall Damage Bonus from The Vault', val: `+${vaultUltPct}%`, active: vaultUltPct > 0 },
                getUniqueRow('Harmony Conductor', 'Poisoned enemies have a chance to miss attacks.'),
                getModSubRow('Poison Swamp - Damage'),
                getModSubRow('Poison Swamp - Duration'),
                getModSubRow('Poison Swamp - Cooldown')
            ]
        },
        7: {
            desc: (s) => `Spawns a Black Hole of size ${s.at(0)?.val} for ${s.at(1)?.val} every ${s.at(2)?.val}, pulling and damaging enemies.`,
            getEnhancements: () => [
                getLabEnhRow('Extra Black Hole', 'Spawns an additional Black Hole simultaneously.', (lv) => `+${lv}`),
                getLabEnhRow('Black Hole Coin Bonus', 'Enemies killed inside Black Hole drop bonus Coins.', (lv) => `${(1 + lv * 0.5).toFixed(2)}x`),
                getLabEnhRow('Black Hole Damage', 'Deals % max health damage per second to enemies inside.', (lv) => `${(lv * 0.2).toFixed(2)}%/s`),
                getLabEnhRow('Black Hole Disable Ranged Enemies', 'Prevents ranged enemies inside Black Hole from firing.', () => 'Active'),
                getUniqueRow('Primordial Collapse', 'Spawns an extra Black Hole and reduces damage taken from enemies inside.'),
                getModSubRow('Black Hole - Size'),
                getModSubRow('Black Hole - Duration'),
                getModSubRow('Black Hole - Cooldown')
            ]
        },
        8: {
            desc: (s) => `Projects ${s.at(2)?.val} Spotlight beam(s) with ${s.at(1)?.val} angle, increasing damage dealt inside by ${s.at(0)?.val}.`,
            getEnhancements: () => [
                getLabEnhRow('Spotlight Coin Bonus', 'Enemies killed inside Spotlight drop bonus Coins.', (lv) => `${(1 + lv * 0.1).toFixed(2)}x`),
                getLabEnhRow('Spotlight Missiles', 'Periodically fires a Smart Missile inside Spotlight.', (lv) => `Every ${Math.max(2, 20 - lv)}s`),
                { text: 'Ultimate Weapons Overall Damage Bonus from The Vault', val: `+${vaultUltPct}%`, active: vaultUltPct > 0 },
                getUniqueRow('Om Chip', 'Spotlight rotates to focus on Bosses.'),
                getModSubRow('Spotlight - Bonus'),
                getModSubRow('Spotlight - Angle'),
                getModSubRow('Spotlight - Quantity')
            ]
        },
        9: {
            desc: (s) => `Blocks ${s.at(0)?.val} of all incoming enemy damage. Every ${s.at(2)?.val}, the Dome gets stronger, but a hit resets it to its base.`,
            getEnhancements: () => [
                getModSubRow('The Dome - Block %'),
                getModSubRow('The Dome - Amplification'),
                getModSubRow('The Dome - Cooldown')
            ]
        }

    };
    window.closeUwInspect = () => { const ov = document.getElementById('uwInspectOverlay'); if (ov) ov.remove(); };

    window.openUwInspect = (uwId) => {
        window.closeUwInspect();
        const u = uws.find((item) => Number(item.id) === Number(uwId));
        if (!u) return;

        const liveStats = (UW_CALC[u.id] || (() => []))(u);
        const meta = UW_INSPECT_META[u.id] || { desc: () => '', getEnhancements: () => [] };
        const fileSlug = UW_ICON_SLUG[u.id] || 'cl_uw';
        const iconSrc = typeof resolveAssetPath === 'function' ? resolveAssetPath(`uw/${fileSlug}.png`) : `assets/uw/${fileSlug}.png`;

        const enhRows = typeof meta.getEnhancements === 'function' ? meta.getEnhancements() : [];
        const enhHtml = enhRows.map((row) => `
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:14px;padding:3px 0;font-size:0.86rem;line-height:1.3;opacity:${row.active ? '1' : '0.45'};">
                <span style="color:${row.active ? '#ffffff' : '#94a3b8'};font-weight:${row.active ? '800' : '600'};text-align:left;">${row.text}</span>
                ${row.val ? `<span style="color:${row.active ? '#38bdf8' : '#64748b'};font-weight:900;font-family:Consolas,monospace;flex-shrink:0;text-align:right;">${row.val}</span>` : ''}
            </div>
        `).join('');

        const overlay = document.createElement('div');
        overlay.id = 'uwInspectOverlay';
        overlay.onclick = (e) => { if (e.target === overlay) window.closeUwInspect(); };
        overlay.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(4,5,10,0.82);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:18px;';

        overlay.innerHTML = `<div class="uw-inspect-top" style="width:100%;max-width:460px;max-height:86vh;overflow-y:auto;background:linear-gradient(180deg,rgba(14,24,48,0.98),rgba(9,15,32,0.99));border:2.5px solid #e2e8f0;box-shadow:0 0 26px rgba(56,189,248,0.32),0 20px 50px rgba(0,0,0,0.85);border-radius:16px;padding:20px 24px;display:flex;flex-direction:column;align-items:center;gap:12px;">
            <h2 style="color:#ffffff;font-size:1.65rem;font-weight:900;letter-spacing:0.2px;text-align:center;">${u.name}</h2>
            <div style="height:78px;display:flex;align-items:center;justify-content:center;">
                <img class="uw-inspect-icon" src="${iconSrc}" alt="${u.name}" style="width:76px;height:76px;object-fit:contain;display:block;" onerror="this.outerHTML=(window.assetNotFoundHtml ? window.assetNotFoundHtml(72, 'uw/${fileSlug}.png') : '')">
            </div>
            <p style="color:#e2e8f0;font-size:0.95rem;font-weight:700;line-height:1.38;text-align:center;max-width:380px;">${meta.desc(liveStats)}</p>
            <div style="width:100%;margin-top:6px;padding-top:12px;border-top:1px solid rgba(56,189,248,0.28);display:flex;flex-direction:column;gap:6px;">
                <h3 style="color:#ffffff;font-size:1.25rem;font-weight:900;text-align:center;margin-bottom:4px;">Enhancements</h3>
                ${enhHtml}
            </div>
        </div>`;

        document.body.appendChild(overlay);
    };
    const stoneMiniIcon = (() => {
        const src = typeof resolveAssetPath === 'function' ? resolveAssetPath('currencies/stone_icon.png') : 'assets/currencies/stone_icon.png';
        return `<img src="${src}" alt="Stone" style="width:19px;height:19px;object-fit:contain;display:inline-block;vertical-align:middle;" onerror="this.outerHTML=(window.assetNotFoundHtml ? window.assetNotFoundHtml(19, 'currencies/stone_icon.png') : '<span style=&quot;color:#ef4444;font-size:0.65rem;font-weight:800;&quot;>Asset Not Found</span>')">`;
    })();

    const sortedUws = [...uws].sort((a, b) => Number(Boolean(b.unlocked)) - Number(Boolean(a.unlocked)));

    const rowsHtml = sortedUws.map((u) => {
        const isUnl = Boolean(u.unlocked);
        const liveStats = (UW_CALC[u.id] || (() => []))(u);
        const costTables = STONE_COSTS[u.id] || Array.of([], [], []);
        const fileSlug = UW_ICON_SLUG[u.id] || 'cl_uw';
        const iconSrc = typeof resolveAssetPath === 'function' ? resolveAssetPath(`uw/${fileSlug}.png`) : `assets/uw/${fileSlug}.png`;

        const statBoxesHtml = liveStats.map((ls, idx) => {
            const st = Array.isArray(u.stats) ? u.stats.at(idx) : null;
            const curLv = Math.max(0, Number(st?.level) || 0);
            const table = costTables.at(idx) || [];
            const maxLv = Number(st?.maxLevel) || table.length;
            const isMaxed = isUnl && curLv >= maxLv;
            const nextCost = isMaxed ? null : table.at(curLv);
            const costDisplay = !isUnl
                ? `<span style="color:#64748b;">Locked</span>`
                : (isMaxed ? `<span style="color:#FFB51E;">MAX</span>` : `<span style="color:#ffffff;">${Number(nextCost || 0).toLocaleString('en-US')}</span> ${stoneMiniIcon}`);

            return `<div style="background:#0f172a;border:1.5px solid ${isUnl ? 'rgba(56,189,248,0.4)' : 'rgba(148,163,184,0.22)'};border-radius:8px;overflow:hidden;display:flex;flex-direction:column;justify-content:space-between;min-width:0;">
                <div style="padding:10px 8px 9px;text-align:center;">
                    <div style="color:#94a3b8;font-size:0.84rem;font-weight:800;letter-spacing:0.2px;">${ls.label}</div>
                    <div style="color:${isUnl ? '#ffffff' : '#64748b'};font-size:1.38rem;font-weight:900;font-family:Consolas,monospace;margin-top:3px;line-height:1.1;">${ls.val}</div>
                </div>
                <div style="background:#131d33;border-top:1px solid ${isUnl ? 'rgba(56,189,248,0.28)' : 'rgba(148,163,184,0.16)'};padding:5px 10px;display:flex;align-items:center;justify-content:space-between;gap:8px;font-family:Consolas,monospace;">
                    <span style="color:#94a3b8;font-size:0.74rem;font-weight:800;">Upgrade: <strong style="color:${isUnl ? '#38bdf8' : '#64748b'};">${curLv}/${maxLv}</strong></span>
                    <span style="display:inline-flex;align-items:center;gap:6px;font-size:0.94rem;font-weight:900;">${costDisplay}</span>
                </div>
            </div>`;
        }).join('');

        return `<div class="uw-row-card" onclick="window.openUwInspect(${Number(u.id)})" title="Click to inspect ${u.name}" style="width:100%;background:rgba(15,23,42,0.92);border:1.5px solid ${isUnl ? 'rgba(56,189,248,0.38)' : 'rgba(148,163,184,0.22)'};border-radius:12px;overflow:hidden;opacity:${isUnl ? '1' : '0.48'};cursor:pointer;box-sizing:border-box;">
            <div style="background:#131d33;border-bottom:1px solid ${isUnl ? 'rgba(56,189,248,0.28)' : 'rgba(148,163,184,0.16)'};padding:7px 14px;text-align:center;">
                <h3 style="color:${isUnl ? '#ffffff' : '#94a3b8'};font-size:1.12rem;font-weight:900;letter-spacing:0.3px;">${u.name}</h3>
            </div>
            <div style="padding:10px 14px;display:grid;grid-template-columns:104px repeat(3,minmax(0,1fr));align-items:center;gap:12px;">
                <div style="height:92px;display:flex;align-items:center;justify-content:center;">
                    <img src="${iconSrc}" alt="${u.name}" style="width:90px;height:90px;object-fit:contain;display:block;filter:drop-shadow(0 0 8px rgba(56,189,248,0.35));" onerror="this.outerHTML=(window.assetNotFoundHtml ? window.assetNotFoundHtml(82, 'uw/${fileSlug}.png') : '')">
                </div>
                ${statBoxesHtml}
            </div>
        </div>`;
    }).join('');

    return `<div style="background:linear-gradient(180deg,rgba(15,23,42,0.92),rgba(11,18,34,0.94));border:1px solid rgba(56,189,248,0.35);border-top:3px solid #38bdf8;border-radius:18px;padding:clamp(18px,2.4vw,26px);box-shadow:0 22px 55px rgba(0,0,0,0.65);display:flex;flex-direction:column;gap:14px;">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;padding-bottom:12px;border-bottom:1px solid rgba(148,163,184,0.14);flex-shrink:0;text-align:left;">
            <div style="display:flex;align-items:center;gap:12px;">
                ${svgs?.SVG_TOWER || ''}
                <div>
                    <div style="color:#38bdf8;font-size:0.7rem;font-weight:800;letter-spacing:1.3px;text-transform:uppercase;">Tower Dashboard &bull;</div>
                    <h2 style="color:#ffffff;font-size:1.5rem;font-weight:900;">Ultimate Weapons</h2>
                </div>
            </div>
        </div>
        <div style="flex:1;min-height:0;overflow-y:auto;padding-right:6px;">
            <div style="display:flex;flex-direction:column;gap:12px;width:100%;">
                ${rowsHtml || '<div style="padding:24px;color:#64748b;">No Ultimate Weapon data found.</div>'}
            </div>
        </div>
    </div>`;
};
