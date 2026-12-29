function renderThemesAndRelicsPage({ raw, fullData, svgs, devMode }) {
    const sdk = fullData?.sdk || {};
    const themesSdk = sdk.themes || {};
    const relicsSdk = sdk.relics || {};

    if (!window.__S8_TAB) window.__S8_TAB = 'themes';
    if (!window.__S8_RELIC_FILTER) window.__S8_RELIC_FILTER = 'ALL';
    if (!window.__S8_THEME_FILTER) window.__S8_THEME_FILTER = 'ALL';
    if (window.__S8_THEME_QUERY === undefined) window.__S8_THEME_QUERY = '';

    window.setSlot8SubTab = (tab) => { window.__S8_TAB = tab || 'themes'; if (typeof renderActivePage === 'function' && Number(ACTIVE_SLOT) === 8) renderActivePage(8); };
    window.setSlot8RelicFilter = (flt) => { window.__S8_RELIC_FILTER = flt || 'ALL'; if (typeof renderActivePage === 'function' && Number(ACTIVE_SLOT) === 8) renderActivePage(8); };
    window.setSlot8ThemeFilter = (flt) => { window.__S8_THEME_FILTER = flt || 'ALL'; if (typeof renderActivePage === 'function' && Number(ACTIVE_SLOT) === 8) renderActivePage(8); };
    window.setSlot8ThemeQuery = (q) => { window.__S8_THEME_QUERY = String(q || ''); if (typeof renderActivePage === 'function' && Number(ACTIVE_SLOT) === 8) renderActivePage(8); };

    const isAdminActive = Boolean(devMode || window.__ADMIN_MODE_ENABLED);
    const rawTowerSkins = Array.isArray(themesSdk.towerSkins) ? themesSdk.towerSkins : [];
    const rawBackgrounds = Array.isArray(themesSdk.backgrounds) ? themesSdk.backgrounds : [];
    const rawSongs = Array.isArray(themesSdk.songs) ? themesSdk.songs : [];
    const rawMenuSkins = Array.isArray(themesSdk.menuSkins) ? themesSdk.menuSkins : [];
    const fallbackCollected = Array.isArray(themesSdk) ? themesSdk.map((name, idx) => ({ index: idx, name: String(name), event: '', unlocked: true, selected: false })) : [];
    const towerSkins = rawTowerSkins.length > 0 ? rawTowerSkins : fallbackCollected;
    const backgrounds = rawBackgrounds;
    const songs = rawSongs;
    const menuSkins = rawMenuSkins;
    const unlockedTowerSkins = towerSkins.filter((x) => x && x.unlocked);
    const unlockedBackgrounds = backgrounds.filter((x) => x && x.unlocked);
    const unlockedSongs = songs.filter((x) => x && x.unlocked);
    const unlockedMenuSkins = menuSkins.filter((x) => x && x.unlocked);

    const totalUnlockedThemes = unlockedTowerSkins.length + unlockedBackgrounds.length + unlockedSongs.length + unlockedMenuSkins.length;
    const totalAllThemes = towerSkins.length + backgrounds.length + songs.length + menuSkins.length;
    const themeCoinBonusPct = Number(themesSdk.totalCoinBonusPercent ?? themesSdk.coinBonusPercent ?? (unlockedTowerSkins.length * 0.4 + unlockedBackgrounds.length * 0.8 + unlockedSongs.length * 0.6));

    const allThemeRows = [
        ...towerSkins.map((it) => ({ ...it, catId: 'SKIN', catLabel: 'Tower Skin', bonusText: '+0.4% Coins', isEq: Boolean(it.selected) || Number(it.index) === Number(themesSdk.selectedTowerSkin) })),
        ...backgrounds.map((it) => ({ ...it, catId: 'BG', catLabel: 'Background', bonusText: '+0.8% Coins', isEq: Boolean(it.selected) || Number(it.index) === Number(themesSdk.selectedBackground) })),
        ...songs.map((it) => ({ ...it, catId: 'SONG', catLabel: 'Song', bonusText: '+0.6% Coins', isEq: Boolean(it.selected) || Number(it.index) === Number(themesSdk.selectedSong) })),
        ...menuSkins.map((it) => ({ ...it, catId: 'MENU', catLabel: 'Menu Skin', bonusText: 'Cosmetic', isEq: Boolean(it.selected) || Number(it.index) === Number(themesSdk.selectedMenuSkin) }))
    ];

    const activeThemeFilter = window.__S8_THEME_FILTER || 'ALL';
    const themeQuery = String(window.__S8_THEME_QUERY || '').trim().toLowerCase();
    const baseThemeRows = isAdminActive ? allThemeRows : allThemeRows.filter((it) => it && it.unlocked);
    const filteredThemeRows = baseThemeRows
        .filter((it) => (activeThemeFilter === 'ALL' || it.catId === activeThemeFilter) && (!themeQuery || `${it.name || ''} ${it.event || ''} ${it.catLabel || ''}`.toLowerCase().includes(themeQuery)))
        .slice()
        .sort((a, b) => (Boolean(a.isEq) !== Boolean(b.isEq) ? (a.isEq ? -1 : 1) : (Boolean(a.unlocked) !== Boolean(b.unlocked) ? (a.unlocked ? -1 : 1) : String(a.name || '').localeCompare(String(b.name || '')))));
    const themeFilterButtonsHtml = [{ id: 'ALL', label: 'All' }, { id: 'SKIN', label: 'Tower Skins' }, { id: 'BG', label: 'Backgrounds' }, { id: 'SONG', label: 'Songs' }].map(({ id, label }) => {
        const active = activeThemeFilter === id;
        const cnt = id === 'ALL' ? baseThemeRows.length : baseThemeRows.filter((x) => x.catId === id).length;
        return `<button type="button" onclick="window.setSlot8ThemeFilter('${id}')" style="background:${active ? 'rgba(56,189,248,0.22)' : '#0f172a'};border:1.5px solid ${active ? '#38bdf8' : 'rgba(148,163,184,0.25)'};color:${active ? '#ffffff' : '#94a3b8'};border-radius:9px;padding:6px 12px;font-size:0.75rem;font-weight:900;cursor:pointer;">${label} (${cnt})</button>`;
    }).join('');

    const getCatBadgeStyle = (catId) => catId === 'BG'
        ? { bg: 'rgba(192,132,252,0.14)', border: 'rgba(192,132,252,0.45)', color: '#d8b4fe' }
        : (catId === 'SONG' ? { bg: 'rgba(250,204,21,0.14)', border: 'rgba(250,204,21,0.45)', color: '#fde047' } : { bg: 'rgba(56,189,248,0.14)', border: 'rgba(56,189,248,0.45)', color: '#7dd3fc' });

    const themeRowsHtml = filteredThemeRows.length === 0
        ? `<div style="color:#64748b;font-size:0.85rem;font-weight:800;padding:18px;text-align:center;">Geen themes gevonden voor deze filter.</div>`
        : filteredThemeRows.map((it, rowIdx) => {
            const isUnl = Boolean(it.unlocked);
            const isEq = Boolean(it.isEq);
            const label = String(it.name || `Item #${it.index ?? rowIdx}`);
            const eventLabel = String(it.event || '').trim();
            const cStyle = getCatBadgeStyle(it.catId);
            const badgeHtml = isEq
                ? `<span style="background:#facc15;color:#050811;font-family:Consolas,monospace;font-size:0.64rem;font-weight:900;padding:2px 9px;border-radius:999px;">EQUIPPED</span>`
                : (isUnl ? `<span style="background:rgba(56,189,248,0.14);border:1px solid rgba(56,189,248,0.35);color:#38bdf8;font-family:Consolas,monospace;font-size:0.64rem;font-weight:900;padding:2px 9px;border-radius:999px;">UNLOCKED</span>` : `<span style="background:#090f1d;border:1px solid rgba(100,116,139,0.3);color:#64748b;font-family:Consolas,monospace;font-size:0.64rem;font-weight:900;padding:2px 9px;border-radius:999px;">LOCKED</span>`);
            return `<div style="background:${isEq ? 'rgba(56,189,248,0.14)' : 'linear-gradient(90deg,#0f172a 0%,#0b1222 100%)'};border:1px solid ${isEq ? '#38bdf8' : (isUnl ? 'rgba(56,189,248,0.25)' : 'rgba(100,116,139,0.22)')};border-left:3px solid ${isEq ? '#facc15' : (isUnl ? cStyle.color : '#475569')};border-radius:10px;padding:9px 14px;display:flex;align-items:center;justify-content:space-between;gap:12px;opacity:${isUnl ? '1' : '0.5'};"><div style="display:flex;align-items:center;gap:10px;min-width:0;flex:1;"><span style="background:${cStyle.bg};border:1px solid ${cStyle.border};color:${cStyle.color};font-family:Consolas,monospace;font-size:0.65rem;font-weight:900;padding:2px 8px;border-radius:6px;flex-shrink:0;min-width:86px;text-align:center;">${it.catLabel.toUpperCase()}</span><span style="color:${isUnl ? '#ffffff' : '#94a3b8'};font-size:0.88rem;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${label}</span>${eventLabel ? `<span style="color:#64748b;font-size:0.75rem;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">&bull; ${eventLabel}</span>` : ''}</div><div style="display:flex;align-items:center;gap:10px;flex-shrink:0;"><span style="font-family:Consolas,monospace;font-size:0.74rem;font-weight:900;color:${isUnl ? '#4ade80' : '#64748b'};">${it.bonusText}</span>${badgeHtml}</div></div>`;
        }).join('');
    const themesBodyHtml = `<div style="display:flex;flex-direction:column;gap:12px;">
        <div style="background:rgba(11,18,34,0.88);border:1.5px solid rgba(56,189,248,0.25);border-radius:12px;padding:12px 16px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;font-family:Consolas,monospace;font-size:0.8rem;font-weight:900;">
            <span style="color:#94a3b8;">Unlocked Themes: <strong style="color:#38bdf8;">${totalUnlockedThemes}/${totalAllThemes}</strong></span>
            <span style="color:#94a3b8;">Tower Skins: <strong style="color:#38bdf8;">${unlockedTowerSkins.length}/${towerSkins.length}</strong></span>
            <span style="color:#94a3b8;">Backgrounds: <strong style="color:#38bdf8;">${unlockedBackgrounds.length}/${backgrounds.length}</strong></span>
            <span style="color:#94a3b8;">Songs: <strong style="color:#38bdf8;">${unlockedSongs.length}/${songs.length}</strong></span>
            <span style="color:#94a3b8;">Total Coin Bonus: <strong style="color:#4ade80;">+${themeCoinBonusPct.toFixed(1)}%</strong></span>
        </div>
        <div style="background:rgba(11,18,34,0.88);border:1.5px solid rgba(56,189,248,0.25);border-radius:12px;padding:10px 14px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;">
            <div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;">${themeFilterButtonsHtml}</div>
            <input type="text" value="${window.__S8_THEME_QUERY || ''}" oninput="window.setSlot8ThemeQuery(this.value)" placeholder="Zoek op naam of event..." style="background:#080d1a;border:1.5px solid rgba(56,189,248,0.3);border-radius:8px;padding:6px 12px;color:#ffffff;font-size:0.8rem;font-weight:700;min-width:210px;outline:none;">
        </div>
        <div style="display:flex;flex-direction:column;gap:6px;">${themeRowsHtml}</div>
    </div>`;

    const LATEST_RELIC_CATALOG = {
        321: { name: 'Elite Fractal', rarity: 'RARE', description: 'Increase ultimate damage by 1%' }, 322: { name: 'Chained Hex', rarity: 'EPIC', description: 'Increase damage / meter by 5%' },
        323: { name: 'Fractal Core', rarity: 'EPIC', description: 'Increase orb speed by 5%' }, 324: { name: 'Cave Map', rarity: 'RARE', description: 'Increase health regen by 2%' },
        325: { name: 'Treasure Guardian', rarity: 'EPIC', description: 'Increase critical chance by 2%' }, 326: { name: 'Rain Gauge', rarity: 'RARE', description: 'Increase free attack upgrade by 1%' },
        327: { name: 'Changing Winds', rarity: 'RARE', description: 'Increase knockback force by 2%' }, 328: { name: 'Thunder Strike', rarity: 'EPIC', description: 'Increase thorns by 2%' },
        329: { name: 'Weather Talisman', rarity: 'EPIC', description: 'Increase attack speed by 2%' }, 330: { name: 'Wolf Paw', rarity: 'RARE', description: 'Increases Defense Absolute by 2%' },
        331: { name: 'Fang Amulet', rarity: 'RARE', description: 'Increase free defense upgrade by 1%' }, 332: { name: 'Midnight Forest', rarity: 'EPIC', description: 'Increase free utility upgrade by 2%' },
        333: { name: 'Lycan Essence', rarity: 'EPIC', description: 'Increase critical chance by 2%' }, 334: { name: 'Turkey', rarity: 'EPIC', description: 'Increase free attack upgrade by 2%' },
        335: { name: 'Season 13 Relic', rarity: 'RARE', description: 'Season 13 Guild / Event Relic' }
    };
    const rawRelics = Array.isArray(relicsSdk.relics) ? relicsSdk.relics : [];
    const allRelics = rawRelics.map((rel) => {
        if (!rel) return rel;
        const matchNum = String(rel.name || '').trim().match(/(\d+)/);
        const resolvedId = LATEST_RELIC_CATALOG[Number(rel.index)] ? Number(rel.index) : (matchNum ? Number(matchNum[1]) : NaN);
        const extra = LATEST_RELIC_CATALOG[resolvedId];
        return extra ? { ...rel, name: extra.name, rarity: extra.rarity, description: String(rel.description || '').trim() || extra.description } : rel;
    });
    const unlockedRelics = allRelics.filter((rel) => rel && rel.unlocked);
    const activeRelicFilter = window.__S8_RELIC_FILTER || 'ALL';
    const normalizeRelicRarity = (rel) => {
        const up = String(rel?.rarity ?? rel?.tier ?? rel?.grade ?? rel?.quality ?? '').trim().toUpperCase();
        if (['LEGENDARY', 'LEG', '3', 'MYTHIC', '4'].includes(up)) return 'LEGENDARY';
        if (['EPIC', '2'].includes(up)) return 'EPIC';
        return 'RARE';
    };

    const rarityOrder = { RARE: 1, EPIC: 2, LEGENDARY: 3 };
    const baseRelicList = isAdminActive ? allRelics : unlockedRelics;
    const filteredRelics = baseRelicList
        .filter((rel) => activeRelicFilter === 'ALL' || normalizeRelicRarity(rel) === activeRelicFilter)
        .slice()
        .sort((a, b) => (Boolean(a.unlocked) !== Boolean(b.unlocked) ? (a.unlocked ? -1 : 1) : ((rarityOrder[normalizeRelicRarity(a)] || 9) - (rarityOrder[normalizeRelicRarity(b)] || 9) || (Number(a.index) || 0) - (Number(b.index) || 0))));

    const filterButtonsHtml = [{ id: 'ALL', label: 'All' }, { id: 'RARE', label: 'Rare' }, { id: 'EPIC', label: 'Epic' }, { id: 'LEGENDARY', label: 'Legendary' }].map(({ id, label }) => {
        const active = activeRelicFilter === id;
        const cnt = id === 'ALL' ? baseRelicList.length : baseRelicList.filter((rel) => normalizeRelicRarity(rel) === id).length;
        return `<button type="button" onclick="window.setSlot8RelicFilter('${id}')" style="background:${active ? 'rgba(56,189,248,0.22)' : '#0f172a'};border:1.5px solid ${active ? '#38bdf8' : 'rgba(148,163,184,0.25)'};color:${active ? '#ffffff' : '#94a3b8'};border-radius:9px;padding:6px 13px;font-size:0.76rem;font-weight:900;cursor:pointer;">${label} (${cnt})</button>`;
    }).join('');
    const getRelicFrameFile = (rarity) => rarity === 'LEGENDARY' ? 'relic_FrameLegendary.png' : (rarity === 'EPIC' ? 'relic_FrameEpic.png' : 'relic_FrameRare.png');
    const getRarityTheme = (rarity) => {
        if (rarity === 'LEGENDARY') return { border: '#f59e0b', borderSoft: 'rgba(245, 158, 11, 0.52)', glow: 'rgba(245, 158, 11, 0.22)', badgeBg: 'rgba(245, 158, 11, 0.14)', text: '#fbbf24' };
        if (rarity === 'EPIC') return { border: '#c084fc', borderSoft: 'rgba(192, 132, 252, 0.50)', glow: 'rgba(192, 132, 252, 0.20)', badgeBg: 'rgba(192, 132, 252, 0.14)', text: '#d8b4fe' };
        return { border: '#38bdf8', borderSoft: 'rgba(56, 189, 248, 0.50)', glow: 'rgba(56, 189, 248, 0.20)', badgeBg: 'rgba(56, 189, 248, 0.14)', text: '#7dd3fc' };
    };

    const relicCardsHtml = filteredRelics.length === 0
        ? `<div style="color:#64748b;font-size:0.85rem;font-weight:800;padding:18px;text-align:center;">Geen Relics gevonden voor deze filter.</div>`
        : filteredRelics.map((rel) => {
            const isUnl = Boolean(rel.unlocked);
            const rarity = normalizeRelicRarity(rel);
            const rTheme = getRarityTheme(rarity);
            const name = String(rel.name || `Relic #${rel.index ?? 0}`).trim().replace(/([a-z])([A-Z])/g, '$1 $2');
            const desc = String(rel.description || '');
            const frameFile = getRelicFrameFile(rarity);
            const iconBoxHtml = `<div style="width:54px;height:54px;position:relative;display:flex;align-items:center;justify-content:center;flex-shrink:0;"><img src="assets/relics/${frameFile}" alt="${rarity}" style="width:100%;height:100%;object-fit:contain;display:block;pointer-events:none;filter:${isUnl ? `drop-shadow(0 0 8px ${rTheme.glow})` : 'grayscale(1) opacity(0.45)'};">${!isUnl ? `<img src="assets/ui/general_lock.png" alt="Locked" style="position:absolute;z-index:2;width:20px;height:20px;object-fit:contain;">` : ''}</div>`;
            return `<div style="background:linear-gradient(180deg,#0f172a 0%,#090f1d 100%);border:1.5px solid ${isUnl ? rTheme.borderSoft : 'rgba(100,116,139,0.25)'};border-top:3px solid ${isUnl ? rTheme.border : '#475569'};border-radius:13px;padding:14px 16px;display:flex;flex-direction:column;justify-content:space-between;gap:10px;text-align:left;opacity:${isUnl ? '1' : '0.52'};box-shadow:${isUnl ? `0 8px 24px rgba(0,0,0,0.45), inset 0 1px 0 ${rTheme.glow}` : '0 8px 22px rgba(0,0,0,0.4)'};"><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;"><div style="display:flex;align-items:center;gap:10px;min-width:0;">${iconBoxHtml}<h4 style="margin:0;color:${isUnl ? '#ffffff' : '#94a3b8'};font-size:0.96rem;font-weight:900;line-height:1.25;">${name}</h4></div><span style="background:${isUnl ? rTheme.badgeBg : '#0b1222'};border:1px solid ${isUnl ? rTheme.borderSoft : 'rgba(100,116,139,0.35)'};color:${isUnl ? rTheme.text : '#94a3b8'};font-family:Consolas,monospace;font-size:0.62rem;font-weight:900;padding:2px 8px;border-radius:999px;flex-shrink:0;">${rarity}</span></div><div style="background:#0b1222;border:1px solid ${isUnl ? rTheme.borderSoft : 'rgba(148,163,184,0.16)'};border-radius:9px;padding:8px 11px;color:${isUnl ? rTheme.text : '#64748b'};font-size:0.8rem;font-weight:800;line-height:1.35;">${desc}</div></div>`;
        }).join('');

    const relicsBodyHtml = `<div style="display:flex;flex-direction:column;gap:14px;"><div style="background:rgba(11,18,34,0.88);border:1.5px solid rgba(56,189,248,0.25);border-radius:12px;padding:12px 16px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;text-align:left;"><div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;">${filterButtonsHtml}</div><div style="font-family:Consolas,monospace;font-size:0.8rem;font-weight:900;color:#94a3b8;">Unlocked Relics: <strong style="color:#38bdf8;">${unlockedRelics.length}/${allRelics.length}</strong></div></div><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(275px,1fr));gap:12px;">${relicCardsHtml}</div></div>`;

    const activeTab = window.__S8_TAB || 'themes';
    return `<div style="width:100%;max-height:calc(100vh - 115px);box-sizing:border-box;background:linear-gradient(180deg,rgba(15,23,42,0.92),rgba(11,18,34,0.94));border:1px solid rgba(56,189,248,0.35);border-top:3px solid #38bdf8;border-radius:18px;padding:clamp(18px,2.4vw,26px);box-shadow:0 22px 55px rgba(0,0,0,0.65);display:flex;flex-direction:column;gap:14px;overflow:hidden;"><div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;padding-bottom:12px;border-bottom:1px solid rgba(148,163,184,0.14);text-align:left;flex-shrink:0;"><div style="display:flex;align-items:center;gap:12px;">${svgs?.SVG_TOWER || ''}<div><div style="color:#38bdf8;font-size:0.7rem;font-weight:800;letter-spacing:1.3px;text-transform:uppercase;">Tower Dashboard &bull;</div><h2 style="color:#ffffff;font-size:1.5rem;font-weight:900;margin:0;">Themes &amp; Relics</h2></div></div></div><div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;flex-shrink:0;"><button type="button" onclick="window.setSlot8SubTab('themes')" style="background:${activeTab === 'themes' ? 'rgba(56,189,248,0.2)' : '#0f172a'};border:1.5px solid ${activeTab === 'themes' ? '#38bdf8' : 'rgba(148,163,184,0.25)'};color:${activeTab === 'themes' ? '#ffffff' : '#94a3b8'};border-radius:9px;padding:7px 16px;font-size:0.8rem;font-weight:900;cursor:pointer;">Themes (${totalUnlockedThemes}/${totalAllThemes})</button><button type="button" onclick="window.setSlot8SubTab('relics')" style="background:${activeTab === 'relics' ? 'rgba(56,189,248,0.2)' : '#0f172a'};border:1.5px solid ${activeTab === 'relics' ? '#38bdf8' : 'rgba(148,163,184,0.25)'};color:${activeTab === 'relics' ? '#ffffff' : '#94a3b8'};border-radius:9px;padding:7px 16px;font-size:0.8rem;font-weight:900;cursor:pointer;">Relics (${unlockedRelics.length}/${allRelics.length})</button></div><div style="flex:1;min-height:0;overflow-y:auto;padding-right:6px;padding-bottom:32px;display:flex;flex-direction:column;">${activeTab === 'themes' ? themesBodyHtml : relicsBodyHtml}</div></div>`;
}
window.TOWER_PAGES = window.TOWER_PAGES || {};
window.TOWER_PAGES.slot8 = renderThemesAndRelicsPage;
