window.TOWER_PAGES = window.TOWER_PAGES || {};

window.TOWER_PAGES.slot10 = function renderPlayerProfilePage({ raw, fullData, isAdmin, fmt, svgs }) {
    const sdk = (fullData && fullData.sdk) ? fullData.sdk : {};
    const lt = (sdk.lifetime && sdk.lifetime.values) ? sdk.lifetime.values : {};
    const wsMeta = (sdk.workshop && sdk.workshop.meta) ? sdk.workshop.meta : {};
    const labInfo = sdk.labs || {};
    const cardInfo = sdk.cards || {};
    const uwSlots = (sdk.ultimateWeapons && Array.isArray(sdk.ultimateWeapons.slots)) ? sdk.ultimateWeapons.slots : [];
    const modEq = (sdk.modules && Array.isArray(sdk.modules.equipped)) ? sdk.modules.equipped.filter((m) => m.role === 'primary' && m.infoIndex !== null) : [];
    const relicsObj = sdk.relics || {};
    const relicsCount = Number(relicsObj.unlockedCount) || (Array.isArray(relicsObj.relics) ? relicsObj.relics.filter((r) => r.unlocked).length : 0);
    const profileRelics = Array.isArray(relicsObj.relics) ? relicsObj.relics.filter((r) => r.onProfile) : [];
    const themesList = Array.isArray(sdk.themes) ? sdk.themes : [];

    const ign = raw.UserName || 'Defender';
    const pid = raw.PlayerID || 'Unknown';
    const playHrs = Math.round((Number(raw.PlayTime) || 0) / 3600);
    const startRaw = lt.gameStarted || raw.GameStartedDate || '';
    const started = startRaw ? new Date(startRaw).toLocaleDateString('nl-NL') : 'Unknown';

    const maxWavesArr = Array.isArray(raw.HighestWaveThisTier) ? raw.HighestWaveThisTier : [];
    let highestTier = 0;
    let highestWaveOverall = 0;
    const tierBadges = [];
    for (let t = 1; t <= 18; t++) {
        const w = Number(maxWavesArr[t]) || 0;
        if (w > 0) {
            highestTier = t;
            if (w > highestWaveOverall) highestWaveOverall = w;
        }
        tierBadges.push({ tier: t, wave: w });
    }

    const tierGridHtml = tierBadges.map((tb) => {
        const unlocked = tb.wave > 0;
        const border = unlocked ? 'rgba(56,189,248,0.45)' : 'rgba(51,65,85,0.35)';
        const bg = unlocked ? 'rgba(14,30,52,0.88)' : 'rgba(11,17,32,0.55)';
        const tCol = unlocked ? '#38bdf8' : '#475569';
        const wCol = unlocked ? '#ffffff' : '#475569';
        return '<div style="background:' + bg + ';border:1px solid ' + border + ';border-radius:8px;padding:6px 8px;text-align:center;">' +
            '<div style="color:' + tCol + ';font-size:0.65rem;font-weight:900;letter-spacing:0.5px;">TIER ' + tb.tier + '</div>' +
            '<div style="color:' + wCol + ';font-size:0.86rem;font-weight:900;font-family:Consolas,monospace;margin-top:2px;">' + (unlocked ? tb.wave.toLocaleString('en-US') : '—') + '</div>' +
        '</div>';
    }).join('');

    function statRow(label, val, accent) {
        return '<div style="display:flex;justify-content:space-between;align-items:center;padding:6px 10px;background:rgba(8,13,26,0.75);border:1px solid rgba(148,163,184,0.12);border-radius:7px;font-size:0.8rem;">' +
            '<span style="color:#94a3b8;font-weight:700;">' + label + '</span>' +
            '<span style="color:' + (accent || '#f8fafc') + ';font-weight:900;font-family:Consolas,monospace;">' + val + '</span>' +
        '</div>';
    }

    const battleStatsHtml = [
        statRow('Game Started', started, '#7dd3fc'),
        statRow('Total Play Time', playHrs.toLocaleString('en-US') + ' hrs', '#38bdf8'),
        statRow('Highest Tier Unlocked', highestTier > 0 ? 'Tier ' + highestTier : '—', '#facc15'),
        statRow('Waves Completed', (Number(raw.TotalWavesCompleted) || 0).toLocaleString('en-US'), '#ffffff'),
        statRow('Waves Skipped', lt.wavesSkipped || fmt(Number(raw.TotalWavesSkipped) || 0), '#cbd5e1'),
        statRow('Enemies Destroyed', lt.enemiesDestroyed || fmt(Number(raw.TotalEnemiesDestroyed) || 0), '#f87171'),
        statRow('Bosses Destroyed', fmt(Number(raw.TotalEnemiesDestroyedBoss) || 0), '#fca5a5'),
        statRow('Orb Kills', lt.orbKills || fmt(Number(raw.TotalOrbKills) || 0), '#c084fc'),
        statRow('Death Ray Kills', lt.deathRayKills || fmt(Number(raw.TotalDeathRayKills) || 0), '#f472b6'),
        statRow('Damage Dealt', lt.damageDealt || '—', '#fb923c'),
        statRow('Thorn Damage', lt.thornDamage || '—', '#fdba74')
    ].join('');
    const econStatsHtml = [
        statRow('Coins Earned (LTC)', lt.coinsEarned || fmt(Number(raw.TotalCoinsEarned) || 0), '#facc15'),
        statRow('Recent Coins / Hour', lt.recentCoinsPerHour || '—', '#fde047'),
        statRow('Cash Earned', lt.cashEarned || fmt(Number(raw.TotalCashEarned) || 0), '#ffffff'),
        statRow('Interest Earned', lt.interestEarned || fmt(Number(raw.TotalInterestEarned) || 0), '#86efac'),
        statRow('Gems Earned', fmt(Number(raw.TotalGemsEarned) || 0), '#f472b6'),
        statRow('Stones Earned', lt.stonesEarned || fmt(Number(raw.TotalStonesEarned) || 0), '#4ade80'),
        statRow('Cells Earned', lt.cellsEarned || '—', '#fde047'),
        statRow('Workshop Upgrades', lt.workshopUpgrades || (Number(wsMeta.totalUpgradesBought) || 0).toLocaleString('en-US'), '#38bdf8'),
        statRow('Workshop Coins Spent', fmt(Number(wsMeta.totalCoinsSpentWorkshop) || 0), '#cbd5e1'),
        statRow('Enhancement Coins Spent', fmt(Number(wsMeta.totalCoinsSpentEnhancements) || 0), '#cbd5e1'),
        statRow('Lab Coins Spent', fmt(Number(labInfo.totalCoinsSpentOnResearch) || 0), '#cbd5e1')
    ].join('');

    const unlockedUWs = uwSlots.filter((u) => u.unlocked);
    const uwChipsHtml = unlockedUWs.length > 0
        ? unlockedUWs.map((u) => '<span style="background:rgba(163,230,53,0.14);border:1px solid rgba(163,230,53,0.45);color:#bef264;padding:3px 9px;border-radius:999px;font-size:0.72rem;font-weight:800;">' + u.name + '</span>').join('')
        : '<span style="color:#64748b;font-size:0.76rem;">None unlocked</span>';

    const modChipsHtml = modEq.length > 0
        ? modEq.map((m) => '<span style="background:rgba(56,189,248,0.14);border:1px solid rgba(56,189,248,0.45);color:#7dd3fc;padding:3px 9px;border-radius:999px;font-size:0.72rem;font-weight:800;">' + (m.mappedName || m.category) + ' (Lv.' + (m.level || 1) + ')</span>').join('')
        : '<span style="color:#64748b;font-size:0.76rem;">No modules equipped</span>';

    const progressStatsHtml = [
        statRow('Ultimate Weapons', unlockedUWs.length + ' / ' + (uwSlots.length || 9), '#a3e635'),
        statRow('Researched Labs', (labInfo.researchedCount || 0) + ' (' + (labInfo.maxedCount || 0) + ' Maxed)', '#38bdf8'),
        statRow('Lab Slots Unlocked', (Number(labInfo.labsUnlocked) || 0) + ' / 5', '#7dd3fc'),
        statRow('Cards Unlocked', ((cardInfo.cards || []).filter((c) => c.unlocked).length) + ' / ' + ((cardInfo.cards || []).length || 30), '#f472b6'),
        statRow('Card Slots Equipped', ((cardInfo.equippedCards || []).length) + ' / ' + (Number(cardInfo.slotsUnlocked) || 0), '#f9a8d4'),
        statRow('Relics Collected', relicsCount.toLocaleString('en-US'), '#facc15'),
        statRow('Themes Collected', themesList.length.toLocaleString('en-US'), '#c084fc'),
        statRow('Active Preset', (Array.isArray(wsMeta.presetNames) && wsMeta.presetNames[wsMeta.currentPreset || 0]) ? wsMeta.presetNames[wsMeta.currentPreset || 0] : 'Default', '#4ade80')
    ].join('');
    return '<div style="background:linear-gradient(180deg,rgba(15,23,42,0.92),rgba(7,11,22,0.95));border:1px solid rgba(56,189,248,0.35);border-top:3px solid #38bdf8;border-radius:18px;padding:clamp(16px,2.2vw,24px);box-shadow:0 22px 55px rgba(0,0,0,0.72);max-height:calc(100vh - 48px);overflow-y:auto;">' +
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:14px;padding-bottom:14px;margin-bottom:16px;border-bottom:1px solid rgba(148,163,184,0.16);text-align:left;">' +
            '<div style="display:flex;align-items:center;gap:12px;">' +
                '<div style="background:radial-gradient(circle,#0f2942,#080d1a);border:1.5px solid rgba(56,189,248,0.5);border-radius:12px;padding:8px;display:flex;align-items:center;justify-content:center;">' + svgs.SVG_TOWER + '</div>' +
                '<div>' +
                    '<div style="color:#38bdf8;font-size:0.68rem;font-weight:800;letter-spacing:1.2px;text-transform:uppercase;">In-Game Player Profile (SDK Synced)</div>' +
                    '<h2 style="color:' + (isAdmin ? '#ef4444' : '#ffffff') + ';font-size:1.5rem;font-weight:900;line-height:1.15;">' + ign + '</h2>' +
                    '<div style="color:#64748b;font-size:0.78rem;margin-top:2px;">Player ID: <span style="color:#94a3b8;font-family:Consolas,monospace;">' + pid + '</span></div>' +
                '</div>' +
            '</div>' +
            '<div style="display:flex;gap:10px;flex-wrap:wrap;">' +
                '<div style="background:#0b1222;border:1px solid rgba(250,204,21,0.4);border-radius:10px;padding:7px 14px;text-align:center;"><div style="color:#fde047;font-size:0.62rem;font-weight:800;">HIGHEST TIER</div><div style="color:#facc15;font-size:1.05rem;font-weight:900;">' + (highestTier > 0 ? 'Tier ' + highestTier : '—') + '</div></div>' +
                '<div style="background:#0b1222;border:1px solid rgba(56,189,248,0.4);border-radius:10px;padding:7px 14px;text-align:center;"><div style="color:#7dd3fc;font-size:0.62rem;font-weight:800;">BEST WAVE</div><div style="color:#ffffff;font-size:1.05rem;font-weight:900;font-family:Consolas,monospace;">' + highestWaveOverall.toLocaleString('en-US') + '</div></div>' +
            '</div>' +
        '</div>' +
        '<div style="margin-bottom:16px;">' +
            '<div style="color:#38bdf8;font-size:0.72rem;font-weight:900;letter-spacing:1px;text-transform:uppercase;margin-bottom:8px;">Highest Wave Per Tier</div>' +
            '<div style="display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px;">' + tierGridHtml + '</div>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-bottom:14px;">' +
            '<div style="background:rgba(11,18,34,0.8);border:1px solid rgba(148,163,184,0.16);border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:5px;"><div style="color:#38bdf8;font-size:0.74rem;font-weight:900;letter-spacing:0.8px;text-transform:uppercase;margin-bottom:4px;">Battle &amp; Combat</div>' + battleStatsHtml + '</div>' +
            '<div style="background:rgba(11,18,34,0.8);border:1px solid rgba(148,163,184,0.16);border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:5px;"><div style="color:#facc15;font-size:0.74rem;font-weight:900;letter-spacing:0.8px;text-transform:uppercase;margin-bottom:4px;">Economy &amp; Lifetime</div>' + econStatsHtml + '</div>' +
            '<div style="background:rgba(11,18,34,0.8);border:1px solid rgba(148,163,184,0.16);border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:5px;"><div style="color:#a3e635;font-size:0.74rem;font-weight:900;letter-spacing:0.8px;text-transform:uppercase;margin-bottom:4px;">Arsenal &amp; Collection</div>' + progressStatsHtml + '</div>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;">' +
            '<div style="background:rgba(11,18,34,0.8);border:1px solid rgba(163,230,53,0.25);border-radius:12px;padding:10px 12px;"><div style="color:#bef264;font-size:0.7rem;font-weight:900;letter-spacing:0.8px;text-transform:uppercase;margin-bottom:6px;">Unlocked Ultimate Weapons</div><div style="display:flex;flex-wrap:wrap;gap:6px;">' + uwChipsHtml + '</div></div>' +
            '<div style="background:rgba(11,18,34,0.8);border:1px solid rgba(56,189,248,0.25);border-radius:12px;padding:10px 12px;"><div style="color:#7dd3fc;font-size:0.7rem;font-weight:900;letter-spacing:0.8px;text-transform:uppercase;margin-bottom:6px;">Equipped Primary Modules</div><div style="display:flex;flex-wrap:wrap;gap:6px;">' + modChipsHtml + '</div></div>' +
        '</div>' +
    '</div>';
};
