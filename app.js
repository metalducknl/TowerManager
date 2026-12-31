const ADMIN_PLAYER_ID = '35E10AF61375A762';

function fmt(n) {
    if (!n || n <= 0) return '0';
    if (n < 1e6) return Math.round(n).toLocaleString('en-US');
    const u = ['', 'K', 'M', 'B', 'T', 'q', 'Q', 's', 'S', 'O', 'N', 'd', 'U', 'D'];
    const i = Math.floor(Math.log10(Math.abs(n)) / 3);
    return i < u.length ? (n / Math.pow(10, i * 3)).toLocaleString('en-US', { maximumFractionDigits: 2 }) + ' ' + u[i] : n.toExponential(2);
}

function buildPlayerDataFromSdk(raw, sdk) {
    const activeLabSet = new Set((sdk?.labs?.activeQueue || []).filter((q) => q.active).map((q) => Number(q.researchInt)));
    const parsedLabs = (sdk?.labs?.researches || [])
        .filter((r) => r.inCatalog && r.category !== 'Hidden')
        .map((r) => ({
            id: Number(r.index),
            name: r.displayName || r.name,
            slug: r.slug || '',
            category: r.category || '',
            level: Number(r.level) || 0,
            maxLevel: Number(r.maxLevel) || 0,
            isMaxed: Boolean(r.isMaxed),
            isActive: activeLabSet.has(Number(r.index))
        }));

    const wsDefs = Array.isArray(sdk?.workshop?.definitions) ? sdk.workshop.definitions : [];
    const wsLevels = sdk?.workshop?.active?.levels || {};
    const parsedWs = { attack: [], defense: [], utility: [] };
    for (const def of wsDefs) {
        const cat = String(def.category || '').toLowerCase();
        if (!parsedWs[cat]) continue;
        const lvl = Number(wsLevels[def.key]) || 0;
        const maxLvl = Number(def.maxLevel) || 0;
        parsedWs[cat].push({
            id: Number(def.saveIndex ?? def.index ?? parsedWs[cat].length),
            key: def.key,
            name: def.name,
            level: lvl,
            maxLevel: maxLvl,
            isMaxed: maxLvl > 0 && lvl >= maxLvl
        });
    }

    const parsedUWs = (sdk?.ultimateWeapons?.slots || []).map((u) => ({
        id: Number(u.slotIndex),
        name: u.name,
        chartKey: u.chartKey,
        unlocked: Boolean(u.unlocked),
        active: Boolean(u.active),
        stats: Array.isArray(u.resolvedStats) ? u.resolvedStats : []
    }));

    const eqCardSet = new Set((sdk?.cards?.equippedCards || []).map((c) => Number(c.index)));
    const parsedCards = (sdk?.cards?.cards || [])
        .filter((c) => Boolean(c.name))
        .map((c) => ({
            id: Number(c.index),
            name: c.name,
            rarity: c.rarity || 'epic',
            level: Number(c.level) || 0,
            unlocked: Boolean(c.unlocked),
            equipped: eqCardSet.has(Number(c.index)),
            masteryUnlocked: Boolean(c.masteryUnlocked)
        }));

    return {
        parsedLookups: { labs: parsedLabs, workshop: parsedWs, ultimateWeapons: parsedUWs, cards: parsedCards },
        sdk,
        fullRawPlayerData: raw
    };
}
const SVG_COIN = `<svg width="44" height="44" viewBox="0 0 48 48" fill="none"><circle cx="24" cy="24" r="21" fill="#facc15" stroke="#fde047" stroke-width="2"/><polygon points="24,13 31,24 24,35 17,24" fill="#fef9c3" stroke="#92400e" stroke-width="1.5"/></svg>`;
const SVG_GEM = `<svg width="44" height="44" viewBox="0 0 48 48" fill="none"><polygon points="15,8 33,8 43,19 24,42 5,19" fill="#f472b6" stroke="#f9a8d4" stroke-width="2" stroke-linejoin="round"/></svg>`;
const SVG_STONE = `<svg width="44" height="44" viewBox="0 0 48 48" fill="none"><polygon points="24,5 39,14 39,34 24,43 9,34 9,14" fill="#4ade80" stroke="#86efac" stroke-width="2" stroke-linejoin="round"/></svg>`;
const SVG_WAVE = `<svg width="44" height="44" viewBox="0 0 48 48" fill="none"><rect x="6" y="6" width="36" height="36" rx="10" fill="rgba(56,189,248,0.2)" stroke="#38bdf8" stroke-width="2"/><path d="M11 24C14.5 19 17.5 19 21 24C24.5 29 27.5 29 31 24C33.5 20.5 35.5 20.5 37 22.5" stroke="#7dd3fc" stroke-width="2.6" stroke-linecap="round"/></svg>`;
const SVG_TOWER = `<svg width="40" height="40" viewBox="0 0 40 40" fill="none"><polygon points="20,4 35,28 5,28" fill="rgba(56,189,248,0.18)" stroke="#38bdf8" stroke-width="2.2" stroke-linejoin="round"/><circle cx="20" cy="20" r="4.5" fill="#facc15"/></svg>`;

