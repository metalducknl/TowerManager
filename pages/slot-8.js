window.TOWER_PAGES = window.TOWER_PAGES || {};

if (!window.__THEMES_RELICS_ADMIN_HOOKED) {
    window.__THEMES_RELICS_ADMIN_HOOKED = true;
    let lastAdm = Boolean(window.__ADMIN_MODE_ENABLED);
    setInterval(() => {
        if (typeof ACTIVE_SLOT === 'undefined' || Number(ACTIVE_SLOT) !== 8) return;
        const cur = Boolean(window.__ADMIN_MODE_ENABLED);
        if (cur !== lastAdm) {
            lastAdm = cur;
            if (typeof renderActivePage === 'function') renderActivePage(8);
        }
    }, 250);
}

window.TOWER_PAGES.slot8 = function renderThemesAndRelicsPage({ raw, fullData, svgs, devMode }) {
    const r = fullData?.fullRawPlayerData || raw || {};
    const sdk = fullData?.sdk || {};
    const themesSdk = sdk.themes || {};
    const relicsSdk = sdk.relics || {};

    if (!window.__S8_TAB) window.__S8_TAB = 'themes';
    if (!window.__S8_RELIC_FILTER) window.__S8_RELIC_FILTER = 'ALL';

    window.setSlot8SubTab = (tab) => {
        window.__S8_TAB = tab || 'themes';
        if (typeof renderActivePage === 'function' && Number(ACTIVE_SLOT) === 8) renderActivePage(8);
    };
    window.setSlot8RelicFilter = (flt) => {
        window.__S8_RELIC_FILTER = flt || 'ALL';
        if (typeof renderActivePage === 'function' && Number(ACTIVE_SLOT) === 8) renderActivePage(8);
    };

    const isAdminActive = Boolean(devMode || window.__ADMIN_MODE_ENABLED);
    const towerSkins = Array.isArray(themesSdk.towerSkins) ? themesSdk.towerSkins : [];
    const backgrounds = Array.isArray(themesSdk.backgrounds) ? themesSdk.backgrounds : [];
    const songs = Array.isArray(themesSdk.songs) ? themesSdk.songs : [];
    const menuSkins = Array.isArray(themesSdk.menuSkins) ? themesSdk.menuSkins : [];

    const unlockedTowerSkins = towerSkins.filter((x) => x && x.unlocked);
    const unlockedBackgrounds = backgrounds.filter((x) => x && x.unlocked);
    const unlockedSongs = songs.filter((x) => x && x.unlocked);
    const unlockedMenuSkins = menuSkins.filter((x) => x && x.unlocked);

    const totalUnlockedThemes = unlockedTowerSkins.length + unlockedBackgrounds.length + unlockedSongs.length + unlockedMenuSkins.length;
    const totalAllThemes = towerSkins.length + backgrounds.length + songs.length + menuSkins.length;

    const themeCoinBonusPct = Number(
        themesSdk.totalCoinBonusPercent
        ?? themesSdk.coinBonusPercent
        ?? (unlockedTowerSkins.length * 0.4 + unlockedBackgrounds.length * 0.8 + unlockedSongs.length * 0.6)
    );

    const renderThemeCategorySection = (title, itemsList, selectedIndex) => {
        const visibleItems = isAdminActive ? itemsList : itemsList.filter((it) => it && it.unlocked);
        const unlockedCount = itemsList.filter((it) => it && it.unlocked).length;

        const cardsHtml = visibleItems.length === 0
            ? `<div style="color:#64748b;font-size:0.8rem;font-weight:700;padding:8px 0;">Nog geen items ontgrendeld in deze categorie.</div>`
            : visibleItems.map((it) => {
                const isUnl = Boolean(it.unlocked);
                const isEq = Boolean(it.selected) || (selectedIndex !== undefined && Number(it.index) === Number(selectedIndex));
                const label = String(it.name || it.label || `Item #${it.index ?? 0}`);
                return `<div style="background:${isEq ? 'rgba(56,189,248,0.16)' : '#0b1222'};border:1.5px solid ${isEq ? '#38bdf8' : (isUnl ? 'rgba(56,189,248,0.28)' : 'rgba(100,116,139,0.25)')};border-radius:11px;padding:10px 14px;display:flex;align-items:center;justify-content:space-between;gap:10px;opacity:${isUnl ? '1' : '0.5'};">
                    <div style="display:flex;align-items:center;gap:8px;min-width:0;">
                        ${!isUnl ? `<img src="assets/ui/general_lock.png" alt="Locked" style="width:15px;height:15px;object-fit:contain;flex-shrink:0;">` : ''}
                        <span style="color:${isUnl ? '#ffffff' : '#94a3b8'};font-size:0.84rem;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${label}</span>
                    </div>
                    ${isEq
                        ? `<span style="background:#38bdf8;color:#050811;font-family:Consolas,monospace;font-size:0.62rem;font-weight:900;padding:2px 8px;border-radius:999px;flex-shrink:0;">EQUIPPED</span>`
                        : (isUnl
                            ? `<span style="color:#38bdf8;font-family:Consolas,monospace;font-size:0.68rem;font-weight:800;flex-shrink:0;">UNLOCKED</span>`
                            : `<span style="color:#64748b;font-family:Consolas,monospace;font-size:0.68rem;font-weight:800;flex-shrink:0;">LOCKED</span>`)}
                </div>`;
            }).join('');

        return `<div style="background:rgba(11,18,34,0.88);border:1.5px solid rgba(56,189,248,0.25);border-radius:14px;padding:16px 18px;display:flex;flex-direction:column;gap:12px;text-align:left;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;border-bottom:1px solid rgba(148,163,184,0.12);padding-bottom:8px;">
                <span style="color:#ffffff;font-size:0.96rem;font-weight:900;">${title}</span>
                <span style="font-family:Consolas,monospace;font-size:0.78rem;font-weight:900;color:#38bdf8;">${unlockedCount}/${itemsList.length}</span>
            </div>
            <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:9px;">
                ${cardsHtml}
            </div>
        </div>`;
    };
    const themesBodyHtml = `<div style="display:flex;flex-direction:column;gap:14px;">
        <div style="background:rgba(11,18,34,0.88);border:1.5px solid rgba(56,189,248,0.25);border-radius:12px;padding:12px 16px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;font-family:Consolas,monospace;font-size:0.8rem;font-weight:900;">
            <span style="color:#94a3b8;">Unlocked Themes: <strong style="color:#38bdf8;">${totalUnlockedThemes}/${totalAllThemes}</strong></span>
            <span style="color:#94a3b8;">Tower Skins: <strong style="color:#38bdf8;">${unlockedTowerSkins.length}/${towerSkins.length}</strong></span>
            <span style="color:#94a3b8;">Backgrounds: <strong style="color:#38bdf8;">${unlockedBackgrounds.length}/${backgrounds.length}</strong></span>
            <span style="color:#94a3b8;">Songs: <strong style="color:#38bdf8;">${unlockedSongs.length}/${songs.length}</strong></span>
            <span style="color:#94a3b8;">Total Theme Coin Bonus: <strong style="color:#38bdf8;">+${themeCoinBonusPct.toFixed(1)}%</strong></span>
        </div>
        ${renderThemeCategorySection('Tower Skins', towerSkins, themesSdk.selectedTowerSkin)}
        ${renderThemeCategorySection('Backgrounds', backgrounds, themesSdk.selectedBackground)}
        ${renderThemeCategorySection('Songs', songs, themesSdk.selectedSong)}
        ${menuSkins.length > 0 ? renderThemeCategorySection('Menu Skins', menuSkins, themesSdk.selectedMenuSkin) : ''}
    </div>`;

    const LATEST_RELIC_CATALOG = {
        321: { name: 'Elite Fractal', rarity: 'RARE', description: 'Increase ultimate damage by 1%' },
        322: { name: 'Chained Hex', rarity: 'EPIC', description: 'Increase damage / meter by 5%' },
        323: { name: 'Fractal Core', rarity: 'EPIC', description: 'Increase orb speed by 5%' },
        324: { name: 'Cave Map', rarity: 'RARE', description: 'Increase health regen by 2%' },
        325: { name: 'Treasure Guardian', rarity: 'EPIC', description: 'Increase critical chance by 2%' },
        326: { name: 'Rain Gauge', rarity: 'RARE', description: 'Increase free attack upgrade by 1%' },
        327: { name: 'Changing Winds', rarity: 'RARE', description: 'Increase knockback force by 2%' },
        328: { name: 'Thunder Strike', rarity: 'EPIC', description: 'Increase thorns by 2%' },
        329: { name: 'Weather Talisman', rarity: 'EPIC', description: 'Increase attack speed by 2%' },
        330: { name: 'Wolf Paw', rarity: 'RARE', description: 'Increases Defense Absolute by 2%' },
        331: { name: 'Fang Amulet', rarity: 'RARE', description: 'Increase free defense upgrade by 1%' },
        332: { name: 'Midnight Forest', rarity: 'EPIC', description: 'Increase free utility upgrade by 2%' },
        333: { name: 'Lycan Essence', rarity: 'EPIC', description: 'Increase critical chance by 2%' },
        334: { name: 'Turkey', rarity: 'EPIC', description: 'Increase free attack upgrade by 2%' },
        335: { name: 'Season 13 Relic', rarity: 'RARE', description: 'Season 13 Guild / Event Relic' }
    };

    const rawRelics = Array.isArray(relicsSdk.relics) ? relicsSdk.relics : [];
    const allRelics = rawRelics.map((rel) => {
        if (!rel) return rel;
        const rawStr = String(rel.name || '').trim();
        const matchNum = rawStr.match(/(\d+)/);
        const resolvedId = LATEST_RELIC_CATALOG[Number(rel.index)] ? Number(rel.index) : (matchNum ? Number(matchNum[1]) : NaN);
        const extra = LATEST_RELIC_CATALOG[resolvedId];
        if (!extra) return rel;
        return {
            ...rel,
            name: extra.name,
            rarity: extra.rarity,
            description: String(rel.description || '').trim() || extra.description
        };
    });
    const unlockedRelics = allRelics.filter((rel) => rel && rel.unlocked);
    const activeRelicFilter = window.__S8_RELIC_FILTER || 'ALL';
    const normalizeRelicRarity = (rel) => {
        const rawR = rel?.rarity ?? rel?.tier ?? rel?.grade ?? rel?.quality ?? '';
        const up = String(rawR).trim().toUpperCase();
        if (up === 'LEGENDARY' || up === 'LEG' || up === '3' || up === 'MYTHIC' || up === '4') return 'LEGENDARY';
        if (up === 'EPIC' || up === '2') return 'EPIC';
        if (up === 'RARE' || up === '1' || up === '0' || up === 'COMMON') return 'RARE';

        const desc = String(rel?.description || '').toLowerCase();
        const m = desc.match(/by\s+(\d+(?:\.\d+)?)\s*(%|m)?/i);
        if (m) {
            const val = parseFloat(m.at(1)) || 0;
            const unit = m.at(2) || '';
            if (desc.includes('lab speed')) {
                if (val >= 5) return 'LEGENDARY';
                if (val >= 3) return 'EPIC';
                return 'RARE';
            }
            if (unit === 'm') {
                if (val >= 4) return 'LEGENDARY';
                if (val >= 2) return 'EPIC';
                return 'RARE';
            }
            if (val >= 8) return 'LEGENDARY';
            if (val >= 4) return 'EPIC';
            return 'RARE';
        }
        return 'RARE';
    };

    const rarityOrder = { RARE: 1, EPIC: 2, LEGENDARY: 3 };
    const baseRelicList = isAdminActive ? allRelics : unlockedRelics;
    const filteredRelics = baseRelicList
        .filter((rel) => {
            if (activeRelicFilter === 'ALL') return true;
            return normalizeRelicRarity(rel) === activeRelicFilter;
        })
        .slice()
        .sort((a, b) => {
            if (Boolean(a.unlocked) !== Boolean(b.unlocked)) return a.unlocked ? -1 : 1;
            const ra = rarityOrder[normalizeRelicRarity(a)] || 9;
            const rb = rarityOrder[normalizeRelicRarity(b)] || 9;
            if (ra !== rb) return ra - rb;
            return (Number(a.index) || 0) - (Number(b.index) || 0);
        });

    const filterButtonsHtml = [
        { id: 'ALL', label: 'All' },
        { id: 'RARE', label: 'Rare' },
        { id: 'EPIC', label: 'Epic' },
        { id: 'LEGENDARY', label: 'Legendary' }
    ].map(({ id, label }) => {
        const active = activeRelicFilter === id;
        const cnt = id === 'ALL'
            ? baseRelicList.length
            : baseRelicList.filter((rel) => normalizeRelicRarity(rel) === id).length;
        return `<button type="button" onclick="window.setSlot8RelicFilter('${id}')" style="background:${active ? 'rgba(56,189,248,0.22)' : '#0f172a'};border:1.5px solid ${active ? '#38bdf8' : 'rgba(148,163,184,0.25)'};color:${active ? '#ffffff' : '#94a3b8'};border-radius:9px;padding:6px 13px;font-size:0.76rem;font-weight:900;cursor:pointer;">
            ${label} (${cnt})
        </button>`;
    }).join('');

    const getRelicFrameFile = (rarity) => {
        if (rarity === 'LEGENDARY') return 'relic_FrameLegendary.png';
        if (rarity === 'EPIC') return 'relic_FrameEpic.png';
        return 'relic_FrameRare.png';
    };

    const getRarityTheme = (rarity) => {
        if (rarity === 'LEGENDARY') {
            return {
                border: '#f59e0b',
                borderSoft: 'rgba(245, 158, 11, 0.52)',
                glow: 'rgba(245, 158, 11, 0.22)',
                badgeBg: 'rgba(245, 158, 11, 0.14)',
                text: '#fbbf24'
            };
        }
        if (rarity === 'EPIC') {
            return {
                border: '#c084fc',
                borderSoft: 'rgba(192, 132, 252, 0.50)',
                glow: 'rgba(192, 132, 252, 0.20)',
                badgeBg: 'rgba(192, 132, 252, 0.14)',
                text: '#d8b4fe'
            };
        }
        return {
            border: '#38bdf8',
            borderSoft: 'rgba(56, 189, 248, 0.50)',
            glow: 'rgba(56, 189, 248, 0.20)',
            badgeBg: 'rgba(56, 189, 248, 0.14)',
            text: '#7dd3fc'
        };
    };
    const relicCardsHtml = filteredRelics.length === 0
        ? `<div style="color:#64748b;font-size:0.85rem;font-weight:800;padding:18px;text-align:center;">Geen Relics gevonden voor deze filter.</div>`
        : filteredRelics.map((rel) => {
            const isUnl = Boolean(rel.unlocked);
            const rarity = normalizeRelicRarity(rel);
            const rTheme = getRarityTheme(rarity);
            const rawName = String(rel.name || `Relic #${rel.index ?? 0}`).trim();
            const name = rawName.replace(/([a-z])([A-Z])/g, '$1 $2');
            const desc = String(rel.description || '');
            const frameFile = getRelicFrameFile(rarity);

            const iconBoxHtml = `<div style="width:54px;height:54px;position:relative;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                <img src="assets/relics/${frameFile}" alt="${rarity}" style="width:100%;height:100%;object-fit:contain;display:block;pointer-events:none;filter:${isUnl ? `drop-shadow(0 0 8px ${rTheme.glow})` : 'grayscale(1) opacity(0.45)'};">
                ${!isUnl ? `<img src="assets/ui/general_lock.png" alt="Locked" style="position:absolute;z-index:2;width:20px;height:20px;object-fit:contain;">` : ''}
            </div>`;

            return `<div style="background:linear-gradient(180deg,#0f172a 0%,#090f1d 100%);border:1.5px solid ${isUnl ? rTheme.borderSoft : 'rgba(100,116,139,0.25)'};border-top:3px solid ${isUnl ? rTheme.border : '#475569'};border-radius:13px;padding:14px 16px;display:flex;flex-direction:column;justify-content:space-between;gap:10px;text-align:left;opacity:${isUnl ? '1' : '0.52'};box-shadow:${isUnl ? `0 8px 24px rgba(0,0,0,0.45), inset 0 1px 0 ${rTheme.glow}` : '0 8px 22px rgba(0,0,0,0.4)'};">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
                    <div style="display:flex;align-items:center;gap:10px;min-width:0;">
                        ${iconBoxHtml}
                        <h4 style="margin:0;color:${isUnl ? '#ffffff' : '#94a3b8'};font-size:0.96rem;font-weight:900;line-height:1.25;">${name}</h4>
                    </div>
                    <span style="background:${isUnl ? rTheme.badgeBg : '#0b1222'};border:1px solid ${isUnl ? rTheme.borderSoft : 'rgba(100,116,139,0.35)'};color:${isUnl ? rTheme.text : '#94a3b8'};font-family:Consolas,monospace;font-size:0.62rem;font-weight:900;padding:2px 8px;border-radius:999px;flex-shrink:0;">${rarity}</span>
                </div>
                <div style="background:#0b1222;border:1px solid ${isUnl ? rTheme.borderSoft : 'rgba(148,163,184,0.16)'};border-radius:9px;padding:8px 11px;color:${isUnl ? rTheme.text : '#64748b'};font-size:0.8rem;font-weight:800;line-height:1.35;">
                    ${desc}
                </div>
            </div>`;
        }).join('');

    const relicsBodyHtml = `<div style="display:flex;flex-direction:column;gap:14px;">
        <div style="background:rgba(11,18,34,0.88);border:1.5px solid rgba(56,189,248,0.25);border-radius:12px;padding:12px 16px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;text-align:left;">
            <div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;">${filterButtonsHtml}</div>
            <div style="font-family:Consolas,monospace;font-size:0.8rem;font-weight:900;color:#94a3b8;">Unlocked Relics: <strong style="color:#38bdf8;">${unlockedRelics.length}/${allRelics.length}</strong></div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(275px,1fr));gap:12px;">
            ${relicCardsHtml}
        </div>
    </div>`;

    const activeTab = window.__S8_TAB || 'themes';

    return `<div style="width:100%;max-height:calc(100vh - 115px);box-sizing:border-box;background:linear-gradient(180deg,rgba(15,23,42,0.92),rgba(11,18,34,0.94));border:1px solid rgba(56,189,248,0.35);border-top:3px solid #38bdf8;border-radius:18px;padding:clamp(18px,2.4vw,26px);box-shadow:0 22px 55px rgba(0,0,0,0.65);display:flex;flex-direction:column;gap:14px;overflow:hidden;">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;padding-bottom:12px;border-bottom:1px solid rgba(148,163,184,0.14);text-align:left;flex-shrink:0;">
            <div style="display:flex;align-items:center;gap:12px;">
                ${svgs?.SVG_TOWER || ''}
                <div>
                    <div style="color:#38bdf8;font-size:0.7rem;font-weight:800;letter-spacing:1.3px;text-transform:uppercase;">Tower Dashboard &bull;</div>
                    <h2 style="color:#ffffff;font-size:1.5rem;font-weight:900;margin:0;">Themes &amp; Relics</h2>
                </div>
            </div>
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;flex-shrink:0;">
            <button type="button" onclick="window.setSlot8SubTab('themes')" style="background:${activeTab === 'themes' ? 'rgba(56,189,248,0.2)' : '#0f172a'};border:1.5px solid ${activeTab === 'themes' ? '#38bdf8' : 'rgba(148,163,184,0.25)'};color:${activeTab === 'themes' ? '#ffffff' : '#94a3b8'};border-radius:9px;padding:7px 16px;font-size:0.8rem;font-weight:900;cursor:pointer;">Themes (${totalUnlockedThemes}/${totalAllThemes})</button>
            <button type="button" onclick="window.setSlot8SubTab('relics')" style="background:${activeTab === 'relics' ? 'rgba(56,189,248,0.2)' : '#0f172a'};border:1.5px solid ${activeTab === 'relics' ? '#38bdf8' : 'rgba(148,163,184,0.25)'};color:${activeTab === 'relics' ? '#ffffff' : '#94a3b8'};border-radius:9px;padding:7px 16px;font-size:0.8rem;font-weight:900;cursor:pointer;">Relics (${unlockedRelics.length}/${allRelics.length})</button>
        </div>
        <div style="flex:1;min-height:0;overflow-y:auto;padding-right:6px;padding-bottom:32px;display:flex;flex-direction:column;">
            ${activeTab === 'themes' ? themesBodyHtml : relicsBodyHtml}
        </div>
    </div>`;
};
