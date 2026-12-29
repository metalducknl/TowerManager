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
            const prevMonthDays = new Date(Date.UTC(d2.getUTCFullYear(), d2.getUTCMonth(), 0)).getUTCDate();
            days += prevMonthDays;
        }
        if (months < 0) {
            years -= 1;
            months += 12;
        }
        const dd = String(d1.getUTCDate()).padStart(2, '0');
        const mm = String(d1.getUTCMonth() + 1).padStart(2, '0');
        const yyyy = d1.getUTCFullYear();
        return `${dd}-${mm}-${yyyy} <span style="color:#94a3b8;font-weight:700;">(${Math.max(0, years)}y ${Math.max(0, months)}m ${Math.max(0, days)}d)</span>`;
    };

    const calcCellsPerHour = () => {
        const runs = Array.isArray(sdk.runs) ? sdk.runs : [];
        let totalCells = 0;
        let totalHours = 0;
        for (const run of runs) {
            const c = Number(run?.cellsEarned) || 0;
            const rt = Number(run?.realTime) || 0;
            if (c > 0 && rt > 0) {
                totalCells += c;
                totalHours += rt / 3600;
            }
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
    const roundsStartedArr = Array.isArray(r.RoundsStartedThisTier) ? r.RoundsStartedThisTier : [];
    const cycleWavesArr = Array.isArray(r.HighestWavePerTierThisCycle) ? r.HighestWavePerTierThisCycle : [];
    const dissonanceArr = Array.isArray(r.DissonanceCoinBoost) ? r.DissonanceCoinBoost : [];
    const currentTierNum = Number(r.CurrentTier ?? 0);
    const runsList = Array.isArray(sdk.runs) ? sdk.runs : [];

    const tierStatsMap = new Map();
    for (const run of runsList) {
        const t = Number(run?.tier ?? run?.tierNumber ?? 0);
        const rt = Number(run?.realTime) || 0;
        const c = Number(run?.coinsEarned) || 0;
        const cells = Number(run?.cellsEarned) || 0;
        if (t >= 1 && t <= 24 && rt > 0) {
            const cur = tierStatsMap.get(t) || { coins: 0, cells: 0, hours: 0, bestCoinH: 0, bestCellH: 0, runs: [] };
            const hrs = rt / 3600;
            cur.coins += c;
            cur.cells += cells;
            cur.hours += hrs;
            if (c / hrs > cur.bestCoinH) cur.bestCoinH = c / hrs;
            if (cells / hrs > cur.bestCellH) cur.bestCellH = cells / hrs;
            cur.runs.push(run);
            tierStatsMap.set(t, cur);
        }
    }

    const buildTierMetrics = (tierNum) => {
        const bestWave = Math.max(0, Number(highestWavesArr[tierNum]) || 0);
        const roundsStarted = Math.max(0, Number(roundsStartedArr[tierNum]) || 0);
        const cycleWave = Math.max(0, Number(cycleWavesArr[tierNum]) || 0);
        const dissonanceRaw = Number(dissonanceArr[tierNum]) || 0;
        const bestCoinsTier = Number(highestCoinsArr[tierNum]) || 0;
        const bestCellsTier = Number(highestCellsArr[tierNum]) || 0;
        const runAgg = tierStatsMap.get(tierNum);

        let coinPerHour = 0;
        if (runAgg && runAgg.hours > 0 && runAgg.coins > 0) {
            coinPerHour = runAgg.coins / runAgg.hours;
        } else if (bestCoinsTier > 0 && bestWave > 0) {
            coinPerHour = bestCoinsTier / Math.max(0.25, (bestWave * 7.5) / 3600);
        }

        let cellsPerHour = 0;
        if (runAgg && runAgg.hours > 0 && runAgg.cells > 0) {
            cellsPerHour = runAgg.cells / runAgg.hours;
        } else if (bestCellsTier > 0 && bestWave > 0) {
            cellsPerHour = bestCellsTier / Math.max(0.25, (bestWave * 7.5) / 3600);
        }

        return {
            tierNum,
            bestWave,
            roundsStarted,
            cycleWave,
            dissonanceRaw,
            bestCoinsTier,
            bestCellsTier,
            coinPerHour,
            cellsPerHour,
            bestRunCoinH: runAgg?.bestCoinH || 0,
            bestRunCellH: runAgg?.bestCellH || 0,
            recentRuns: runAgg?.runs || [],
            isUnlocked: bestWave > 0 || tierNum <= currentTierNum
        };
    };

    const tiersGridHtml = Array.from({ length: 24 }, (_, idx) => {
        const m = buildTierMetrics(idx + 1);
        const coinPerHourStr = m.coinPerHour > 0 ? fmtVal(m.coinPerHour) : '—';
        const cellsPerHourStr = m.cellsPerHour > 0 ? fmtVal(m.cellsPerHour) : '—';

        return `<button type="button" onclick="window.openSlot1TierDetail(${m.tierNum})" style="background:linear-gradient(165deg,rgba(14,30,52,0.95),rgba(7,11,22,0.98));border:1px solid ${m.isUnlocked ? 'rgba(56,189,248,0.4)' : 'rgba(100,116,139,0.25)'};border-top:2.5px solid ${m.isUnlocked ? '#38bdf8' : '#475569'};box-shadow:0 0 14px rgba(56,189,248,0.1);border-radius:11px;padding:11px 14px;display:flex;justify-content:space-between;align-items:center;gap:12px;opacity:${m.isUnlocked ? '1' : '0.48'};cursor:pointer;text-align:left;transition:transform 0.12s,border-color 0.15s;" onmouseover="this.style.borderColor='#38bdf8';this.style.transform='translateY(-1px)'" onmouseout="this.style.borderColor='${m.isUnlocked ? 'rgba(56,189,248,0.4)' : 'rgba(100,116,139,0.25)'}';this.style.transform='none'">
            <div style="display:flex;flex-direction:column;align-items:flex-start;gap:4px;min-width:0;">
                <span style="color:#ffffff;font-size:0.9rem;font-weight:900;">Tier ${m.tierNum}</span>
                <div style="color:#94a3b8;font-size:0.75rem;font-weight:800;font-family:Consolas,monospace;">Wave <span style="color:#cbd5e1;font-weight:900;">${m.bestWave > 0 ? m.bestWave.toLocaleString() : '0'}</span></div>
            </div>
            <div style="display:flex;flex-direction:column;align-items:flex-end;gap:4px;font-family:Consolas,monospace;font-size:0.74rem;font-weight:800;text-align:right;">
                <div style="color:#94a3b8;">Coin/H <span style="color:#38bdf8;font-weight:900;">${coinPerHourStr}</span></div>
                <div style="color:#94a3b8;">Cells/H <span style="color:#4ade80;font-weight:900;">${cellsPerHourStr}</span></div>
            </div>
        </button>`;
    }).join('');
    const selTier = Number(window.__S1_SELECTED_TIER);
    let tierDetailModalHtml = '';
    if (selTier >= 1 && selTier <= 24) {
        const DISS_META = {
            attack:  { name: 'Attack',           color: '#f87171', border: 'rgba(248,113,113,0.45)', bg: 'rgba(248,113,113,0.12)', factor: 4, cap: 5 },
            defense: { name: 'Defense',          color: '#38bdf8', border: 'rgba(56,189,248,0.45)',  bg: 'rgba(56,189,248,0.12)',  factor: 4, cap: 5 },
            utility: { name: 'Utility',          color: '#facc15', border: 'rgba(250,204,21,0.45)',  bg: 'rgba(250,204,21,0.12)',  factor: 2, cap: 3 },
            uw:      { name: 'Ultimate Weapons', color: '#c084fc', border: 'rgba(192,132,252,0.45)', bg: 'rgba(192,132,252,0.12)', factor: 4, cap: 5 }
        };
        const rawWaveMap = {
            attack:  Math.max(0, Number((Array.isArray(r.DissonanceDamageBoost) ? r.DissonanceDamageBoost[selTier] : 0)) || 0),
            defense: Math.max(0, Number((Array.isArray(r.DissonanceHealthBoost) ? r.DissonanceHealthBoost[selTier] : 0)) || 0),
            utility: Math.max(0, Number((Array.isArray(r.DissonanceCoinBoost) ? r.DissonanceCoinBoost[selTier] : 0)) || 0),
            uw:      Math.max(0, Number((Array.isArray(r.DissonanceUltDamageBoost) ? r.DissonanceUltDamageBoost[selTier] : 0)) || 0)
        };
        const sdkTierRows = Array.isArray(sdk.dissonanceByTier?.[selTier]) ? sdk.dissonanceByTier[selTier] : [];
        const rows = ['attack', 'defense', 'utility', 'uw'].map((k) => {
            const meta = DISS_META[k];
            const fromSdk = sdkTierRows.find((x) => x && x.typeKey === k);
            const wave = fromSdk ? Number(fromSdk.wave) || 0 : rawWaveMap[k];
            const echoLvl = fromSdk ? Number(fromSdk.echoLvl) || 0 : 0;
            const echoPct = fromSdk ? Number(fromSdk.echoPct) || 0 : (echoLvl + 1) * 0.5;
            const cappedWave = Math.min(5000, Math.max(0, wave));
            const rawSingleMult = 1 + (cappedWave / 5000) * (meta.cap - 1);
            const mult = Math.min(meta.cap, Math.max(1, rawSingleMult));
            const tierEchoContributionPct = (mult - 1) * (echoPct / 100) * 100;
            return { k, meta, wave, mult, tierEchoContributionPct, echoLvl };
        });

        const dissCardsHtml = rows.map(({ meta, wave, mult, tierEchoContributionPct, echoLvl }) => `
            <div style="background:linear-gradient(165deg,#0f172a,#090f1d);border:1.5px solid ${wave > 0 ? meta.border : 'rgba(100,116,139,0.25)'};border-left:4px solid ${wave > 0 ? meta.color : '#475569'};border-radius:12px;padding:12px 15px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;opacity:${wave > 0 ? '1' : '0.55'};">
                <div style="display:flex;flex-direction:column;gap:3px;min-width:165px;">
                    <span style="color:${meta.color};font-size:0.92rem;font-weight:900;">${meta.name}</span>
                    <span style="color:#94a3b8;font-family:Consolas,monospace;font-size:0.75rem;font-weight:800;">Highest Wave: <strong style="color:#ffffff;">${wave > 0 ? wave.toLocaleString() : '0'}</strong></span>
                </div>
                <div style="display:flex;align-items:center;gap:10px;font-family:Consolas,monospace;font-size:0.78rem;font-weight:900;">
                    <div style="background:${meta.bg};border:1px solid ${meta.border};border-radius:8px;padding:6px 12px;text-align:right;min-width:96px;">
                        <div style="color:#94a3b8;font-size:0.62rem;text-transform:uppercase;">Multiplier</div>
                        <div style="color:${meta.color};font-size:0.92rem;">${mult.toFixed(3)}x</div>
                    </div>
                    <div style="background:#0b1222;border:1px solid rgba(148,163,184,0.22);border-radius:8px;padding:6px 12px;text-align:right;min-width:96px;">
                        <div style="color:#94a3b8;font-size:0.62rem;text-transform:uppercase;">Echo ${echoLvl > 0 ? `(Lv.${echoLvl})` : ''}</div>
                        <div style="color:#4ade80;font-size:0.92rem;">+${tierEchoContributionPct.toFixed(2)}%</div>
                    </div>
                </div>
            </div>
        `).join('');

        tierDetailModalHtml = `<div onclick="if(event.target===this)window.closeSlot1TierDetail()" style="position:fixed;inset:0;z-index:9999;background:rgba(4,5,10,0.86);display:flex;align-items:center;justify-content:center;padding:16px;">
            <div style="width:100%;max-width:580px;max-height:85vh;overflow-y:auto;background:linear-gradient(180deg,#0f172a,#080d1a);border:1.5px solid #38bdf8;border-top:3px solid #38bdf8;border-radius:16px;padding:20px 22px;box-shadow:0 24px 60px rgba(0,0,0,0.85);display:flex;flex-direction:column;gap:14px;text-align:left;">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;border-bottom:1px solid rgba(148,163,184,0.16);padding-bottom:10px;">
                    <div>
                        <div style="color:#38bdf8;font-size:0.68rem;font-weight:900;letter-spacing:1.2px;text-transform:uppercase;">Dissonance Runs</div>
                        <h3 style="margin:0;color:#ffffff;font-size:1.3rem;font-weight:900;">Tier ${selTier} &bull; Dissonance Overview</h3>
                    </div>
                    <button type="button" onclick="window.closeSlot1TierDetail()" style="background:#1e293b;color:#e2e8f0;border:1px solid rgba(148,163,184,0.35);border-radius:8px;padding:6px 14px;font-size:0.78rem;font-weight:900;cursor:pointer;">Close</button>
                </div>
                <div style="display:flex;flex-direction:column;gap:9px;">
                    ${dissCardsHtml}
                </div>
            </div>
        </div>`;
    }

    const renderCard = (c) => `
        <div style="background:linear-gradient(165deg,rgba(14,30,52,0.95),rgba(7,11,22,0.98));border:1px solid rgba(56,189,248,0.42);border-top:2.5px solid #38bdf8;box-shadow:0 0 16px rgba(56,189,248,0.14),inset 0 1px 0 rgba(125,211,252,0.16);border-radius:11px;padding:12px 8px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:5px;">
            <div style="height:48px;display:flex;align-items:center;justify-content:center;">${c.icon}</div>
            <div style="color:#f8fafc;font-size:0.74rem;font-weight:800;line-height:1.15;">${c.name}</div>
            <div style="color:#94a3b8;font-size:0.7rem;font-weight:700;font-family:Consolas,monospace;">Lifetime Earned: <span style="color:#38bdf8;font-weight:900;text-shadow:0 0 8px rgba(56,189,248,0.35);">${c.lte}</span></div>
            <div style="color:#94a3b8;font-size:0.7rem;font-weight:700;font-family:Consolas,monospace;">Currently: <span style="color:#cbd5e1;font-weight:800;">${c.cur}</span></div>
        </div>
    `;

    const subTabs = [
        { key: 'currencies', label: 'View Currencies' },
        { key: 'stats', label: 'Statistics' },
        { key: 'tiers', label: 'Tiers (1–24)' }
    ];

    const subMenuHtml = subTabs.map((t) => {
        const isActive = activeTab === t.key;
        return `<button type="button" onclick="window.setSlot1SubTab('${t.key}')" style="background:${isActive ? 'rgba(56,189,248,0.18)' : 'rgba(8,13,26,0.9)'};color:${isActive ? '#ffffff' : '#94a3b8'};border:1px solid ${isActive ? '#38bdf8' : 'rgba(56,189,248,0.28)'};box-shadow:${isActive ? '0 0 14px rgba(56,189,248,0.28)' : 'none'};padding:7px 15px;border-radius:8px;font-size:0.76rem;font-weight:900;letter-spacing:0.3px;cursor:pointer;transition:all 0.15s;">${t.label}</button>`;
    }).join('');

    const statsGridHtml = statsList.map((s) => `
        <div style="background:linear-gradient(165deg,rgba(14,30,52,0.95),rgba(7,11,22,0.98));border:1px solid rgba(56,189,248,0.38);border-left:3px solid #38bdf8;box-shadow:0 0 14px rgba(56,189,248,0.12);border-radius:10px;padding:10px 13px;display:flex;justify-content:space-between;align-items:center;gap:10px;">
            <span style="color:#cbd5e1;font-size:0.78rem;font-weight:800;text-align:left;">${s.k}</span>
            <span style="color:#38bdf8;font-size:0.82rem;font-weight:900;font-family:Consolas,monospace;text-shadow:0 0 8px rgba(56,189,248,0.35);text-align:right;white-space:nowrap;">${s.v}</span>
        </div>
    `).join('');

    const bodyHtml = activeTab === 'currencies'
        ? `<div>
            <div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px;margin-bottom:9px;">
                ${mainCurrencies.map(renderCard).join('')}
            </div>
            <div style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:9px;">
                ${shardCurrencies.map(renderCard).join('')}
            </div>
        </div>`
        : (activeTab === 'tiers'
            ? `<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;">
                ${tiersGridHtml}
            </div>`
            : `<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;">
                ${statsGridHtml}
            </div>`);

    return `<div style="background:linear-gradient(180deg,rgba(15,23,42,0.92),rgba(7,11,22,0.96));border:1px solid rgba(56,189,248,0.35);border-top:3px solid #38bdf8;border-radius:18px;padding:clamp(18px,2.4vw,26px);box-shadow:0 22px 55px rgba(0,0,0,0.72);display:flex;flex-direction:column;gap:12px;">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;padding-bottom:12px;border-bottom:1px solid rgba(148,163,184,0.14);flex-shrink:0;text-align:left;">
            <div style="display:flex;align-items:center;gap:12px;">
                ${svgs?.SVG_TOWER || ''}
                <div>
                    <div style="color:#38bdf8;font-size:0.7rem;font-weight:800;letter-spacing:1.3px;text-transform:uppercase;">Tower Dashboard &bull;</div>
                    <h2 style="color:#ffffff;font-size:1.5rem;font-weight:900;">Overview &amp; Statistics</h2>
                    <div style="color:#94a3b8;font-size:0.76rem;margin-top:2px;">Defender: <strong style="color:#facc15;font-family:Consolas,monospace;">${defenderName}</strong> &bull; ID: <strong style="color:#cbd5e1;font-family:Consolas,monospace;">${playerId}</strong> &bull; Guild: <strong style="color:#cbd5e1;font-family:Consolas,monospace;">${guildText}</strong></div>
                </div>
            </div>
        </div>

        <div style="display:flex;align-items:center;justify-content:flex-start;gap:8px;flex-shrink:0;">
            ${subMenuHtml}
        </div>

        <div style="flex:1;min-height:0;overflow-y:auto;padding-right:6px;display:flex;flex-direction:column;gap:14px;">
            ${bodyHtml}
        </div>
        ${tierDetailModalHtml}
    </div>`;
}
window.TOWER_PAGES = window.TOWER_PAGES || {};
window.TOWER_PAGES.slot1 = renderOverviewStatisticsPage;