window.normalizeAssetIcon = function (img, targetPx = 48) {
    try {
        const w = img.naturalWidth, h = img.naturalHeight;
        if (!w || !h) return;
        const c = document.createElement('canvas');
        c.width = w; c.height = h;
        const ctx = c.getContext('2d');
        ctx.drawImage(img, 0, 0);
        const data = ctx.getImageData(0, 0, w, h).data;
        let minX = w, minY = h, maxX = 0, maxY = 0;
        for (let y = 0; y < h; y++) {
            for (let x = 0; x < w; x++) {
                if (data[(y * w + x) * 4 + 3] > 15) {
                    if (x < minX) minX = x;
                    if (x > maxX) maxX = x;
                    if (y < minY) minY = y;
                    if (y > maxY) maxY = y;
                }
            }
        }
        const visW = Math.max(1, maxX - minX + 1);
        const visH = Math.max(1, maxY - minY + 1);
        const fillRatio = Math.max(visW / w, visH / h);
        const scale = Math.min(1.6, Math.max(0.75, 0.88 / fillRatio));
        img.style.width = targetPx + 'px';
        img.style.height = targetPx + 'px';
        img.style.transform = `scale(${scale.toFixed(2)})`;
    } catch (e) {}
};
window.assetNotFoundHtml = function (sizePx = 44, relPath = '') {
    const px = Number(sizePx) || 44;
    const safePath = String(relPath || '').replace(/"/g, '&quot;');
    const fontSize = px <= 24 ? '0.52rem' : '0.62rem';
    const text = px <= 24 ? 'Missing' : 'Asset Not Found';
    return `<div title="Missing: assets/${safePath}" style="min-width:${px}px;height:${px}px;padding:2px 5px;background:rgba(127,29,29,0.45);border:1px solid #ef4444;border-radius:6px;color:#fca5a5;font-family:Consolas,monospace;font-size:${fontSize};font-weight:800;line-height:1.1;display:inline-flex;align-items:center;justify-content:center;text-align:center;box-sizing:border-box;">${text}</div>`;
};

function assetImg(relPath, sizePx = 44) {
    const px = Number(sizePx) || 44;
    const safePath = String(relPath || '').replace(/"/g, '&quot;');
    return `<img src="assets/${safePath}" alt="${safePath}" onload="window.normalizeAssetIcon(this, ${px})" style="width:${px}px;height:${px}px;object-fit:contain;display:block;flex-shrink:0;" onerror="this.outerHTML='<div title=&quot;Missing: assets/${safePath}&quot; style=&quot;min-width:${px}px;height:${px}px;padding:3px 6px;background:rgba(127,29,29,0.45);border:1px solid #ef4444;border-radius:6px;color:#fca5a5;font-family:Consolas,monospace;font-size:0.62rem;font-weight:800;line-height:1.15;display:flex;align-items:center;justify-content:center;text-align:center;&quot;>Asset Not Found</div>'">`;
}

function fmtVal(v) {
    if (v === null || v === undefined || v === '') return '0';
    if (typeof v !== 'number') return String(v);
    if (!Number.isFinite(v)) return v > 0 ? 'MAX' : '0';
    const abs = Math.abs(v);
    if (abs < 1e3) return Number.isInteger(v) ? v.toLocaleString('en-US') : v.toFixed(2);
    const t = Math.floor(Math.log10(abs) / 3 + 1e-12);
    const sfx = t < 12
        ? ' KMBTqQsSOND'[t]
        : String.fromCharCode(97 + ((t - 12) / 26 | 0), 97 + (t - 12) % 26);
    return (v / 10 ** (t * 3)).toFixed(2) + sfx;
}

window.launchTowerMinigame = function () {
    if (window.__MINIGAME_LOADED) return;
    window.__MINIGAME_LOADED = true;
    const s = document.createElement('script');
    s.src = 'minigame.js';
    s.onload = () => {
        const btn = document.getElementById('startTowerBtn');
        if (btn) btn.click();
    };
    document.body.appendChild(s);
};
function ensureAdminUI(isAdmin, fullData) {
    if (!isAdmin) {
        window.__ADMIN_MODE_ENABLED = false;
        ['adminJsonBtn', 'adminModeToggleBtn', 'adminDevStrip'].forEach((id) => {
            const el = document.getElementById(id);
            if (el) el.style.display = 'none';
        });
        return;
    }

    if (window.__ADMIN_MODE_ENABLED === undefined) window.__ADMIN_MODE_ENABLED = false;

    let btn = document.getElementById('adminJsonBtn');
    if (!btn) {
        btn = document.createElement('button');
        btn.id = 'adminJsonBtn';
        btn.type = 'button';
        btn.textContent = 'Parsed JSON';
        btn.style.cssText = 'position:fixed;bottom:20px;right:165px;z-index:9999;background:#1e1b0d;color:#facc15;border:1px solid #eab308;padding:8px 16px;border-radius:6px;font-weight:700;font-size:0.84rem;cursor:pointer;';
        document.body.appendChild(btn);
    }

    let modeBtn = document.getElementById('adminModeToggleBtn');
    if (!modeBtn) {
        modeBtn = document.createElement('button');
        modeBtn.id = 'adminModeToggleBtn';
        modeBtn.type = 'button';
        modeBtn.style.cssText = 'position:fixed;bottom:20px;right:20px;z-index:9999;background:#111827;color:#9ca3af;border:1px solid #4b5563;padding:8px 14px;border-radius:6px;font-family:Consolas,monospace;font-size:0.8rem;font-weight:700;cursor:pointer;';
        document.body.appendChild(modeBtn);
    }

    const syncAdminModeBtn = () => {
        const on = Boolean(isAdmin && window.__ADMIN_MODE_ENABLED);
        modeBtn.textContent = on ? 'Dev Mode: ON' : 'Dev Mode: OFF';
        modeBtn.style.background = on ? '#7f1d1d' : '#111827';
        modeBtn.style.color = on ? '#fecaca' : '#9ca3af';
        modeBtn.style.borderColor = on ? '#ef4444' : '#4b5563';
        btn.style.display = on ? 'block' : 'none';
    };

    modeBtn.style.display = 'block';
    syncAdminModeBtn();

    modeBtn.onclick = () => {
        window.__ADMIN_MODE_ENABLED = !window.__ADMIN_MODE_ENABLED;
        syncAdminModeBtn();
        if (typeof initNavDropdowns === 'function') initNavDropdowns();
        if (typeof renderActivePage === 'function') renderActivePage(ACTIVE_SLOT);
    };

    let modal = document.getElementById('adminJsonModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'adminJsonModal';
        modal.style.cssText = 'display:none;position:fixed;inset:0;background:rgba(3,7,18,0.86);z-index:10000;align-items:center;justify-content:center;padding:24px;';
        modal.innerHTML = `<div style="background:#0f172a;border:1px solid #eab308;border-radius:12px;width:100%;max-width:980px;max-height:88vh;display:flex;flex-direction:column;padding:18px;">
            <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;padding-bottom:12px;margin-bottom:12px;border-bottom:1px solid #1e293b;">
                <strong style="color:#facc15;font-size:1.05rem;">Admin Parsed JSON (35E10AF61375A762)</strong>
                <div style="display:flex;align-items:center;gap:6px;margin-left:auto;">
                    <input type="text" id="adminJsonSearch" placeholder="Search key or value..." style="background:#080d1a;color:#f8fafc;border:1px solid #334155;border-radius:8px;padding:6px 12px;font-size:0.84rem;width:210px;outline:none;">
                    <span id="adminSearchCount" style="color:#94a3b8;font-size:0.78rem;min-width:52px;text-align:center;">0 / 0</span>
                    <button type="button" id="adminPrevMatch" style="background:#1e293b;color:#cbd5e1;border:1px solid #334155;padding:5px 10px;border-radius:6px;cursor:pointer;font-weight:700;">&lt;</button>
                    <button type="button" id="adminNextMatch" style="background:#1e293b;color:#cbd5e1;border:1px solid #334155;padding:5px 10px;border-radius:6px;cursor:pointer;font-weight:700;">&gt;</button>
                    <button type="button" id="closeAdminModal" style="background:#1e293b;color:#e2e8f0;border:1px solid #334155;padding:6px 14px;border-radius:8px;cursor:pointer;font-weight:700;margin-left:6px;">Close</button>
                </div>
            </div>
            <pre id="adminJsonPre" style="background:#080d1a;border:1px solid #1e293b;border-radius:8px;padding:14px;color:#7dd3fc;font-family:Consolas,monospace;font-size:0.8rem;overflow:auto;white-space:pre-wrap;flex:1;user-select:text;"></pre>
        </div>`;
        document.body.appendChild(modal);
        modal.onclick = (e) => { if (e.target === modal) modal.style.display = 'none'; };
        document.getElementById('closeAdminModal').onclick = () => { modal.style.display = 'none'; };
        const searchInput = document.getElementById('adminJsonSearch');
        const countEl = document.getElementById('adminSearchCount');
        const preEl = document.getElementById('adminJsonPre');
        let matchIdx = -1;

        function escapeHtml(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
        function jumpToMatch(dir) {
            const marks = preEl.querySelectorAll('mark[data-m]');
            if (marks.length === 0) return;
            matchIdx = (matchIdx + dir + marks.length) % marks.length;
            marks.forEach((m, i) => {
                m.style.background = i === matchIdx ? '#facc15' : 'rgba(250,204,21,0.28)';
                m.style.color = i === matchIdx ? '#080d1a' : '#fef08a';
            });
            marks.item(matchIdx).scrollIntoView({ block: 'center' });
            countEl.textContent = `${matchIdx + 1} / ${marks.length}`;
        }
        function runSearch() {
            const rawText = preEl.dataset.rawJson || '';
            const q = searchInput.value.trim();
            matchIdx = -1;
            if (!q) { preEl.textContent = rawText; countEl.textContent = '0 / 0'; return; }
            const safeQ = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const parts = rawText.split(new RegExp(`(${safeQ})`, 'gi'));
            let hits = 0;
            preEl.innerHTML = parts.map((part, idx) => {
                if (idx % 2 === 1) { hits++; return `<mark data-m="${hits}" style="background:rgba(250,204,21,0.28);color:#fef08a;border-radius:3px;padding:0 2px;">${escapeHtml(part)}</mark>`; }
                return escapeHtml(part);
            }).join('');
            countEl.textContent = hits > 0 ? `1 / ${hits}` : '0 / 0';
            if (hits > 0) jumpToMatch(1);
        }
        searchInput.oninput = runSearch;
        searchInput.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); jumpToMatch(e.shiftKey ? -1 : 1); } };
        document.getElementById('adminNextMatch').onclick = () => jumpToMatch(1);
        document.getElementById('adminPrevMatch').onclick = () => jumpToMatch(-1);
    }

    const preEl = document.getElementById('adminJsonPre');
    if (preEl) { preEl.dataset.rawJson = ''; preEl.textContent = ''; }
    btn.onclick = () => {
        const pre = document.getElementById('adminJsonPre');
        if (pre && !pre.dataset.rawJson && fullData) {
            const jsonStr = JSON.stringify(fullData, null, 2);
            pre.dataset.rawJson = jsonStr;
            pre.textContent = jsonStr;
        }
        modal.style.display = 'flex';
        const inp = document.getElementById('adminJsonSearch');
        if (inp) { inp.value = ''; inp.focus(); }
        const cnt = document.getElementById('adminSearchCount');
        if (cnt) cnt.textContent = '0 / 0';
    };
}
function playProcessingAnimation(isAdmin) {
    return new Promise((resolve) => {
        const loginEl = document.getElementById('loginView');
        const loadEl = document.getElementById('loadingView');
        const appEl = document.getElementById('appView');

        if (loginEl) loginEl.style.display = 'none';
        if (appEl) appEl.style.display = 'none';
        if (loadEl) {
            loadEl.style.display = 'block';
            const primary = isAdmin ? '#ef4444' : '#38bdf8';
            const secondary = isAdmin ? '#f87171' : '#7dd3fc';
            const fillBody = isAdmin ? 'rgba(239,68,68,0.14)' : 'rgba(56,189,248,0.14)';
            const fillRoof = isAdmin ? 'rgba(239,68,68,0.32)' : 'rgba(2,132,199,0.34)';
            const glow = isAdmin ? 'rgba(239,68,68,0.45)' : 'rgba(56,189,248,0.4)';

            loadEl.innerHTML = `
                <div style="width:160px;height:175px;margin:0 auto 16px;display:flex;align-items:center;justify-content:center;">
                    <svg width="144" height="164" viewBox="0 0 120 136" fill="none" style="filter:drop-shadow(0 0 16px ${glow});">
                        <g id="pz1" style="opacity:0;transform:translateY(18px);transition:all 0.55s ease;">
                            <rect x="20" y="118" width="80" height="8" rx="2" fill="#0f172a" stroke="${primary}" stroke-width="2"/>
                            <rect x="28" y="110" width="64" height="8" rx="1.5" fill="${fillBody}" stroke="${secondary}" stroke-width="1.6"/>
                        </g>
                        <g id="pz2" style="opacity:0;transform:translateX(-18px);transition:all 0.55s ease;">
                            <rect x="36" y="64" width="48" height="46" fill="${fillBody}" stroke="${primary}" stroke-width="2"/>
                            <path d="M51 110V92C51 87 55 83 60 83C65 83 69 87 69 92V110H51Z" fill="#060a14" stroke="${secondary}" stroke-width="1.8"/>
                        </g>
                        <g id="pz3" style="opacity:0;transform:translateX(18px);transition:all 0.55s ease;">
                            <path d="M28 48H38V54H46V48H56V54H64V48H74V54H82V48H92V64H28V48Z" fill="${fillBody}" stroke="${secondary}" stroke-width="2" stroke-linejoin="round"/>
                        </g>
                        <g id="pz4" style="opacity:0;transform:translateY(-14px);transition:all 0.55s ease;">
                            <rect x="24" y="42" width="72" height="6" rx="2" fill="#0f172a" stroke="${primary}" stroke-width="2"/>
                        </g>
                        <g id="pz5" style="opacity:0;transform:translateY(-20px);transition:all 0.55s ease;">
                            <polygon points="60,12 90,42 30,42" fill="${fillRoof}" stroke="${secondary}" stroke-width="2.2" stroke-linejoin="round"/>
                        </g>
                    </svg>
                </div>
                <h2 style="color:#f8fafc;font-size:1.35rem;margin-bottom:6px;">Building Your Tower...</h2>
                <div id="loadStep" style="color:#94a3b8;font-size:0.9rem;">Laying reinforced foundation...</div>
                <div style="width:100%;height:8px;background:#0f172a;border:1px solid #1e293b;border-radius:999px;overflow:hidden;margin:18px 0 10px;">
                    <div id="loadBar" style="width:0%;height:100%;background:${primary};border-radius:999px;transition:width 0.1s linear;"></div>
                </div>
                <div id="loadPct" style="color:#64748b;font-size:0.8rem;font-weight:700;">0%</div>
                <div id="adminBanner" style="display:none;margin-top:16px;padding:10px 18px;border-radius:10px;background:rgba(239,68,68,0.16);border:1px solid #ef4444;color:#f87171;font-weight:900;font-size:0.95rem;letter-spacing:1.5px;text-transform:uppercase;">Admin Access Granted</div>
            `;
        }
        const pieces = ['pz1', 'pz2', 'pz3', 'pz4', 'pz5'];
        const steps = ['Laying reinforced foundation...', 'Constructing tower shaft & gate...', 'Locking upper battlements...', 'Mounting structural roof trim...', 'Capping spire & finalizing Tower Dashboard...'];
        const totalMs = 5000, start = Date.now();
        const timer = setInterval(() => {
            const elapsed = Date.now() - start;
            const pct = Math.min(100, Math.round((elapsed / totalMs) * 100));
            const bar = document.getElementById('loadBar');
            const pctEl = document.getElementById('loadPct');
            const stepEl = document.getElementById('loadStep');
            const adminBanner = document.getElementById('adminBanner');

            if (bar) bar.style.width = pct + '%';
            if (pctEl) pctEl.textContent = pct + '%';

            const unlocked = Math.ceil((pct / 100) * pieces.length);
            for (let i = 0; i < unlocked && i < pieces.length; i++) {
                const p = document.getElementById(pieces.at(i));
                if (p) { p.style.opacity = '1'; p.style.transform = 'translate(0,0)'; }
            }

            if (stepEl) stepEl.textContent = steps.at(Math.min(steps.length - 1, Math.floor((pct / 100) * steps.length)));
            if (isAdmin && pct >= 55 && adminBanner) adminBanner.style.display = 'block';

            if (elapsed >= totalMs) {
                clearInterval(timer);
                if (loadEl) loadEl.style.display = 'none';
                resolve();
            }
        }, 80);
    });
}
let CURRENT_SESSION = null;
let ACTIVE_SLOT = 0;
const LOADED_PAGE_SCRIPTS = new Set();

