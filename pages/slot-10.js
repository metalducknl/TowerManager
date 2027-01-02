window.TOWER_PAGES = window.TOWER_PAGES || {};

window.TOWER_PAGES.slot10 = function renderLabPriorityPage({ fullData, raw, svgs }) {
    const sdk = fullData?.sdk || {};
    const r = fullData?.fullRawPlayerData || raw || {};
    const labsData = sdk.labs || {};
    const labsList = (Array.isArray(labsData.researches) ? labsData.researches : []).filter((l) => l && l.displayName && String(l.displayName).trim() !== '');
    const activeQueue = Array.isArray(labsData.activeQueue) ? labsData.activeQueue : [];
    const activeResearchSet = new Set(activeQueue.map((q) => Number(q?.labIndex)));
    const uws = Array.isArray(sdk.ultimateWeapons?.slots) ? sdk.ultimateWeapons.slots : [];
    const unlockedUwSet = new Set(uws.filter((u) => u && u.unlocked).map((u) => String(u.chartKey || u.name || '').toLowerCase()));

    if (!window.__LP_FOCUS) window.__LP_FOCUS = 'balanced';
    if (!window.__LP_CELL_MULT) window.__LP_CELL_MULT = 2;
    if (window.__LP_QUERY === undefined) window.__LP_QUERY = '';

    window.setLabPrioFocus = (focus) => {
        window.__LP_FOCUS = focus || 'balanced';
        if (typeof renderActivePage === 'function' && Number(ACTIVE_SLOT) === 10) renderActivePage(10);
    };
    window.setLabPrioCellMult = (mult) => {
        window.__LP_CELL_MULT = Number(mult) || 1;
        if (typeof renderActivePage === 'function' && Number(ACTIVE_SLOT) === 10) renderActivePage(10);
    };
    window.setLabPrioQuery = (q) => {
        window.__LP_QUERY = String(q || '');
        if (typeof renderActivePage === 'function' && Number(ACTIVE_SLOT) === 10) renderActivePage(10);
    };

    const hwArr = Array.isArray(r.HighestWaveThisTier) ? r.HighestWaveThisTier : [];
    let highestPushTier = 1;
    let highestPushWave = 0;
    for (let t = 1; t < hwArr.length; t++) {
        const w = Number(hwArr[t]) || 0;
        if (w > 0) {
            highestPushTier = t;
            highestPushWave = w;
        }
    }

    const eqMods = Array.isArray(sdk.modules?.equipped) ? sdk.modules.equipped.filter((m) => m && m.infoIndex !== null) : [];
    const avgModLevel = eqMods.length > 0 ? eqMods.reduce((sum, m) => sum + (Number(m.level) || 1), 0) / eqMods.length : 0;
    const eqCards = Array.isArray(sdk.cards?.equippedCards) ? sdk.cards.equippedCards : [];
    const enhSpent = Number(sdk.workshop?.meta?.totalCoinsSpentEnhancements) || 0;

    const allNormalRuns = (Array.isArray(sdk.runs) ? sdk.runs : []).filter((run) => run && !run.isTournament && Number(run.tier) >= 1);
    const farmRuns = allNormalRuns.filter((run) => {
        const w = Number(run.wave ?? run.highestWave ?? 0);
        const rt = Number(run.realTime) || 0;
        return w >= 1500 || rt >= 3600;
    });

    const sourceRuns = farmRuns.length > 0 ? farmRuns : allNormalRuns.filter((run) => Number(run.wave ?? run.highestWave ?? 0) >= 500);
    const tierStats = new Map();
    for (const run of sourceRuns) {
        const t = Number(run.tier);
        const w = Number(run.wave ?? run.highestWave ?? 0);
        const cur = tierStats.get(t) || { count: 0, totalWave: 0, maxWave: 0 };
        cur.count += 1;
        cur.totalWave += w;
        if (w > cur.maxWave) cur.maxWave = w;
        tierStats.set(t, cur);
    }

    let farmTier = 1;
    for (let t = 1; t < hwArr.length; t++) {
        if ((Number(hwArr[t]) || 0) >= 4500) farmTier = t;
    }
    let avgFarmWave = Number(hwArr[farmTier]) || 0;

    if (tierStats.size > 0) {
        let bestScore = -1;
        for (const [t, info] of tierStats.entries()) {
            const meanW = info.totalWave / info.count;
            const score = info.count * 10000 + meanW;
            if (score > bestScore && meanW >= 1500) {
                bestScore = score;
                farmTier = t;
                const pb = Number(hwArr[t]) || info.maxWave;
                const loadoutFactor = Math.min(1.0, 0.88 + (avgModLevel / 1000) + (enhSpent > 0 ? 0.04 : 0) + (eqCards.length >= 15 ? 0.02 : 0));
                avgFarmWave = Math.round(Math.max(meanW, pb * loadoutFactor));
            }
        }
    }

    const nextPushTier = Math.min(24, highestPushTier + (highestPushWave >= 100 ? 1 : 0));
    const facesFleets = highestPushTier >= 14 || farmTier >= 14;
    const deepFarming = avgFarmWave >= 4500;
    const getDisplayLevels = (l) => {
        const rawLv = Math.max(0, Number(l?.level) || 0);
        const rawMax = Math.max(0, Number(l?.maxLevel) || 0);
        const isMastery = String(l?.category || '') === 'Card Masteries';
        const maxLv = (isMastery && rawMax === 10) ? 9 : rawMax;
        const lv = maxLv > 0 ? Math.min(rawLv, maxLv) : rawLv;
        const maxed = Boolean(l?.isMaxed) || (maxLv > 0 && lv >= maxLv);
        return { lv, maxLv, maxed };
    };

    const wallLab = labsList.find((l) => l && (l.slug === 'wall' || /^the wall$/i.test(String(l.displayName || '').trim())));
    const hasWallUnlocked = Number(wallLab?.level || 0) > 0;

    const isLabUnlockedSafe = (lab) => {
        if (lab.isUnlocked === false) return false;
        const { lv } = getDisplayLevels(lab);
        if (lv > 0 || activeResearchSet.has(Number(lab.index))) return true;
        const slugStr = String(lab.slug || '');
        if (/^wall_/.test(slugStr) && !hasWallUnlocked) return false;
        if (/chain_lightning|shock_/.test(slugStr) && !unlockedUwSet.has('chain_lightning')) return false;
        if (/smart_missile|missile_/.test(slugStr) && !unlockedUwSet.has('smart_missiles')) return false;
        if (/death_wave/.test(slugStr) && !unlockedUwSet.has('death_wave')) return false;
        if (/chrono_field/.test(slugStr) && !unlockedUwSet.has('chrono_field')) return false;
        if (/inner_land_mine|inner_mine/.test(slugStr) && !unlockedUwSet.has('inner_land_mines')) return false;
        if (/golden_tower/.test(slugStr) && !unlockedUwSet.has('golden_tower')) return false;
        if (/poison_swamp|swamp_/.test(slugStr) && !unlockedUwSet.has('poison_swamp')) return false;
        if (/black_hole/.test(slugStr) && !unlockedUwSet.has('black_hole')) return false;
        if (/spotlight/.test(slugStr) && !unlockedUwSet.has('spotlight')) return false;
        return true;
    };

    const findExactLab = (slugRe, nameRe) => labsList.find((l) => l && (slugRe.test(String(l.slug || '').trim()) || nameRe.test(String(l.displayName || '').trim()))) || null;
    const labSpeedLv = Number(findExactLab(/^labs?_speed$/i, /^labs? speed$/i)?.level) || 0;
    const labDiscLv = Number(findExactLab(/^labs?_coin_discount$/i, /^labs? coin discount$/i)?.level) || 0;

    let relicLabSpeedPct = 0;
    const relicsArr = Array.isArray(sdk.relics?.relics) ? sdk.relics.relics : [];
    for (const rel of relicsArr) {
        if (rel && rel.unlocked && /lab\s*speed/i.test(String(rel.description || ''))) {
            const m = String(rel.description).match(/([\d.]+)%/);
            if (m) relicLabSpeedPct += parseFloat(m) || 0;
        }
    }

    let vaultLabSpeedPct = 0;
    let vaultLabDiscPct = 0;
    const allVaultNodes = [...(Array.isArray(sdk.vault?.harmonyNodes) ? sdk.vault.harmonyNodes : []), ...(Array.isArray(sdk.vault?.powerNodes) ? sdk.vault.powerNodes : [])];
    for (const node of allVaultNodes) {
        if (!node || !node.unlocked) continue;
        const nName = String(node.name || '');
        if (/lab\s*speed|research\s*speed/i.test(nName)) {
            const m = nName.match(/([\d.]+)%/);
            if (m) vaultLabSpeedPct += parseFloat(m) || 0;
        }
        if (/lab.*discount|research.*discount/i.test(nName)) {
            const m = nName.match(/([\d.]+)%/);
            if (m) vaultLabDiscPct += parseFloat(m) || 0;
        }
    }

    const cellMult = Number(window.__LP_CELL_MULT) || 1;
    const totalSpeedMult = (1 + labSpeedLv * 0.02) * (1 + relicLabSpeedPct / 100) * (1 + vaultLabSpeedPct / 100) * cellMult;
    const coinCostMult = Math.max(0.1, (1 - labDiscLv * 0.003) * (1 - vaultLabDiscPct / 100));

    const UNDISCOUNTED_LAB_RE = /^(extra_black_hole|second_wind_blast|workshop_enhancements|card_presets|buy_multiplier|more_round_stats|target_priority|workshop_respec|reroll_daily_mission|ban_perks|first_perk_choice|auto_pick_perks|auto_pick_ranking|extra_orb_adjuster|inner_mine_stun|missiles_explosion|swamp_stun|black_hole_disable_ranged_enemies|chain_lightning_shock)$/i;

    const parseDurSec = (str) => {
        if (!str) return 0;
        const parts = String(str).split(':').map((x) => Number(x) || 0);
        if (parts.length === 4) return parts[0] * 86400 + parts[1] * 3600 + parts[2] * 60 + parts[3];
        if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
        return 0;
    };

    const fmtRealTime = (rawSec) => {
        const sec = Math.max(1, Math.round(rawSec / Math.max(0.1, totalSpeedMult)));
        const d = Math.floor(sec / 86400);
        const h = Math.floor((sec % 86400) / 3600);
        const m = Math.floor((sec % 3600) / 60);
        if (d > 0) return `${d}d ${h}h`;
        if (h > 0) return `${h}h ${m}m`;
        return `${Math.max(1, m)}m`;
    };
    const PRIORITY_RULES = [
        { re: /^(lab_speed|lab speed|labs speed)$/i, tag: 'CORE', scores: { balanced: 100, econ: 96, health: 96, damage: 96 }, why: 'Permanent speed multiplier for every future research.' },
        { re: /^(game_speed|game speed)$/i, tag: 'CORE', scores: { balanced: 99, econ: 99, health: 95, damage: 95 }, why: 'Directly increases real-time Coins, Cells, and waves per hour.' },
        { re: /^(extra_black_hole|extra black hole)$/i, tag: 'ECON', fleetBoost: 3, scores: { balanced: 98, econ: 100, health: 74, damage: 72 }, why: 'Doubles Black Hole coverage for massive Coin & crowd-control gains.' },
        { re: /^(black_hole_coin_bonus|black hole coin bonus)$/i, tag: 'ECON', deepBoost: 2, scores: { balanced: 95, econ: 99, health: 60, damage: 60 }, why: 'Multiplicative Coin bonus on all enemies killed inside Black Hole.' },
        { re: /^(death_wave_cells_bonus|death wave cells bonus)$/i, tag: 'ECON', deepBoost: 4, scores: { balanced: 96, econ: 98, health: 78, damage: 74 }, why: 'Boosts Elite Cells on deep farm runs to sustain higher Lab Speed-Ups.' },
        { re: /^(death_wave_coin_bonus|death wave coin bonus)$/i, tag: 'ECON', scores: { balanced: 92, econ: 96, health: 65, damage: 60 }, why: 'Multiplies Coins dropped by enemies tagged by Death Wave.' },
        { re: /^(golden_tower_duration|golden tower duration)$/i, tag: 'ECON', scores: { balanced: 94, econ: 97, health: 58, damage: 58 }, why: 'Extends Golden Tower uptime without spending Power Stones.' },
        { re: /^(golden_tower_bonus|golden tower bonus)$/i, tag: 'ECON', scores: { balanced: 91, econ: 95, health: 55, damage: 55 }, why: 'Directly scales your highest Coin & Cash multiplier.' },
        { re: /^(spotlight_coin_bonus|spotlight coin bonus)$/i, tag: 'ECON', scores: { balanced: 89, econ: 94, health: 55, damage: 62 }, why: 'Stacks multiplicatively with Golden Tower & Black Hole inside Spotlight.' },
        { re: /^(coins_kill_bonus|coins \/ kill bonus)$/i, tag: 'ECON', scores: { balanced: 90, econ: 94, health: 55, damage: 55 }, why: 'Foundational base Coin multiplier that scales all other Coin bonuses.' },
        { re: /^(standard_perk_bonus|standard perk bonus)$/i, tag: 'PERKS', deepBoost: 3, scores: { balanced: 95, econ: 93, health: 94, damage: 90 }, why: 'Amplifies every Standard Perk on long farm runs (Coins, Health, Defense %).' },
        { re: /^(improve_trade_off_perks|improve trade-off perks)$/i, tag: 'PERKS', deepBoost: 2, scores: { balanced: 92, econ: 92, health: 89, damage: 86 }, why: 'Strengthens Coin Trade-Off and Enemy Damage Trade-Off perks.' },
        { re: /^(daily_mission_shards|daily mission shards)$/i, tag: 'MODULES', scores: { balanced: 91, econ: 90, health: 84, damage: 85 }, why: 'Increases daily Module Shard income for higher main module multipliers.' },
        { re: /^(reroll_shards|reroll shards)$/i, tag: 'MODULES', scores: { balanced: 90, econ: 89, health: 83, damage: 84 }, why: 'Essential for rolling Ancestral/Mythic substats on Core & Cannon modules.' },
        { re: /^(rare_drop_chance|rare drop chance)$/i, tag: 'MODULES', scores: { balanced: 88, econ: 87, health: 80, damage: 82 }, why: 'Boosts fodder module drops needed to merge modules to Ancestral.' },
        { re: /^(death_wave_health|death wave health)$/i, tag: 'HEALTH', scores: { balanced: 93, econ: 75, health: 99, damage: 60 }, why: 'Massively multiplies Tower Max Health during farming and push runs.' },
        { re: /^(defense_percent|defense %)$/i, tag: 'HEALTH', scores: { balanced: 89, econ: 72, health: 98, damage: 45 }, why: 'Pushes Defense % closer to the 98% cap for huge effective HP gains.' },
        { re: /^(wall_fortification|wall fortification)$/i, tag: 'HEALTH', deepBoost: 3, scores: { balanced: 88, econ: 74, health: 97, damage: 45 }, why: 'Lets Wall Health overheal far past its base cap for deep eHP farm waves.' },
        { re: /^(wall_regen|wall regen)$/i, tag: 'HEALTH', deepBoost: 2, scores: { balanced: 87, econ: 72, health: 96, damage: 45 }, why: 'Allows your Wall to sustain constant Elite & Boss hits.' },
        { re: /^(wall_thorns|wall thorns)$/i, tag: 'HEALTH', scores: { balanced: 86, econ: 72, health: 95, damage: 52 }, why: 'Kills enemies stacked against your Wall quickly so waves keep moving.' },
        { re: /^(health_regen|health regen)$/i, tag: 'HEALTH', scores: { balanced: 84, econ: 70, health: 93, damage: 40 }, why: 'Directly feeds Wall Regen and Wormhole Redirector sustain.' },
        { re: /^health$/i, tag: 'HEALTH', scores: { balanced: 83, econ: 68, health: 92, damage: 40 }, why: 'Scales both Tower Max Health and Wall Health simultaneously.' },
        { re: /^(black_hole_damage|black hole damage)$/i, tag: 'HEALTH', fleetBoost: 3, scores: { balanced: 85, econ: 76, health: 91, damage: 78 }, why: 'Shreds Protectors and high-HP enemies trapped inside Black Hole.' },
        { re: /^(black_hole_disable_ranged_enemies|black hole disable ranged enemies)$/i, tag: 'FLEET', fleetBoost: 6, scores: { balanced: 84, econ: 72, health: 88, damage: 85 }, why: 'Stops ranged enemies & Fleet pressure from sniping your Tower inside BH.' },
        { re: /^(attack_speed|attack speed)$/i, tag: 'DAMAGE', fleetBoost: 4, scores: { balanced: 94, econ: 78, health: 88, damage: 99 }, why: 'Essential knockback crowd-control against Fleets, Bosses, and Chain Lightning procs.' },
        { re: /^(chain_lightning_shock|shock_chance|shock_multiplier|shock chance|shock multiplier)$/i, tag: 'DAMAGE', fleetBoost: 4, scores: { balanced: 88, econ: 65, health: 62, damage: 98 }, why: 'Applies stacking Shock multipliers to burst down Fleet Commanders & Bosses.' },
        { re: /^(lightning_amplifier___scatter|lightning amplifier - scatter)$/i, tag: 'DAMAGE', fleetBoost: 3, scores: { balanced: 82, econ: 60, health: 58, damage: 94 }, why: 'Amplifies Chain Lightning hits to clear Scatter swarms rapidly.' },
        { re: /^(critical_factor|critical factor)$/i, tag: 'DAMAGE', scores: { balanced: 84, econ: 60, health: 45, damage: 96 }, why: 'Directly scales Ultimate Weapon damage as well as bullet crits.' },
        { re: /^damage$/i, tag: 'DAMAGE', scores: { balanced: 83, econ: 60, health: 45, damage: 95 }, why: 'Core base damage multiplier for bullets and Ultimate Weapons.' },
        { re: /^(super_crit_chance|super_crit_mult|super crit chance|super crit mult)$/i, tag: 'DAMAGE', scores: { balanced: 80, econ: 58, health: 42, damage: 93 }, why: 'Boosts average crit multiplier for Tier 14+ Glass Cannon scaling.' },
        { re: /^(chrono_field_duration|chrono field duration)$/i, tag: 'FLEET', fleetBoost: 5, scores: { balanced: 85, econ: 68, health: 84, damage: 95 }, why: 'Critical for 100% Chrono Field uptime to slow T14+ Fleets and Bosses.' },
        { re: /^(chrono_field_reduction__|chrono field reduction %)$/i, tag: 'FLEET', fleetBoost: 5, scores: { balanced: 82, econ: 65, health: 82, damage: 92 }, why: 'Slows fast Fleet enemies and Bosses to give Damage UWs extra kill time.' }
    ];
    const focusKey = window.__LP_FOCUS || 'balanced';
    const queryStr = String(window.__LP_QUERY || '').trim().toLowerCase();

    const candidates = [];
    for (const lab of labsList) {
        if (!lab || !lab.inCatalog || !isLabUnlockedSafe(lab)) continue;
        const { lv: curLv, maxLv, maxed } = getDisplayLevels(lab);
        if (maxed || maxLv <= 0 || curLv >= maxLv) continue;

        const label = String(lab.displayName || lab.slug || '');
        const slugStr = String(lab.slug || '');
        const rule = PRIORITY_RULES.find((pr) => pr.re.test(slugStr) || pr.re.test(label));
        if (!rule) continue;

        const progressPct = (curLv / maxLv) * 100;
        const baseScore = Number(rule.scores[focusKey] ?? rule.scores.balanced) || 50;
        const urgencyBonus = curLv === 0 ? 4 : (progressPct < 35 ? 2 : 0);
        const contextBonus = (facesFleets ? (Number(rule.fleetBoost) || 0) : 0) + (deepFarming ? (Number(rule.deepBoost) || 0) : 0);
        const finalScore = baseScore + urgencyBonus + contextBonus;

        const prioLabel = finalScore >= 96 ? 'High Priority' : (finalScore >= 89 ? 'Medium Priority' : 'Low Priority');
        const prioLevel = finalScore >= 96 ? 'high' : (finalScore >= 89 ? 'medium' : 'low');
        const applyDisc = !UNDISCOUNTED_LAB_RE.test(slugStr) && maxLv > 1;
        const adjCost = Math.round((Number(lab.nextCost) || 0) * (applyDisc ? coinCostMult : 1));
        const rawSec = parseDurSec(lab.nextDuration);
        const realTimeStr = rawSec > 0 ? fmtRealTime(rawSec) : '—';
        const costStr = adjCost > 0 && typeof fmtVal === 'function' ? fmtVal(adjCost) : (adjCost > 0 ? adjCost.toLocaleString() : '—');
        const isResearching = activeResearchSet.has(Number(lab.index));

        candidates.push({ slug: slugStr, name: label, tag: rule.tag, why: rule.why, curLv, maxLv, progressPct, score: finalScore, prioLabel, prioLevel, costStr, realTimeStr, isResearching });
    }

    candidates.sort((a, b) => b.score - a.score || a.progressPct - b.progressPct);

    const top5Slots = candidates.slice(0, 5);
    const filteredList = candidates.filter((c) => !queryStr || `${c.name} ${c.tag} ${c.prioLabel} ${c.why}`.toLowerCase().includes(queryStr));

    const top5Html = top5Slots.map((item, idx) => `<div style="background:linear-gradient(165deg,rgba(14,30,52,0.95),rgba(7,11,22,0.98));border:1.5px solid ${item.isResearching ? '#38bdf8' : 'rgba(56,189,248,0.35)'};border-top:3px solid #38bdf8;border-radius:12px;padding:11px 13px;display:flex;flex-direction:column;justify-content:space-between;gap:7px;text-align:left;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
            <span style="color:#94a3b8;font-family:Consolas,monospace;font-size:0.66rem;font-weight:900;">SLOT ${idx + 1}${item.isResearching ? ' &bull; <strong style="color:#38bdf8;">ACTIVE</strong>' : ''}</span>
            <span style="background:#080d1a;border:1px solid rgba(56,189,248,0.35);color:#38bdf8;font-family:Consolas,monospace;font-size:0.62rem;font-weight:900;padding:1px 7px;border-radius:999px;">${item.tag}</span>
        </div>
        <div style="color:#ffffff;font-size:0.88rem;font-weight:900;line-height:1.2;">${item.name}</div>
        <div style="display:flex;justify-content:space-between;align-items:center;font-family:Consolas,monospace;font-size:0.74rem;font-weight:800;color:#94a3b8;padding-top:4px;border-top:1px solid rgba(148,163,184,0.14);">
            <span>Lv. <strong style="color:#ffffff;">${item.curLv}</strong>/${item.maxLv}</span>
            <span style="color:#38bdf8;font-weight:900;">${item.realTimeStr}</span>
        </div>
    </div>`).join('');
    const rowsHtml = filteredList.length === 0
        ? `<div style="color:#64748b;font-size:0.85rem;font-weight:800;padding:18px;text-align:center;">No matching unlocked non-maxed priority labs found.</div>`
        : filteredList.map((item, idx) => {
            const isHigh = item.prioLevel === 'high';
            const isMed = item.prioLevel === 'medium';
            const badgeBorder = isHigh ? '#38bdf8' : (isMed ? 'rgba(148,163,184,0.45)' : 'rgba(100,116,139,0.3)');
            const badgeColor = isHigh ? '#38bdf8' : (isMed ? '#cbd5e1' : '#64748b');
            const badgeBg = isHigh ? 'rgba(56,189,248,0.14)' : '#080d1a';
            return `<div style="background:linear-gradient(90deg,#0f172a 0%,#0b1222 100%);border:1px solid ${item.isResearching ? '#38bdf8' : 'rgba(56,189,248,0.26)'};border-left:3.5px solid ${isHigh ? '#38bdf8' : 'rgba(56,189,248,0.35)'};border-radius:11px;padding:10px 14px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;text-align:left;">
                <div style="display:flex;align-items:center;gap:11px;min-width:240px;flex:1;">
                    <span style="color:#64748b;font-family:Consolas,monospace;font-size:0.78rem;font-weight:900;min-width:26px;">#${idx + 1}</span>
                    <span style="background:${badgeBg};border:1px solid ${badgeBorder};color:${badgeColor};font-family:Consolas,monospace;font-size:0.66rem;font-weight:900;padding:3px 9px;border-radius:7px;min-width:118px;text-align:center;">${item.prioLabel}</span>
                    <span style="background:#080d1a;border:1px solid rgba(148,163,184,0.24);color:#94a3b8;font-family:Consolas,monospace;font-size:0.64rem;font-weight:900;padding:3px 8px;border-radius:7px;min-width:68px;text-align:center;">${item.tag}</span>
                    <div style="min-width:0;">
                        <div style="color:#ffffff;font-size:0.9rem;font-weight:900;">${item.name}${item.isResearching ? ' <span style="background:rgba(56,189,248,0.16);border:1px solid #38bdf8;color:#38bdf8;font-family:Consolas,monospace;font-size:0.62rem;padding:1px 7px;border-radius:999px;margin-left:6px;">RESEARCHING</span>' : ''}</div>
                        <div style="color:#94a3b8;font-size:0.74rem;font-weight:700;margin-top:1px;">${item.why}</div>
                    </div>
                </div>
                <div style="display:flex;align-items:center;gap:12px;font-family:Consolas,monospace;font-size:0.78rem;font-weight:900;flex-shrink:0;">
                    <div style="text-align:right;">
                        <div style="color:#cbd5e1;">Lv. <span style="color:#38bdf8;">${item.curLv}</span> / ${item.maxLv}</div>
                        <div style="width:84px;height:5px;background:#070b16;border-radius:999px;overflow:hidden;margin-top:3px;"><div style="width:${item.progressPct.toFixed(1)}%;height:100%;background:#38bdf8;"></div></div>
                    </div>
                    <div style="background:#080d1a;border:1px solid rgba(56,189,248,0.24);border-radius:8px;padding:5px 10px;text-align:right;min-width:92px;">
                        <div style="color:#94a3b8;font-size:0.62rem;">NEXT COST</div>
                        <div style="color:#ffffff;">${item.costStr}</div>
                    </div>
                    <div style="background:#080d1a;border:1px solid rgba(56,189,248,0.24);border-radius:8px;padding:5px 10px;text-align:right;min-width:86px;">
                        <div style="color:#94a3b8;font-size:0.62rem;">REAL TIME</div>
                        <div style="color:#38bdf8;">${item.realTimeStr}</div>
                    </div>
                </div>
            </div>`;
        }).join('');

    const focusButtonsHtml = [
        { id: 'balanced', label: 'Balanced' },
        { id: 'econ', label: 'Econ' },
        { id: 'health', label: 'Health' },
        { id: 'damage', label: 'Damage' }
    ].map(({ id, label }) => {
        const active = focusKey === id;
        return `<button type="button" onclick="window.setLabPrioFocus('${id}')" style="background:${active ? 'rgba(56,189,248,0.22)' : '#0f172a'};border:1.5px solid ${active ? '#38bdf8' : 'rgba(148,163,184,0.25)'};color:${active ? '#ffffff' : '#94a3b8'};border-radius:9px;padding:7px 14px;font-size:0.78rem;font-weight:900;cursor:pointer;">${label}</button>`;
    }).join('');

    const renderBoostBtn = (m) => {
        const active = cellMult === m;
        return `<button type="button" onclick="window.setLabPrioCellMult(${m})" style="background:${active ? 'rgba(56,189,248,0.22)' : '#0f172a'};border:1.5px solid ${active ? '#38bdf8' : 'rgba(148,163,184,0.25)'};color:${active ? '#ffffff' : '#94a3b8'};border-radius:6px;padding:4px 0;width:42px;text-align:center;font-family:Consolas,monospace;font-size:0.74rem;font-weight:900;cursor:pointer;">${m}x</button>`;
    };

    const offActive = cellMult === 1;
    const offBtnHtml = `<button type="button" onclick="window.setLabPrioCellMult(1)" title="No Cell Boost (1x)" style="background:${offActive ? 'rgba(56,189,248,0.22)' : '#0f172a'};border:1.5px solid ${offActive ? '#38bdf8' : 'rgba(148,163,184,0.25)'};color:${offActive ? '#ffffff' : '#94a3b8'};border-radius:6px;width:28px;align-self:stretch;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:Consolas,monospace;font-size:0.68rem;font-weight:900;line-height:1.1;cursor:pointer;"><span>O</span><span>F</span><span>F</span></button>`;
    const boostRow1Html = [1.5, 2, 3, 4].map(renderBoostBtn).join('');
    const boostRow2Html = [5, 6, 7, 8].map(renderBoostBtn).join('');
    const totalDiscPctStr = ((1 - coinCostMult) * 100).toFixed(1);

    return `<div style="background:linear-gradient(180deg,rgba(15,23,42,0.92),rgba(11,18,34,0.94));border:1px solid rgba(56,189,248,0.35);border-top:3px solid #38bdf8;border-radius:18px;padding:clamp(18px,2.4vw,26px);box-shadow:0 22px 55px rgba(0,0,0,0.65);display:flex;flex-direction:column;gap:12px;">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;padding-bottom:12px;border-bottom:1px solid rgba(148,163,184,0.14);flex-shrink:0;text-align:left;">
            <div style="display:flex;align-items:center;gap:12px;">${svgs?.SVG_TOWER || ''}<div><div style="color:#38bdf8;font-size:0.7rem;font-weight:800;letter-spacing:1.3px;text-transform:uppercase;">Path to Max &bull;</div><h2 style="color:#ffffff;font-size:1.5rem;font-weight:900;margin:0;">Lab Priority</h2></div></div>
            <div style="display:flex;flex-wrap:wrap;align-items:center;gap:7px;font-family:Consolas,monospace;font-size:0.73rem;font-weight:900;">
                <span style="background:#0f172a;border:1px solid rgba(56,189,248,0.32);color:#cbd5e1;padding:5px 10px;border-radius:8px;">Farm: <strong style="color:#38bdf8;">T${farmTier}</strong> (~W${avgFarmWave.toLocaleString()})</span>
                <span style="background:#0f172a;border:1px solid rgba(56,189,248,0.32);color:#cbd5e1;padding:5px 10px;border-radius:8px;">Push: <strong style="color:#38bdf8;">T${highestPushTier} &rarr; T${nextPushTier}</strong></span>
                <span style="background:#0f172a;border:1px solid rgba(56,189,248,0.32);color:#cbd5e1;padding:5px 10px;border-radius:8px;">Fleets (T14+): <strong style="color:${facesFleets ? '#38bdf8' : '#64748b'};">${facesFleets ? 'ACTIVE' : 'NOT YET'}</strong></span>
                <span style="background:#0f172a;border:1px solid rgba(56,189,248,0.32);color:#cbd5e1;padding:5px 10px;border-radius:8px;">Speed: <strong style="color:#38bdf8;">${totalSpeedMult.toFixed(2)}x</strong></span>
                <span style="background:#0f172a;border:1px solid rgba(56,189,248,0.32);color:#cbd5e1;padding:5px 10px;border-radius:8px;">Disc: <strong style="color:#38bdf8;">-${totalDiscPctStr}%</strong></span>
            </div>
        </div>
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;flex-shrink:0;">
            <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;"><span style="color:#94a3b8;font-size:0.74rem;font-weight:900;margin-right:2px;">FOCUS:</span>${focusButtonsHtml}</div>
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                <div style="background:#080d1a;border:1px solid rgba(56,189,248,0.28);border-radius:10px;padding:6px 10px;display:flex;align-items:center;gap:10px;">
                    <span style="color:#94a3b8;font-size:0.74rem;font-weight:900;line-height:1.2;text-align:right;">Lab Speed<br>Multiplier:</span>
                    <div style="display:flex;align-items:stretch;gap:5px;">
                        ${offBtnHtml}
                        <div style="display:flex;flex-direction:column;gap:4px;">
                            <div style="display:flex;gap:4px;">${boostRow1Html}</div>
                            <div style="display:flex;gap:4px;">${boostRow2Html}</div>
                        </div>
                    </div>
                </div>
                <input type="text" value="${window.__LP_QUERY || ''}" oninput="window.setLabPrioQuery(this.value)" placeholder="Filter labs..." style="background:#080d1a;border:1.5px solid rgba(56,189,248,0.3);border-radius:8px;padding:7px 11px;color:#ffffff;font-size:0.76rem;font-weight:700;min-width:165px;outline:none;">
            </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:9px;flex-shrink:0;">${top5Html}</div>
        <div style="flex:1;min-height:0;overflow-y:auto;padding-right:6px;display:flex;flex-direction:column;gap:7px;">${rowsHtml}</div>
    </div>`;
};
