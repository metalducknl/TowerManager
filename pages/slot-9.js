function renderVaultAndHarmonyPage({ raw, fullData, svgs, devMode }) {
    const r = fullData?.fullRawPlayerData || raw || {};
    const sdk = fullData?.sdk || {};
    const vaultSdk = sdk.vault || {};

    if (!window.__S9_TAB) window.__S9_TAB = 'power';
    if (!window.__S9_STATUS_FILTER) window.__S9_STATUS_FILTER = 'ALL';
    if (window.__S9_QUERY === undefined) window.__S9_QUERY = '';

    window.setSlot9Tab = (tab) => {
        window.__S9_TAB = tab || 'power';
        if (typeof renderActivePage === 'function' && Number(ACTIVE_SLOT) === 9) renderActivePage(9);
    };
    window.setSlot9StatusFilter = (flt) => {
        window.__S9_STATUS_FILTER = flt || 'ALL';
        if (typeof renderActivePage === 'function' && Number(ACTIVE_SLOT) === 9) renderActivePage(9);
    };
    window.setSlot9Query = (q) => {
        window.__S9_QUERY = String(q || '');
        if (typeof renderActivePage === 'function' && Number(ACTIVE_SLOT) === 9) renderActivePage(9);
    };

    const currentKeys = Number(vaultSdk.keys ?? r.Keys ?? 0);
    const totalKeysEarned = Number(vaultSdk.totalKeysEarned ?? r.TotalKeysEarned ?? 0);

    const rawPowerNodes = Array.isArray(vaultSdk.powerNodes) ? vaultSdk.powerNodes : [];
    const rawHarmonyNodes = Array.isArray(vaultSdk.harmonyNodes) ? vaultSdk.harmonyNodes : [];

    const powerNodes = rawPowerNodes.filter((n) => n && (n.name || n.id)).map((n, idx) => ({
        index: Number(n.saveIndex ?? idx),
        id: String(n.id || `power_${idx}`),
        name: String(n.name || n.id || `Power Node #${idx + 1}`),
        level: Math.max(0, Number(n.level) || 0),
        maxLevel: Math.max(1, Number(n.maxLevel) || (n.unlocked ? Math.max(1, Number(n.level) || 1) : 1)),
        unlocked: Boolean(n.unlocked || Number(n.level) > 0),
        tree: 'power'
    }));

    const harmonyNodes = rawHarmonyNodes.filter((n) => n && (n.name || n.id)).map((n, idx) => ({
        index: Number(n.saveIndex ?? idx),
        id: String(n.id || `harmony_${idx}`),
        name: String(n.name || n.id || `Harmony Node #${idx + 1}`),
        level: Math.max(0, Number(n.level) || 0),
        maxLevel: Math.max(1, Number(n.maxLevel) || (n.unlocked ? Math.max(1, Number(n.level) || 1) : 1)),
        unlocked: Boolean(n.unlocked || Number(n.level) > 0),
        tree: 'harmony'
    }));
        const powerUnlockedCount = powerNodes.filter((n) => n.unlocked).length;
    const harmonyUnlockedCount = harmonyNodes.filter((n) => n.unlocked).length;
    const powerLevelSum = Number(vaultSdk.powerLevelSum ?? powerNodes.reduce((acc, n) => acc + n.level, 0));
    const harmonyLevelSum = harmonyNodes.reduce((acc, n) => acc + n.level, 0);

    const activeTab = window.__S9_TAB || 'power';
    const statusFilter = window.__S9_STATUS_FILTER || 'ALL';
    const queryStr = String(window.__S9_QUERY || '').trim().toLowerCase();

    const sourceList = activeTab === 'harmony'
        ? harmonyNodes
        : (activeTab === 'all' ? [...powerNodes, ...harmonyNodes] : powerNodes);

    const filteredNodes = sourceList
        .filter((n) => {
            if (statusFilter === 'UNLOCKED' && !n.unlocked) return false;
            if (statusFilter === 'LOCKED' && n.unlocked) return false;
            if (queryStr && !`${n.name} ${n.id}`.toLowerCase().includes(queryStr)) return false;
            return true;
        })
        .slice()
        .sort((a, b) => {
            if (a.unlocked !== b.unlocked) return a.unlocked ? -1 : 1;
            return a.index - b.index;
        });

    const statusButtonsHtml = [
        { id: 'ALL', label: 'All' },
        { id: 'UNLOCKED', label: 'Unlocked' },
        { id: 'LOCKED', label: 'Locked' }
    ].map(({ id, label }) => {
        const active = statusFilter === id;
        const cnt = id === 'ALL'
            ? sourceList.length
            : (id === 'UNLOCKED' ? sourceList.filter((x) => x.unlocked).length : sourceList.filter((x) => !x.unlocked).length);
        return `<button type="button" onclick="window.setSlot9StatusFilter('${id}')" style="background:${active ? 'rgba(56,189,248,0.22)' : '#0f172a'};border:1.5px solid ${active ? '#38bdf8' : 'rgba(148,163,184,0.25)'};color:${active ? '#ffffff' : '#94a3b8'};border-radius:9px;padding:6px 12px;font-size:0.75rem;font-weight:900;cursor:pointer;">${label} (${cnt})</button>`;
    }).join('');
    const rowsHtml = filteredNodes.length === 0
        ? `<div style="color:#64748b;font-size:0.85rem;font-weight:800;padding:18px;text-align:center;">No Vault nodes found for this filter.</div>`
        : filteredNodes.map((node) => {
            const isPower = node.tree === 'power';
            const accent = isPower ? '#f59e0b' : '#c084fc';
            const badgeBg = isPower ? 'rgba(245,158,11,0.14)' : 'rgba(192,132,252,0.14)';
            const badgeBorder = isPower ? 'rgba(245,158,11,0.45)' : 'rgba(192,132,252,0.45)';
            const treeLabel = isPower ? 'POWER' : 'HARMONY';
            const isMaxed = node.unlocked && node.level >= node.maxLevel;

            const statusBadge = isMaxed
                ? `<span style="background:rgba(74,222,128,0.15);border:1px solid rgba(74,222,128,0.45);color:#4ade80;font-family:Consolas,monospace;font-size:0.65rem;font-weight:900;padding:2px 9px;border-radius:999px;">MAXED</span>`
                : (node.unlocked
                    ? `<span style="background:rgba(56,189,248,0.14);border:1px solid rgba(56,189,248,0.35);color:#38bdf8;font-family:Consolas,monospace;font-size:0.65rem;font-weight:900;padding:2px 9px;border-radius:999px;">UNLOCKED</span>`
                    : `<span style="background:#090f1d;border:1px solid rgba(100,116,139,0.3);color:#64748b;font-family:Consolas,monospace;font-size:0.65rem;font-weight:900;padding:2px 9px;border-radius:999px;">LOCKED</span>`);

            return `<div style="background:linear-gradient(90deg,#0f172a 0%,#0b1222 100%);border:1px solid ${node.unlocked ? badgeBorder : 'rgba(100,116,139,0.22)'};border-left:3px solid ${node.unlocked ? accent : '#475569'};border-radius:10px;padding:10px 14px;display:flex;align-items:center;justify-content:space-between;gap:12px;opacity:${node.unlocked ? '1' : '0.56'};">
                <div style="display:flex;align-items:center;gap:10px;min-width:0;flex:1;">
                    <span style="background:${badgeBg};border:1px solid ${badgeBorder};color:${accent};font-family:Consolas,monospace;font-size:0.64rem;font-weight:900;padding:2px 8px;border-radius:6px;flex-shrink:0;min-width:74px;text-align:center;">${treeLabel}</span>
                    <span style="color:${node.unlocked ? '#ffffff' : '#94a3b8'};font-size:0.88rem;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${node.name}</span>
                </div>
                <div style="display:flex;align-items:center;gap:10px;flex-shrink:0;">
                    <span style="font-family:Consolas,monospace;font-size:0.75rem;font-weight:900;color:${node.unlocked ? '#facc15' : '#64748b'};">Lv. ${node.level}/${node.maxLevel}</span>
                    ${statusBadge}
                </div>
            </div>`;
        }).join('');
    return `<div style="width:100%;max-height:calc(100vh - 115px);box-sizing:border-box;background:linear-gradient(180deg,rgba(15,23,42,0.92),rgba(11,18,34,0.94));border:1px solid rgba(56,189,248,0.35);border-top:3px solid #38bdf8;border-radius:18px;padding:clamp(18px,2.4vw,26px);box-shadow:0 22px 55px rgba(0,0,0,0.65);display:flex;flex-direction:column;gap:14px;overflow:hidden;">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;padding-bottom:12px;border-bottom:1px solid rgba(148,163,184,0.14);text-align:left;flex-shrink:0;">
            <div style="display:flex;align-items:center;gap:12px;">
                ${svgs?.SVG_TOWER || ''}
                <div>
                    <div style="color:#38bdf8;font-size:0.7rem;font-weight:800;letter-spacing:1.3px;text-transform:uppercase;">Tower Dashboard &bull;</div>
                    <h2 style="color:#ffffff;font-size:1.5rem;font-weight:900;margin:0;">Vault &amp; Harmony</h2>
                </div>
            </div>
            <div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;font-family:Consolas,monospace;font-size:0.78rem;font-weight:900;">
                <span style="background:rgba(250,204,21,0.12);border:1px solid rgba(250,204,21,0.4);color:#fde047;padding:5px 11px;border-radius:8px;">Keys: ${currentKeys.toLocaleString()}</span>
                <span style="background:rgba(56,189,248,0.12);border:1px solid rgba(56,189,248,0.35);color:#7dd3fc;padding:5px 11px;border-radius:8px;">Total Keys Earned: ${totalKeysEarned.toLocaleString()}</span>
            </div>
        </div>
        <div style="background:rgba(11,18,34,0.88);border:1.5px solid rgba(56,189,248,0.25);border-radius:12px;padding:11px 16px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;font-family:Consolas,monospace;font-size:0.79rem;font-weight:900;flex-shrink:0;">
            <span style="color:#94a3b8;">Power Nodes: <strong style="color:#f59e0b;">${powerUnlockedCount}/${powerNodes.length}</strong> (Lv. Sum: ${powerLevelSum})</span>
            <span style="color:#94a3b8;">Harmony Nodes: <strong style="color:#c084fc;">${harmonyUnlockedCount}/${harmonyNodes.length}</strong> (Lv. Sum: ${harmonyLevelSum})</span>
        </div>
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;flex-shrink:0;">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <button type="button" onclick="window.setSlot9Tab('power')" style="background:${activeTab === 'power' ? 'rgba(245,158,11,0.2)' : '#0f172a'};border:1.5px solid ${activeTab === 'power' ? '#f59e0b' : 'rgba(148,163,184,0.25)'};color:${activeTab === 'power' ? '#ffffff' : '#94a3b8'};border-radius:9px;padding:7px 14px;font-size:0.78rem;font-weight:900;cursor:pointer;">Power Tree (${powerUnlockedCount}/${powerNodes.length})</button>
                <button type="button" onclick="window.setSlot9Tab('harmony')" style="background:${activeTab === 'harmony' ? 'rgba(192,132,252,0.2)' : '#0f172a'};border:1.5px solid ${activeTab === 'harmony' ? '#c084fc' : 'rgba(148,163,184,0.25)'};color:${activeTab === 'harmony' ? '#ffffff' : '#94a3b8'};border-radius:9px;padding:7px 14px;font-size:0.78rem;font-weight:900;cursor:pointer;">Harmony Tree (${harmonyUnlockedCount}/${harmonyNodes.length})</button>
                <button type="button" onclick="window.setSlot9Tab('all')" style="background:${activeTab === 'all' ? 'rgba(56,189,248,0.2)' : '#0f172a'};border:1.5px solid ${activeTab === 'all' ? '#38bdf8' : 'rgba(148,163,184,0.25)'};color:${activeTab === 'all' ? '#ffffff' : '#94a3b8'};border-radius:9px;padding:7px 14px;font-size:0.78rem;font-weight:900;cursor:pointer;">All (${powerNodes.length + harmonyNodes.length})</button>
            </div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                ${statusButtonsHtml}
                <input type="text" value="${window.__S9_QUERY || ''}" oninput="window.setSlot9Query(this.value)" placeholder="Search Vault nodes..." style="background:#080d1a;border:1.5px solid rgba(56,189,248,0.3);border-radius:8px;padding:6px 12px;color:#ffffff;font-size:0.78rem;font-weight:700;min-width:190px;outline:none;">
            </div>
        </div>
        <div style="flex:1;min-height:0;overflow-y:auto;padding-right:6px;padding-bottom:32px;display:flex;flex-direction:column;gap:6px;">
            ${rowsHtml}
        </div>
    </div>`;
}
window.TOWER_PAGES = window.TOWER_PAGES || {};
window.TOWER_PAGES.slot9 = renderVaultAndHarmonyPage;