const NAV_GROUPS = {
    dashboard: [
        { slot: 0, label: 'Spotlight' },
        { slot: 1, label: 'Overview & Statistics' },
        { slot: 2, label: 'Cards' },
        { slot: 3, label: 'Labs' },
        { slot: 4, label: 'Ultimate Weapons' },
        { slot: 5, label: 'Workshop' },
        { slot: 6, label: 'Modules' },
        { slot: 7, label: 'Bots & Guardians' },
        { slot: 8, label: 'Relics & Themes' },
        { slot: 9, label: 'Vault & Harmony' }
    ],
    optimizer: [
        { slot: 10, label: 'Lab Priority' },
        { slot: 11, label: 'Workshop ROI' },
        { slot: 12, label: 'Stone & UW Planner' },
        { slot: 13, label: 'Card Mastery Path' }
    ],
    calculators: [
        { slot: 14, label: 'UW Sync & Stone Calc' },
        { slot: 15, label: 'Lab Speed & Cell Calc' },
        { slot: 16, label: 'Card & Gem Calc' },
        { slot: 17, label: 'Module Reroll Sim' }
    ],
    codex: [
        { slot: 18, label: 'UW & Bot Tables' },
        { slot: 19, label: 'Module Rarities & Caps' },
        { slot: 20, label: 'Lab & Workshop Costs' },
        { slot: 21, label: 'Game Mechanics' }
    ]
};

