window.TOWER_PAGES = window.TOWER_PAGES || {};

window.TOWER_PAGES.slot3 = function renderLabsPage({ fullData, svgs }) {
    const sdk = fullData?.sdk || {};
    const labsData = sdk.labs || {};
    const rawList = Array.isArray(labsData.researches) ? labsData.researches : [];
    const allLabs = rawList.filter(l => l && l.displayName && String(l.displayName).trim() !== '');
    const activeQueue = Array.isArray(labsData.activeQueue) ? labsData.activeQueue : [];
    const favSet = new Set([
        ...(Array.isArray(labsData.favoriteLabs) ? labsData.favoriteLabs.map(x => String(x).toLowerCase()) : []),
        ...(Array.isArray(sdk.favoriteLabSlugs) ? sdk.favoriteLabSlugs.map(x => String(x).toLowerCase()) : [])
    ]);

    window.__S3_CAT = window.__S3_CAT || 'All';
    window.__S3_QUERY = window.__S3_QUERY ?? '';

    const activeResearchMap = new Map();
    activeQueue.forEach(q => {
        if (q && q.active && Number.isInteger(Number(q.researchInt))) {
            activeResearchMap.set(Number(q.researchInt), q);
        }
    });

    const isFavorite = (l) => favSet.has(String(l.slug || '').toLowerCase()) || favSet.has(String(l.displayName || '').toLowerCase()) || favSet.has(String(l.index));

    const getDisplayLevels = (l) => {
        const rawLv = Math.max(0, Number(l?.level) || 0);
        const rawMax = Math.max(0, Number(l?.maxLevel) || 0);
        const isMastery = String(l?.category || '').toLowerCase() === 'card masteries';
        const maxLv = (isMastery && rawMax === 10) ? 9 : rawMax;
        const lv = maxLv > 0 ? Math.min(rawLv, maxLv) : rawLv;
        const maxed = Boolean(l?.isMaxed) || (maxLv > 0 && lv >= maxLv);
        const pct = maxed ? 100 : (maxLv > 0 ? Math.min(100, Math.round((lv / maxLv) * 100)) : 0);
        return { lv, maxLv, maxed, pct };
    };

    const formatDuration = (sec) => {
        const s = Math.max(0, Math.floor(Number(sec) || 0));
        if (!s) return '0s';
        const d = Math.floor(s / 86400);
        const h = Math.floor((s % 86400) / 3600);
        const m = Math.floor((s % 3600) / 60);
        if (d > 0) return `${d}d ${h}h`;
        if (h > 0) return `${h}h ${m}m`;
        return `${m}m ${s % 60}s`;
    };

    const getLabTheme = (l) => {
        const { lv, maxed } = getDisplayLevels(l);
        return {
            border: lv > 0 ? 'rgba(56,189,248,0.38)' : 'rgba(148,163,184,0.22)',
            accent: maxed ? '#FFB51E' : (lv > 0 ? '#38bdf8' : '#64748b')
        };
    };
    const CAT_ORDER = ['All', 'Favorites', 'Main', 'Attack', 'Defense', 'Utility', 'Ultimate Weapon', 'Cards', 'Perks', 'Bots', 'Enemies', 'Modules', 'Card Masteries', 'Battle Conditions'];
    const presentCats = new Set(allLabs.map(l => l.category).filter(Boolean));
    const categories = CAT_ORDER.filter(c => c === 'All' || c === 'Favorites' || presentCats.has(c));

    window.setLabCategory = (cat) => {
        window.__S3_CAT = cat;
        if (typeof renderActivePage === 'function') renderActivePage(3);
    };

    window.setLabSearch = (val) => {
        window.__S3_QUERY = val;
        if (typeof renderActivePage === 'function') renderActivePage(3);
    };

    window.closeLabInspect = () => { const ov = document.getElementById('labInspectOverlay'); if (ov) ov.remove(); };

    window.openLabInspect = (idx) => {
        window.closeLabInspect();
        const lab = allLabs.find(l => Number(l.index) === Number(idx));
        if (!lab) return;

        const { lv, maxLv, maxed, pct } = getDisplayLevels(lab);
        const theme = getLabTheme(lab);
        const qInfo = activeResearchMap.get(Number(lab.index));
        const fav = isFavorite(lab);

        const overlay = document.createElement('div');
        overlay.id = 'labInspectOverlay';
        overlay.onclick = (e) => { if (e.target === overlay) window.closeLabInspect(); };
        overlay.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(4,5,10,0.82);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:20px;';

        overlay.innerHTML = `<div style="width:100%;max-width:480px;background:linear-gradient(180deg,rgba(14,30,52,0.98),rgba(7,11,22,0.99));border:1.5px solid rgba(56,189,248,0.45);box-shadow:0 24px 60px rgba(0,0,0,0.85);border-radius:16px;overflow:hidden;display:flex;flex-direction:column;">
            <div style="background:linear-gradient(180deg,rgba(12,20,38,0.98),rgba(30,48,78,0.88));border-bottom:1px solid rgba(56,189,248,0.3);padding:14px 18px;display:flex;justify-content:space-between;align-items:center;">
                <span style="color:#ffffff;font-size:1.15rem;font-weight:900;">${fav ? '<span style="color:#facc15;">★</span> ' : ''}${lab.displayName}</span>
                <span style="color:#38bdf8;font-size:0.74rem;font-weight:900;text-transform:uppercase;letter-spacing:0.8px;">${lab.category || 'Lab'}</span>
            </div>
            <div style="padding:16px 18px;display:flex;flex-direction:column;gap:10px;text-align:left;">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                    <span style="color:#94a3b8;font-size:0.82rem;font-weight:700;">Level Progress</span>
                    <span style="color:#ffffff;font-size:1rem;font-weight:900;font-family:Consolas,monospace;">Lv. ${lv} / ${maxLv || '∞'} (${pct}%)</span>
                </div>
                <div style="width:100%;height:10px;background:rgba(15,23,42,0.95);border:1px solid rgba(148,163,184,0.28);border-radius:999px;overflow:hidden;">
                    <div style="width:${pct}%;height:100%;background:${theme.accent};"></div>
                </div>
                <div style="background:rgba(8,13,26,0.9);border:1px solid rgba(56,189,248,0.28);border-radius:10px;padding:10px 14px;display:flex;justify-content:space-between;font-size:0.86rem;">
                    <span style="color:#94a3b8;font-weight:700;">Status</span>
                    <span style="color:${theme.accent};font-weight:900;font-family:Consolas,monospace;">${maxed ? 'MAXED' : (qInfo ? `ACTIVE (${qInfo.speedUp || 1}x Speed)` : (lv > 0 ? 'IN PROGRESS' : 'NOT STARTED'))}</span>
                </div>
                <div style="background:rgba(8,13,26,0.9);border:1px solid rgba(56,189,248,0.28);border-radius:10px;padding:10px 14px;display:flex;justify-content:space-between;font-size:0.86rem;">
                    <span style="color:#94a3b8;font-weight:700;">Step Progress / Remaining</span>
                    <span style="color:#ffffff;font-weight:900;font-family:Consolas,monospace;">${Math.round(Number(lab.percentComplete) || 0)}% &bull; ${Number(lab.remainingSeconds) > 0 ? formatDuration(lab.remainingSeconds) : 'Idle'}</span>
                </div>
            </div>
            <div style="background:rgba(8,13,26,0.98);border-top:1px solid rgba(255,255,255,0.14);padding:9px;text-align:center;color:#64748b;font-size:0.75rem;font-weight:800;">Click outside to close</div>
        </div>`;
        document.body.appendChild(overlay);
    };
    const queryLower = String(window.__S3_QUERY || '').trim().toLowerCase();
    const filteredLabs = allLabs
        .filter(l => {
            if (window.__S3_CAT === 'Favorites' && !isFavorite(l)) return false;
            if (window.__S3_CAT !== 'All' && window.__S3_CAT !== 'Favorites' && l.category !== window.__S3_CAT) return false;
            if (queryLower && !String(l.displayName || '').toLowerCase().includes(queryLower) && !String(l.category || '').toLowerCase().includes(queryLower)) return false;
            return true;
        })
        .sort((a, b) => {
            const aActive = Number(a.level) > 0 || activeResearchMap.has(Number(a.index)) ? 1 : 0;
            const bActive = Number(b.level) > 0 || activeResearchMap.has(Number(b.index)) ? 1 : 0;
            if (aActive !== bActive) return bActive - aActive;
            return Number(a.index) - Number(b.index);
        });

    const labsRowsHtml = filteredLabs.map((l) => {
        const { lv, maxLv, maxed, pct } = getDisplayLevels(l);
        const theme = getLabTheme(l);
        const qInfo = activeResearchMap.get(Number(l.index));
        const fav = isFavorite(l);
        const rightText = maxed ? 'MAX' : `${lv} / ${maxLv || '∞'}`;

        return `<div onclick="window.openLabInspect(${Number(l.index)})" style="width:100%;background:linear-gradient(90deg,rgba(12,20,38,0.96) 0%,rgba(8,13,26,0.98) 100%);border:1.5px solid ${theme.border};border-radius:10px;padding:10px 14px;display:flex;align-items:center;justify-content:space-between;gap:12px;opacity:${lv > 0 || qInfo ? '1' : '0.48'};cursor:pointer;box-sizing:border-box;">
            <div style="display:flex;align-items:center;gap:10px;min-width:0;flex:1;">
                <span style="color:${fav ? '#facc15' : 'rgba(148,163,184,0.28)'};font-size:0.9rem;flex-shrink:0;">★</span>
                <div style="min-width:0;text-align:left;">
                    <div style="color:#ffffff;font-size:0.86rem;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${l.displayName}</div>
                    <div style="color:#64748b;font-size:0.65rem;font-weight:800;text-transform:uppercase;letter-spacing:0.6px;">${l.category || 'Lab'}${qInfo ? ` &bull; <span style="color:#38bdf8;">${qInfo.speedUp || 1}x RESEARCHING</span>` : ''}</div>
                </div>
            </div>
            <div style="display:flex;align-items:center;gap:12px;flex-shrink:0;">
                <div style="width:115px;height:7px;background:rgba(15,23,42,0.95);border-radius:999px;overflow:hidden;border:1px solid rgba(148,163,184,0.22);">
                    <div style="width:${pct}%;height:100%;background:${theme.accent};"></div>
                </div>
                <div style="min-width:74px;text-align:right;color:${maxed ? '#FFB51E' : '#ffffff'};font-size:0.84rem;font-weight:900;font-family:Consolas,monospace;">
                    ${rightText}
                </div>
            </div>
        </div>`;
    }).join('');

    const catPillsHtml = categories.map(cat => {
        const active = window.__S3_CAT === cat;
        return `<button type="button" onclick="window.setLabCategory('${cat.replace(/'/g, "\\'")}')" style="background:${active ? 'rgba(56,189,248,0.24)' : 'rgba(15,23,42,0.85)'};color:${active ? '#ffffff' : '#94a3b8'};border:1px solid ${active ? '#38bdf8' : 'rgba(148,163,184,0.24)'};padding:5px 11px;border-radius:8px;font-size:0.72rem;font-weight:800;cursor:pointer;white-space:nowrap;">${cat === 'Favorites' ? '★ Favorites' : cat}</button>`;
    }).join('');

    return `<div style="background:linear-gradient(180deg,rgba(15,23,42,0.92),rgba(7,11,22,0.96));border:1px solid rgba(56,189,248,0.35);border-top:3px solid #38bdf8;border-radius:18px;padding:clamp(18px,2.4vw,26px);box-shadow:0 22px 55px rgba(0,0,0,0.72);display:flex;flex-direction:column;gap:12px;">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;padding-bottom:12px;border-bottom:1px solid rgba(148,163,184,0.14);flex-shrink:0;text-align:left;">
            <div style="display:flex;align-items:center;gap:12px;">
                ${svgs?.SVG_TOWER || ''}
                <div>
                    <div style="color:#38bdf8;font-size:0.7rem;font-weight:800;letter-spacing:1.3px;text-transform:uppercase;">Tower Dashboard &bull;</div>
                    <h2 style="color:#ffffff;font-size:1.5rem;font-weight:900;">Labs</h2>
                </div>
            </div>
            <input type="text" value="${String(window.__S3_QUERY || '').replace(/"/g, '&quot;')}" onchange="window.setLabSearch(this.value)" placeholder="Search labs..." style="background:rgba(8,13,26,0.92);border:1px solid rgba(56,189,248,0.35);border-radius:9px;padding:7px 12px;color:#ffffff;font-size:0.8rem;outline:none;min-width:190px;">
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;flex-shrink:0;">${catPillsHtml}</div>
        <div style="flex:1;min-height:0;overflow-y:auto;padding-right:6px;">
            <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 12px;width:100%;">
                ${labsRowsHtml}
            </div>
        </div>
    </div>`;
};
