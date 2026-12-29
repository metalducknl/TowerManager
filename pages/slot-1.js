function renderOverviewStatisticsPage({ fullData, raw, svgs }) {
    const sdk = fullData?.sdk || {};
    const r = fullData?.fullRawPlayerData || raw || {};
    const p = sdk.playerInfo || {};
    const lt = sdk.lifetime?.values || {};
    const shards = sdk.modules?.shards || {};

    if (!window.__S1_TAB) window.__S1_TAB = 'currencies';
    if (window.__S1_SELECTED_TIER === undefined) window.__S1_SELECTED_TIER = null;

    window.setSlot1SubTab = (tabKey) => {
        window.__S1_TAB = tabKey;
        window.__S1_SELECTED_TIER = null;
        if (typeof renderActivePage === 'function') renderActivePage(1);
    };
    window.openSlot1TierDetail = (tierNum) => {
        window.__S1_SELECTED_TIER = Number(tierNum) || null;
        if (typeof renderActivePage === 'function') renderActivePage(1);
    };
    window.closeSlot1TierDetail = () => {
        window.__S1_SELECTED_TIER = null;
        if (typeof renderActivePage === 'function') renderActivePage(1);
    };
    const activeTab = window.__S1_TAB;

    const pickFirst = (...vals) => {
        for (const v of vals) {
            if (v !== null && v !== undefined && v !== '') return fmtVal(v);
        }
        return 'N/A';
    };
    const calcAccountAge = (startStr, endStr) => {
        if (!startStr) return 'N/A';
        const d1 = new Date(startStr);
        const d2 = endStr ? new Date(endStr) : new Date();
        if (Number.isNaN(d1.getTime()) || Number.isNaN(d2.getTime())) return String(startStr);
        let years = d2.getUTCFullYear() - d1.getUTCFullYear();
        let months = d2.getUTCMonth() - d1.getUTCMonth();
        let days = d2.getUTCDate() - d1.getUTCDate();
        if (days < 0) {
            months -= 1;
            days += new Date(Date.UTC(d2.getUTCFullYear(), d2.getUTCMonth(), 0)).getUTCDate();
        }
        if (months < 0) { years -= 1; months += 12; }
        const dd = String(d1.getUTCDate()).padStart(2, '0');
        const mm = String(d1.getUTCMonth() + 1).padStart(2, '0');
        return `${dd}-${mm}-${d1.getUTCFullYear()} <span style="color:#94a3b8;font-weight:700;">(${Math.max(0, years)}y ${Math.max(0, months)}m ${Math.max(0, days)}d)</span>`;
    };

    const calcCellsPerHour = () => {
        const runs = Array.isArray(sdk.runs) ? sdk.runs : [];
        let totalCells = 0, totalHours = 0;
        for (const run of runs) {
            const c = Number(run?.cellsEarned) || 0, rt = Number(run?.realTime) || 0;
            if (c > 0 && rt > 0) { totalCells += c; totalHours += rt / 3600; }
        }
        return totalHours > 0 ? fmtVal(totalCells / totalHours) : 'N/A';
    };

    const defenderName = p.userName || r.UserName || r.userName || r.PlayerName || 'Defender';
    const playerId = p.playerId || p.id || r.PlayerID || r.playerId || r.UserID || r.userId || r.ID || 'N/A';
    const guildText = p.guildName || r.GuildName || r.guildName || (sdk.guardians?.inGuild ? 'In Guild' : 'No Guild');
        const makeCurrencyIcon = (fileName, altText) => typeof assetImg === 'function'
        ? assetImg('currencies/' + fileName, 44)
        : `<img src="assets/currencies/${fileName}" alt="${altText}" style="width:44px;height:44px;object-fit:contain;display:block;">`;

    const mainCurrencies = [
        { name: 'Coins', lte: pickFirst(lt.coinsEarned, r.TotalCoinsEarned), cur: pickFirst(r.Coins, r.coins), icon: makeCurrencyIcon('coin_icon.png', 'Coins') },
        { name: 'Gems', lte: pickFirst(r.TotalGemsEarned), cur: pickFirst(r.Gems, r.gems), icon: makeCurrencyIcon('gem_icon.png', 'Gems') },
        { name: 'Stones', lte: pickFirst(lt.stonesEarned, r.TotalStonesEarned), cur: pickFirst(r.Stones, r.stones, r.PowerStones), icon: makeCurrencyIcon('stone_icon.png', 'Stones') },
        { name: 'Elite Cells', lte: pickFirst(lt.cellsEarned, r.TotalCellsEarned_v2), cur: pickFirst(r.Cells, r.cells, r.EliteCells), icon: makeCurrencyIcon('elite_cell_icon.png', 'Elite Cells') },
        { name: 'Medals', lte: pickFirst(r.TotalMedalsEarned), cur: pickFirst(r.Medals, r.medals, r.EventMedals), icon: makeCurrencyIcon('medal_icon.png', 'Medals') },
        { name: 'Keys', lte: pickFirst(sdk.vault?.totalKeysEarned, r.TotalKeysEarned, lt.keysEarned), cur: pickFirst(sdk.vault?.keys, r.Keys, r.keys), icon: makeCurrencyIcon('key_icon.png', 'Keys') },
        { name: 'Tokens', lte: pickFirst(r.TotalTokensEarned), cur: pickFirst(r.Tokens, r.tokens, r.GuildTokens), icon: makeCurrencyIcon('token_icon.png', 'Tokens') },
        { name: 'Bits', lte: pickFirst(r.TotalBitsEarned), cur: pickFirst(r.Bits, r.bits, r.GuardianBits), icon: makeCurrencyIcon('bit_icon.png', 'Bits') }
    ];

    const shardCurrencies = [
        { name: 'Cannon Shards', lte: pickFirst(r.ModuleCannonShardsLifetime_v2), cur: pickFirst(shards.cannon, r.ModuleCannonShards_v2, r.CannonShards), icon: makeCurrencyIcon('cannon_shard_icon.png', 'Cannon Shards') },
        { name: 'Armor Shards', lte: pickFirst(r.ModuleArmorShardsLifetime_v2), cur: pickFirst(shards.armor, r.ModuleArmorShards_v2, r.ArmorShards), icon: makeCurrencyIcon('armor_shard_icon.png', 'Armor Shards') },
        { name: 'Generator Shards', lte: pickFirst(r.ModuleGeneratorShardsLifetime_v2), cur: pickFirst(shards.generator, r.ModuleGeneratorShards_v2, r.GeneratorShards), icon: makeCurrencyIcon('generator_shard_icon.png', 'Generator Shards') },
        { name: 'Core Shards', lte: pickFirst(r.ModuleCoreShardsLifetime_v2), cur: pickFirst(shards.core, r.ModuleCoreShards_v2, r.CoreShards), icon: makeCurrencyIcon('core_shard_icon.png', 'Core Shards') },
        { name: 'Reroll Shards', lte: pickFirst(r.ModuleRerollCurrencyLifetime_v2), cur: pickFirst(shards.rerollCurrency, r.ModuleRerollCurrency_v2, r.RerollShards), icon: makeCurrencyIcon('reroll_shard_icon.png', 'Reroll Shards') }
    ];

    const statsList = [
        { k: 'Account Age', v: calcAccountAge(lt.gameStarted, lt.date) },
        { k: 'Recent Coins Per Hour', v: pickFirst(lt.recentCoinsPerHour, sdk.coinsPerHour) },
        { k: 'Cash Earned', v: pickFirst(lt.cashEarned, r.TotalCashEarned) },
        { k: 'Cells Earned Per Hour', v: calcCellsPerHour() },
        { k: 'Damage Dealt', v: pickFirst(lt.damageDealt, r.TotalDamageDealt) },
        { k: 'Enemies Destroyed', v: pickFirst(lt.enemiesDestroyed, r.TotalEnemiesDestroyed) },
        { k: 'Waves Completed', v: pickFirst(lt.wavesCompleted, r.TotalWavesCompleted) },
        { k: 'Upgrades Bought', v: pickFirst(lt.upgradesBought, r.TotalUpgradesBought) },
        { k: 'Workshop Upgrades', v: pickFirst(lt.workshopUpgrades, sdk.workshop?.meta?.totalUpgradesBought) },
        { k: 'Workshop Coins Spent', v: pickFirst(lt.workshopCoinsSpent, sdk.workshop?.meta?.totalCoinsSpentWorkshop) },
        { k: 'Research Completed', v: pickFirst(lt.researchCompleted, sdk.labs?.researchesComplete) },
        { k: 'Lab Coins Spent', v: pickFirst(lt.labCoinsSpent, sdk.labs?.totalCoinsSpentOnResearch) },
        { k: 'Free Upgrades', v: pickFirst(lt.freeUpgrades) },
        { k: 'Interest Earned', v: pickFirst(lt.interestEarned, r.TotalInterestEarned) },
        { k: 'Orb Kills', v: pickFirst(lt.orbKills, r.TotalOrbKills) },
        { k: 'Death Ray Kills', v: pickFirst(lt.deathRayKills, r.TotalDeathRayKills) },
        { k: 'Thorn Damage', v: pickFirst(lt.thornDamage, r.TotalThornDamage) },
        { k: 'Waves Skipped', v: pickFirst(lt.wavesSkipped, r.TotalWavesSkipped) }
    ];
    const highestWavesArr = Array.isArray(r.HighestWaveThisTier) ? r.HighestWaveThisTier : [];
    const highestCoinsArr = Array.isArray(r.HighestCoinsEarnedThisTier) ? r.HighestCoinsEarnedThisTier : [];
    const highestCellsArr = Array.isArray(r.HighestCellsEarnedThisTier) ? r.HighestCellsEarnedThisTier : [];
    const currentTierNum = Number(r.CurrentTier ?? 0);
    const runsList = Array.isArray(sdk.runs) ? sdk.runs : [];

    const tierStatsMap = new Map();
    for (const run of runsList) {
        const t = Number(run?.tier ?? run?.tierNumber ?? 0);
        const rt = Number(run?.realTime) || 0;
        const c = Number(run?.coinsEarned) || 0;
        const cells = Number(run?.cellsEarned) || 0;
        if (t >= 1 && t <= 24 && rt > 0) {
            const cur = tierStatsMap.get(t) || { coins: 0, cells: 0, hours: 0 };
            const hrs = rt / 3600;
            cur.coins += c;
            cur.cells += cells;
            cur.hours += hrs;
            tierStatsMap.set(t, cur);
        }
    }

    const tiersGridHtml = Array.from({ length: 24 }, (_, idx) => {
        const tierNum = idx + 1;
        const bestWave = Math.max(0, Number(highestWavesArr[tierNum]) || 0);
        const bestCoinsTier = Number(highestCoinsArr[tierNum]) || 0;
        const bestCellsTier = Number(highestCellsArr[tierNum]) || 0;
        const runAgg = tierStatsMap.get(tierNum);

        let coinPerHour = 0;
        if (runAgg && runAgg.hours > 0 && runAgg.coins > 0) coinPerHour = runAgg.coins / runAgg.hours;
        else if (bestCoinsTier > 0 && bestWave > 0) coinPerHour = bestCoinsTier / Math.max(0.25, (bestWave * 7.5) / 3600);

        let cellsPerHour = 0;
        if (runAgg && runAgg.hours > 0 && runAgg.cells > 0) cellsPerHour = runAgg.cells / runAgg.hours;
        else if (bestCellsTier > 0 && bestWave > 0) cellsPerHour = bestCellsTier / Math.max(0.25, (bestWave * 7.5) / 3600);

        const isUnlocked = bestWave > 0 || tierNum <= currentTierNum;
        const coinPerHourStr = coinPerHour > 0 ? fmtVal(coinPerHour) : '—';
        const cellsPerHourStr = cellsPerHour > 0 ? fmtVal(cellsPerHour) : '—';

        return `<button type="button" onclick="window.openSlot1TierDetail(${tierNum})" style="background:linear-gradient(165deg,rgba(14,30,52,0.95),rgba(7,11,22,0.98));border:1px solid ${isUnlocked ? 'rgba(56,189,248,0.4)' : 'rgba(100,116,139,0.25)'};border-top:2.5px solid ${isUnlocked ? '#38bdf8' : '#475569'};box-shadow:0 0 14px rgba(56,189,248,0.1);border-radius:11px;padding:11px 14px;display:flex;justify-content:space-between;align-items:center;gap:12px;opacity:${isUnlocked ? '1' : '0.48'};cursor:pointer;text-align:left;"><div style="display:flex;flex-direction:column;align-items:flex-start;gap:4px;"><span style="color:#ffffff;font-size:0.9rem;font-weight:900;">Tier ${tierNum}</span><div style="color:#94a3b8;font-size:0.75rem;font-weight:800;font-family:Consolas,monospace;">Wave <span style="color:#cbd5e1;font-weight:900;">${bestWave > 0 ? bestWave.toLocaleString() : '0'}</span></div></div><div style="display:flex;flex-direction:column;align-items:flex-end;gap:4px;font-family:Consolas,monospace;font-size:0.74rem;font-weight:800;text-align:right;"><div style="color:#94a3b8;">Coin/H <span style="color:#38bdf8;font-weight:900;">${coinPerHourStr}</span></div><div style="color:#94a3b8;">Cells/H <span style="color:#4ade80;font-weight:900;">${cellsPerHourStr}</span></div></div></button>`;
    }).join('');
    const selTier = Number(window.__S1_SELECTED_TIER);
    let tierDetailModalHtml = '';
    if (selTier >= 1 && selTier <= 24) {
        const DISS_META = {
            attack:  { name: 'Attack',           cap: 5, echoCap: 0.02 },
            defense: { name: 'Defense',          cap: 5, echoCap: 0.02 },
            utility: { name: 'Utility',          cap: 3, echoCap: 0.01 },
            uw:      { name: 'Ultimate Weapons', cap: 5, echoCap: 0.02 }
        };
        const rawWaveMap = {
            attack:  Math.max(0, Number((Array.isArray(r.DissonanceDamageBoost) ? r.DissonanceDamageBoost[selTier] : 0)) || 0),
            defense: Math.max(0, Number((Array.isArray(r.DissonanceHealthBoost) ? r.DissonanceHealthBoost[selTier] : 0)) || 0),
            utility: Math.max(0, Number((Array.isArray(r.DissonanceCoinBoost) ? r.DissonanceCoinBoost[selTier] : 0)) || 0),
            uw:      Math.max(0, Number((Array.isArray(r.DissonanceUltDamageBoost) ? r.DissonanceUltDamageBoost[selTier] : 0)) || 0)
        };
        const sdkTierRows = Array.isArray(sdk.dissonanceByTier?.[selTier]) ? sdk.dissonanceByTier[selTier] : [];
        const cols = ['attack', 'defense', 'utility', 'uw'].map((k) => {
            const meta = DISS_META[k];
            const fromSdk = sdkTierRows.find((x) => x && x.typeKey === k);
            const wave = fromSdk ? Number(fromSdk.wave) || 0 : rawWaveMap[k];
            const echoLvl = fromSdk ? Number(fromSdk.echoLvl) || 0 : 0;
            const waveFrac = Math.min(5000, Math.max(0, wave)) / 5000;
            const mult = Math.min(meta.cap, Math.max(1, 1 + waveFrac * (meta.cap - 1)));
            const echoMult = Math.max(0, waveFrac * meta.echoCap * (echoLvl + 1));
            return { k, meta, wave, mult, echoMult, echoLvl };
        });

        const colHeadersHtml = cols.map(({ meta }) => `
            <div style="height:68px;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:7px;text-align:center;">
                <div data-diss-icon="${meta.name}" style="width:32px;height:32px;flex-shrink:0;border-radius:999px;border:1px dashed rgba(56,189,248,0.35);background:rgba(15,23,42,0.75);display:flex;align-items:center;justify-content:center;"></div>
                <span style="color:#ffffff;font-size:0.76rem;font-weight:900;line-height:1.15;">${meta.name}</span>
            </div>
        `).join('');

        const waveCellsHtml = cols.map(({ wave }) => `
            <div style="text-align:center;color:#38bdf8;font-family:Consolas,monospace;font-size:0.95rem;font-weight:900;">${wave > 0 ? wave : 0}</div>
        `).join('');

        const multCellsHtml = cols.map(({ mult }) => `
            <div style="text-align:center;color:#38bdf8;font-family:Consolas,monospace;font-size:0.95rem;font-weight:900;">x${mult.toFixed(2)}</div>
        `).join('');

        const echoCellsHtml = cols.map(({ echoMult }) => `
            <div style="text-align:center;color:#38bdf8;font-family:Consolas,monospace;font-size:0.95rem;font-weight:900;">x${echoMult.toFixed(2)}</div>
        `).join('');

        const MILESTONE_WAVES =;
        const tierBestWave = Math.max(0, Number(highestWavesArr[selTier]) || 0);
        const cappedMilestoneWave = Math.min(4500, tierBestWave);
        const fillPct = Math.min(100, Math.max(0, (cappedMilestoneWave / 4500) * 100));
        const unlockedMilestonesCount = MILESTONE_WAVES.filter((w) => tierBestWave >= w).length;

        const milestonePillsHtml = MILESTONE_WAVES.map((w) => {
            const reached = tierBestWave >= w;
            return `<span style="background:${reached ? 'rgba(168,85,247,0.22)' : '#090f1d'};border:1px solid ${reached ? '#a855f7' : 'rgba(100,116,139,0.25)'};color:${reached ? '#e9d5ff' : '#64748b'};box-shadow:${reached ? '0 0 8px rgba(168,85,247,0.35)' : 'none'};font-family:Consolas,monospace;font-size:0.68rem;font-weight:900;padding:3px 7px;border-radius:6px;">${w}</span>`;
        }).join('');

        tierDetailModalHtml = `<div onclick="if(event.target===this)window.closeSlot1TierDetail()" style="position:fixed;inset:0;z-index:9999;background:rgba(4,5,10,0.86);display:flex;align-items:center;justify-content:center;padding:16px;">
            <div style="width:100%;max-width:700px;max-height:88vh;overflow-y:auto;background:linear-gradient(180deg,#0f172a,#080d1a);border:1.5px solid #38bdf8;border-top:3px solid #38bdf8;border-radius:16px;padding:20px 22px;box-shadow:0 24px 60px rgba(0,0,0,0.85);display:flex;flex-direction:column;gap:16px;">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;border-bottom:1px solid rgba(148,163,184,0.16);padding-bottom:10px;">
                    <div style="text-align:left;">
                        <div style="color:#38bdf8;font-size:0.68rem;font-weight:900;letter-spacing:1.2px;text-transform:uppercase;">Tier Overview</div>
                        <h3 style="margin:0;color:#ffffff;font-size:1.25rem;font-weight:900;">Tier ${selTier} &bull; Dissonance &amp; Milestones</h3>
                    </div>
                    <button type="button" onclick="window.closeSlot1TierDetail()" style="background:#1e293b;color:#e2e8f0;border:1px solid rgba(148,163,184,0.35);border-radius:8px;padding:6px 14px;font-size:0.78rem;font-weight:900;cursor:pointer;">Close</button>
                </div>
                <div style="background:linear-gradient(165deg,rgba(14,30,52,0.95),rgba(7,11,22,0.98));border:1.5px solid rgba(56,189,248,0.42);border-radius:14px;padding:16px 18px;display:grid;grid-template-columns:86px 96px repeat(4,minmax(0,1fr));align-items:center;row-gap:12px;column-gap:10px;">
                    <div style="grid-row:1 / span 4;display:flex;flex-direction:column;align-items:center;justify-content:center;border-right:1px solid rgba(148,163,184,0.16);padding-right:10px;height:100%;">
                        <span style="color:#ffffff;font-size:1.05rem;font-weight:900;">Tier</span>
                        <span style="color:#38bdf8;font-size:1.65rem;font-weight:900;line-height:1.1;">${selTier}</span>
                    </div>
                    <div></div>
                    ${colHeadersHtml}
                    <div style="color:#94a3b8;font-size:0.84rem;font-weight:800;text-align:left;">Wave</div>
                    ${waveCellsHtml}
                    <div style="color:#94a3b8;font-size:0.84rem;font-weight:800;text-align:left;">Multiplier</div>
                    ${multCellsHtml}
                    <div style="color:#94a3b8;font-size:0.84rem;font-weight:800;text-align:left;">Echo</div>
                    ${echoCellsHtml}
                </div>
                <div style="background:linear-gradient(165deg,rgba(14,30,52,0.95),rgba(7,11,22,0.98));border:1.5px solid rgba(168,85,247,0.42);border-radius:14px;padding:15px 18px;display:flex;flex-direction:column;gap:11px;text-align:left;">
                    <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">
                        <span style="color:#ffffff;font-size:0.92rem;font-weight:900;">Milestones <span style="color:#94a3b8;font-size:0.76rem;font-weight:700;">(0 &rarr; 4500)</span></span>
                        <div style="display:flex;align-items:center;gap:8px;font-family:Consolas,monospace;font-size:0.75rem;font-weight:900;">
                            <span style="color:#cbd5e1;">Wave <strong style="color:#c084fc;">${cappedMilestoneWave.toLocaleString()}</strong> / 4,500</span>
                            <span style="background:rgba(168,85,247,0.18);border:1px solid rgba(168,85,247,0.5);color:#e9d5ff;padding:2px 8px;border-radius:999px;">${unlockedMilestonesCount}/${MILESTONE_WAVES.length}</span>
                        </div>
                    </div>
                    <div style="width:100%;height:14px;background:#070b16;border:1px solid rgba(168,85,247,0.35);border-radius:999px;overflow:hidden;position:relative;">
                        <div style="width:${fillPct.toFixed(2)}%;height:100%;background:linear-gradient(90deg,#7e22ce 0%,#a855f7 65%,#d8b4fe 100%);box-shadow:0 0 14px rgba(168,85,247,0.85);border-radius:999px;transition:width 0.35s ease;"></div>
                    </div>
                    <div style="display:flex;justify-content:space-between;align-items:center;font-family:Consolas,monospace;font-size:0.7rem;font-weight:800;color:#64748b;margin-top:-4px;">
                        <span>0</span>
                        <span>1,000</span>
                        <span>2,000</span>
                        <span>3,000</span>
                        <span>4,500</span>
                    </div>
                    <div style="display:flex;flex-wrap:wrap;gap:5px;padding-top:2px;">
                        ${milestonePillsHtml}
                    </div>
                </div>
            </div>
        </div>`;
    }

    const renderCard = (c) => `<div style="background:linear-gradient(165deg,rgba(14,30,52,0.95),rgba(7,11,22,0.98));border:1px solid rgba(56,189,248,0.42);border-top:2.5px solid #38bdf8;box-shadow:0 0 16px rgba(56,189,248,0.14),inset 0 1px 0 rgba(125,211,252,0.16);border-radius:11px;padding:12px 8px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:5px;"><div style="height:48px;display:flex;align-items:center;justify-content:center;">${c.icon}</div><div style="color:#f8fafc;font-size:0.74rem;font-weight:800;line-height:1.15;">${c.name}</div><div style="color:#94a3b8;font-size:0.7rem;font-weight:700;font-family:Consolas,monospace;">Lifetime Earned: <span style="color:#38bdf8;font-weight:900;">${c.lte}</span></div><div style="color:#94a3b8;font-size:0.7rem;font-weight:700;font-family:Consolas,monospace;">Currently: <span style="color:#cbd5e1;font-weight:800;">${c.cur}</span></div></div>`;

    const subTabs = [{ key: 'currencies', label: 'View Currencies' }, { key: 'stats', label: 'Statistics' }, { key: 'tiers', label: 'Tiers (1–24)' }];
    const subMenuHtml = subTabs.map((t) => {
        const isActive = activeTab === t.key;
        return `<button type="button" onclick="window.setSlot1SubTab('${t.key}')" style="background:${isActive ? 'rgba(56,189,248,0.18)' : 'rgba(8,13,26,0.9)'};color:${isActive ? '#ffffff' : '#94a3b8'};border:1px solid ${isActive ? '#38bdf8' : 'rgba(56,189,248,0.28)'};padding:7px 15px;border-radius:8px;font-size:0.76rem;font-weight:900;cursor:pointer;">${t.label}</button>`;
    }).join('');

    const statsGridHtml = statsList.map((s) => `<div style="background:linear-gradient(165deg,rgba(14,30,52,0.95),rgba(7,11,22,0.98));border:1px solid rgba(56,189,248,0.38);border-left:3px solid #38bdf8;border-radius:10px;padding:10px 13px;display:flex;justify-content:space-between;align-items:center;gap:10px;"><span style="color:#cbd5e1;font-size:0.78rem;font-weight:800;text-align:left;">${s.k}</span><span style="color:#38bdf8;font-size:0.82rem;font-weight:900;font-family:Consolas,monospace;text-align:right;white-space:nowrap;">${s.v}</span></div>`).join('');

    const bodyHtml = activeTab === 'currencies'
        ? `<div><div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px;margin-bottom:9px;">${mainCurrencies.map(renderCard).join('')}</div><div style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:9px;">${shardCurrencies.map(renderCard).join('')}</div></div>`
        : (activeTab === 'tiers'
            ? `<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;">${tiersGridHtml}</div>`
            : `<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;">${statsGridHtml}</div>`);

    return `<div style="background:linear-gradient(180deg,rgba(15,23,42,0.92),rgba(7,11,22,0.96));border:1px solid rgba(56,189,248,0.35);border-top:3px solid #38bdf8;border-radius:18px;padding:clamp(18px,2.4vw,26px);box-shadow:0 22px 55px rgba(0,0,0,0.72);display:flex;flex-direction:column;gap:12px;"><div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;padding-bottom:12px;border-bottom:1px solid rgba(148,163,184,0.14);flex-shrink:0;text-align:left;"><div style="display:flex;align-items:center;gap:12px;">${svgs?.SVG_TOWER || ''}<div><div style="color:#38bdf8;font-size:0.7rem;font-weight:800;letter-spacing:1.3px;text-transform:uppercase;">Tower Dashboard &bull;</div><h2 style="color:#ffffff;font-size:1.5rem;font-weight:900;">Overview &amp; Statistics</h2><div style="color:#94a3b8;font-size:0.76rem;margin-top:2px;">Defender: <strong style="color:#facc15;font-family:Consolas,monospace;">${defenderName}</strong> &bull; ID: <strong style="color:#cbd5e1;font-family:Consolas,monospace;">${playerId}</strong> &bull; Guild: <strong style="color:#cbd5e1;font-family:Consolas,monospace;">${guildText}</strong></div></div></div></div><div style="display:flex;align-items:center;justify-content:flex-start;gap:8px;flex-shrink:0;">${subMenuHtml}</div><div style="flex:1;min-height:0;overflow-y:auto;padding-right:6px;display:flex;flex-direction:column;gap:14px;">${bodyHtml}</div>${tierDetailModalHtml}</div>`;
}
window.TOWER_PAGES = window.TOWER_PAGES || {};
window.TOWER_PAGES.slot1 = renderOverviewStatisticsPage;