function ensurePageLoaded(slotNumber) {
    const slot = Number(slotNumber);
    const key = 'slot' + slot;
    if ((window.TOWER_PAGES && typeof window.TOWER_PAGES[key] === 'function') || LOADED_PAGE_SCRIPTS.has(slot)) {
        return Promise.resolve();
    }
    return new Promise((resolve) => {
        const s = document.createElement('script');
        s.src = `pages/slot-${slot}.js`;
        s.onload = () => { LOADED_PAGE_SCRIPTS.add(slot); resolve(); };
        s.onerror = () => { LOADED_PAGE_SCRIPTS.add(slot); resolve(); };
        document.body.appendChild(s);
    });
}

window.initNavDropdowns = function () {
    const devOn = Boolean(CURRENT_SESSION?.isAdmin && window.__ADMIN_MODE_ENABLED);
    Object.entries(NAV_GROUPS).forEach(([groupKey, items]) => {
        const drop = document.getElementById('drop-' + groupKey);
        if (drop) {
            drop.innerHTML = items.map((it) => {
                const fileTag = devOn ? ` <span style="color:#f87171;font-family:Consolas,monospace;font-size:0.68rem;">[pages/slot-${it.slot}.js]</span>` : '';
                return `<button type="button" class="side-btn" data-slot="${it.slot}" onclick="selectNavSlot('${groupKey}', ${it.slot})">${it.label}${fileTag}</button>`;
            }).join('');
        }
    });
};

window.toggleNavDropdown = function (groupKey) {
    document.querySelectorAll('.nav-item').forEach((el) => {
        if (el.dataset.group === groupKey) el.classList.toggle('open');
        else el.classList.remove('open');
    });
};

window.rerenderCurrentPage = function rerenderCurrentPage(expectedSlot) {
    if (expectedSlot !== undefined && Number(expectedSlot) !== Number(ACTIVE_SLOT)) return;
    renderActivePage(ACTIVE_SLOT);
};

document.addEventListener('mousedown', (e) => {
    if (e.target.closest('.side-btn, .main-tab-btn')) {
        const active = document.activeElement;
        if (active && active.tagName === 'INPUT') active.onchange = null;
    }
}, true);

window.selectNavSlot = function (groupKey, slotNumber) {
    const active = document.activeElement;
    if (active && active.tagName === 'INPUT') {
        active.onchange = null;
        active.blur();
    }
    document.querySelectorAll('.nav-item').forEach((el) => {
        el.classList.remove('open');
        const btn = el.querySelector('.main-tab-btn');
        if (btn) btn.classList.toggle('active', el.dataset.group === groupKey);
    });
    renderActivePage(slotNumber);
};

document.addEventListener('click', (e) => {
    if (!e.target.closest('.nav-item')) {
        document.querySelectorAll('.nav-item.open').forEach((el) => el.classList.remove('open'));
    }
});

function fallbackPlayerHub({ raw, isAdmin }) {
    const ign = raw.UserName || 'Defender';
    const pid = raw.PlayerID || 'Unknown';
    const playHrs = Math.round((Number(raw.PlayTime) || 0) / 3600);
    return `<div style="padding:24px;color:#f8fafc;">Welcome Back, <strong style="color:${isAdmin ? '#ef4444' : '#38bdf8'};">${ign}</strong> (${pid}) &bull; ${playHrs} hrs</div>`;
}
async function renderActivePage(slotNumber) {
    const nextSlot = (slotNumber !== undefined && slotNumber !== null && slotNumber !== '') ? Number(slotNumber) : 0;
    const isTabSwitch = nextSlot !== Number(ACTIVE_SLOT);

    const prevFocus = document.activeElement;
    const wasSearchInput = !isTabSwitch && prevFocus && prevFocus.tagName === 'INPUT' && prevFocus.type === 'text';
    const selStart = wasSearchInput ? prevFocus.selectionStart : null;
    const selEnd = wasSearchInput ? prevFocus.selectionEnd : null;

    if (isTabSwitch) {
        if (prevFocus && prevFocus.tagName === 'INPUT') {
            prevFocus.onchange = null;
            prevFocus.blur();
        }
        ['cardInspectOverlay', 'labInspectOverlay'].forEach((id) => {
            const el = document.getElementById(id);
            if (el) el.remove();
        });
    }

    ACTIVE_SLOT = nextSlot;
    const renderToken = (window.__ACTIVE_RENDER_TOKEN = (window.__ACTIVE_RENDER_TOKEN || 0) + 1);

    if (ACTIVE_SLOT !== 0 && window.__W_TMR) {
        clearTimeout(window.__W_TMR);
        window.__W_TMR = null;
    }

    const hubEl = document.getElementById('hubContent');
    if (!hubEl || !CURRENT_SESSION) return;

    await ensurePageLoaded(ACTIVE_SLOT);
    if (renderToken !== window.__ACTIVE_RENDER_TOKEN) return;

    if (typeof window.initNavDropdowns === 'function') window.initNavDropdowns();

    document.querySelectorAll('.side-btn').forEach((b) => {
        b.classList.toggle('active', Number(b.dataset.slot) === ACTIVE_SLOT);
    });

    const pages = window.TOWER_PAGES || {};
    const renderer = pages['slot' + ACTIVE_SLOT] || (ACTIVE_SLOT === 1 ? fallbackPlayerHub : null);
    const devOn = Boolean(CURRENT_SESSION.isAdmin && window.__ADMIN_MODE_ENABLED);
    const ctx = {
        raw: CURRENT_SESSION.raw,
        fullData: CURRENT_SESSION.fullData,
        isAdmin: CURRENT_SESSION.isAdmin,
        devMode: devOn,
        fmt,
        svgs: { SVG_COIN, SVG_GEM, SVG_STONE, SVG_WAVE, SVG_TOWER }
    };

    const t0 = performance.now();
    hubEl.innerHTML = typeof renderer === 'function'
        ? renderer(ctx)
        : `<div style="padding:16px;color:#94a3b8;display:flex;align-items:center;justify-content:center;">Page file <code style="color:#38bdf8;margin:0 6px;">pages/slot-${ACTIVE_SLOT}.js</code> not created yet.</div>`;
    const renderMs = (performance.now() - t0).toFixed(1);

    let devStrip = document.getElementById('adminDevStrip');
    if (devOn) {
        if (!devStrip) {
            devStrip = document.createElement('div');
            devStrip.id = 'adminDevStrip';
            devStrip.style.cssText = 'position:fixed;bottom:62px;right:20px;z-index:9999;background:rgba(9,13,22,0.95);color:#fca5a5;border:1px solid #ef4444;border-radius:8px;padding:9px 12px;font-family:Consolas,monospace;font-size:0.72rem;line-height:1.5;text-align:left;min-width:265px;box-shadow:0 8px 24px rgba(0,0,0,0.75);';
            document.body.appendChild(devStrip);
        }
        const pid = CURRENT_SESSION.raw?.PlayerID || 'N/A';
        const sdkOk = CURRENT_SESSION.fullData?.sdk ? 'OK' : 'MISSING';
        const domCount = document.getElementsByTagName('*').length;
        devStrip.style.display = 'block';
        devStrip.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid rgba(239,68,68,0.35);padding-bottom:4px;margin-bottom:5px;">
                <strong style="color:#f87171;">DEV TELEMETRY</strong>
                <span id="devFpsVal" style="color:#4ade80;font-weight:900;">-- FPS</span>
            </div>
            <div><strong>FILE:</strong> pages/slot-${ACTIVE_SLOT}.js</div>
            <div><strong>RENDER:</strong> ${renderMs} ms &bull; <strong>DOM:</strong> ${domCount} nodes</div>
            <div><strong>HEAP:</strong> <span id="devHeapVal">--</span> MB</div>
            <div><strong>LAZY PAGES:</strong> ${Object.keys(pages).length} &bull; <strong>SDK:</strong> ${sdkOk}</div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-top:5px;padding-top:5px;border-top:1px solid rgba(239,68,68,0.25);">
                <span style="color:#94a3b8;">ID: ${pid}</span>
                <button type="button" onclick="renderActivePage(ACTIVE_SLOT)" style="background:#7f1d1d;color:#fecaca;border:1px solid #ef4444;border-radius:4px;padding:1px 7px;font-family:Consolas,monospace;font-size:0.68rem;cursor:pointer;">Re-render</button>
            </div>
        `;

        if (!window.__DEV_FPS_RAF) {
            let frames = 0;
            let lastTime = performance.now();
            const tick = (now) => {
                if (!CURRENT_SESSION?.isAdmin || !window.__ADMIN_MODE_ENABLED) {
                    window.__DEV_FPS_RAF = null;
                    return;
                }
                frames++;
                if (now - lastTime >= 500) {
                    const fps = Math.round((frames * 1000) / (now - lastTime));
                    const frameMs = (1000 / Math.max(1, fps)).toFixed(1);
                    const fpsEl = document.getElementById('devFpsVal');
                    if (fpsEl) {
                        fpsEl.textContent = `${fps} FPS (${frameMs}ms)`;
                        fpsEl.style.color = fps >= 55 ? '#4ade80' : (fps >= 30 ? '#facc15' : '#f87171');
                    }
                    const heapEl = document.getElementById('devHeapVal');
                    if (heapEl && performance.memory) {
                        const used = (performance.memory.usedJSHeapSize / 1048576).toFixed(1);
                        const total = (performance.memory.totalJSHeapSize / 1048576).toFixed(1);
                        heapEl.textContent = `${used} / ${total}`;
                    }
                    frames = 0;
                    lastTime = now;
                }
                window.__DEV_FPS_RAF = requestAnimationFrame(tick);
            };
            window.__DEV_FPS_RAF = requestAnimationFrame(tick);
        }
    } else if (devStrip) {
        devStrip.style.display = 'none';
    }

    if (wasSearchInput) {
        const nextInput = hubEl.querySelector('input[type="text"]');
        if (nextInput) {
            nextInput.focus();
            if (selStart !== null && selEnd !== null) nextInput.setSelectionRange(selStart, selEnd);
        }
    }
}

async function checkAdminFromJson(pid) {
    if (!pid) return { isAdmin: false, name: '' };
    try {
        const res = await fetch(`admins.json?v=${Math.floor(Date.now() / 60000)}`, { cache: 'no-store' });
        if (res.ok) {
            const data = await res.json();
            const list = Array.isArray(data?.admins) ? data.admins : (Array.isArray(data) ? data : []);
            const match = list.find((a) => a && a.isAdmin === true && String(a.ID || a.id || '').trim().toUpperCase() === pid);
            if (match) return { isAdmin: true, name: String(match.Name || match.name || '') };
        }
    } catch (err) {
        console.warn('Could not load admins.json:', err);
    }
    if (typeof ADMIN_PLAYER_ID !== 'undefined' && pid === String(ADMIN_PLAYER_ID).trim().toUpperCase()) {
        return { isAdmin: true, name: 'MetalDuckNL' };
    }
    return { isAdmin: false, name: '' };
}

async function loadExportText(rawStr, animate) {
    if (!rawStr || typeof rawStr !== 'string') return;
    let clean = rawStr.trim();
    if (clean.charCodeAt(0) === 65279) clean = clean.slice(1);
    if (clean.charAt(0) !== '{' && clean.charCodeAt(0) !== 91) clean = atob(clean);

    const raw = JSON.parse(clean);
    const sdk = (window.towerDB && typeof window.towerDB.decodeSdk === 'function')
        ? await window.towerDB.decodeSdk(clean) : null;
    const fullData = buildPlayerDataFromSdk(raw, sdk);

    if (window.towerDB && typeof window.towerDB.saveExport === 'function') {
        try { await window.towerDB.saveExport(clean); } catch (e) { console.warn(e); }
    }

    const pid = String(raw.PlayerID || '').trim().toUpperCase();
    const adminCheck = await checkAdminFromJson(pid);
    const isAdmin = adminCheck.isAdmin;

    if (animate) await playProcessingAnimation(isAdmin);

    ensureAdminUI(isAdmin, fullData);
    CURRENT_SESSION = { raw, fullData, isAdmin };

    const loginEl = document.getElementById('loginView');
    const appEl = document.getElementById('appView');
    const mgBtn = document.getElementById('startTowerBtn');
    if (loginEl) loginEl.style.display = 'none';
    if (mgBtn) mgBtn.style.display = 'none';
    if (appEl) appEl.style.display = 'block';

    initNavDropdowns();
    selectNavSlot('dashboard', 0);
}

window.addEventListener('DOMContentLoaded', async () => {
    const fileInput = document.getElementById('fileInput');
    const pickBtn = document.getElementById('pickFileBtn');
    const dropZone = document.getElementById('dropZone');
    const resetBtn = document.getElementById('resetBtn');
    const errBox = document.getElementById('errorBox');

    function handleFile(file) {
        if (!file) return;
        const r = new FileReader();
        r.onload = async (ev) => {
            try {
                if (errBox) errBox.textContent = '';
                await loadExportText(ev.target.result, true);
            } catch (err) {
                if (errBox) errBox.textContent = 'Error: ' + err.message;
            }
        };
        r.readAsText(file);
    }
    if (pickBtn && fileInput) pickBtn.onclick = () => fileInput.click();
    if (fileInput) fileInput.onchange = (e) => handleFile(e.target.files && e.target.files.item(0));
    if (dropZone) {
        dropZone.ondragover = (e) => { e.preventDefault(); dropZone.style.borderColor = '#38bdf8'; };
        dropZone.ondragleave = () => { dropZone.style.borderColor = ''; };
        dropZone.ondrop = (e) => {
            e.preventDefault();
            dropZone.style.borderColor = '';
            handleFile(e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.item(0));
        };
    }
    if (resetBtn) {
        resetBtn.onclick = async () => {
            if (window.towerDB && typeof window.towerDB.clearLastExport === 'function') {
                try { await window.towerDB.clearLastExport(); } catch (e) { }
            }
            if (fileInput) fileInput.value = '';
            CURRENT_SESSION = null;
            ensureAdminUI(false, null);
            const appEl = document.getElementById('appView');
            const loginEl = document.getElementById('loginView');
            const mgBtn = document.getElementById('startTowerBtn');
            if (appEl) appEl.style.display = 'none';
            if (loginEl) loginEl.style.display = 'block';
            if (mgBtn) mgBtn.style.display = 'block';
        };
    }
    if (window.towerDB && typeof window.towerDB.loadLastExport === 'function') {
try {
const saved = await window.towerDB.loadLastExport();
if (saved) await loadExportText(saved, false);
} catch (e) { console.warn(e); }
}
});
