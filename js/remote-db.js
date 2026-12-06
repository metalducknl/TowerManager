(() => {
    const CURRENT_APP_VERSION = '1.0.0';
    const REMOTE_DB_URL = 'https://metalducknl.github.io/TowerManager/';
    const REMOTE_DB_CACHE_KEY = 'TM_REMOTE_GAME_DB_V1';

    window.TOWER_REMOTE_DB = (() => {
        try {
            const cached = localStorage.getItem(REMOTE_DB_CACHE_KEY);
            return cached ? JSON.parse(cached) : { relics: {}, themes: {}, modules: {}, cards: {} };
        } catch {
            return { relics: {}, themes: {}, modules: {}, cards: {} };
        }
    })();

    const isNewerVersion = (latest, current) => {
        const a = String(latest || '0').split('.').map(Number);
        const b = String(current || '0').split('.').map(Number);
        for (let i = 0; i < Math.max(a.length, b.length); i++) {
            if ((a[i] || 0) > (b[i] || 0)) return true;
            if ((a[i] || 0) < (b[i] || 0)) return false;
        }
        return false;
    };

    window.showAppUpdateBanner = function showAppUpdateBanner(updateInfo) {
        if (!updateInfo || document.getElementById('tm-update-banner')) return;
        if (sessionStorage.getItem('TM_DISMISSED_VER') === updateInfo.latestVersion) return;

        const banner = document.createElement('div');
        banner.id = 'tm-update-banner';
        banner.style.cssText = 'position:fixed;top:14px;right:18px;z-index:99999;max-width:390px;background:linear-gradient(180deg,#0f172a,#090f1d);border:1.5px solid #38bdf8;border-radius:14px;padding:14px 16px;box-shadow:0 18px 45px rgba(0,0,0,0.75);color:#ffffff;font-family:system-ui,sans-serif;display:flex;flex-direction:column;gap:10px;';

        banner.innerHTML = `
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                <span style="color:#38bdf8;font-size:0.72rem;font-weight:900;letter-spacing:1px;text-transform:uppercase;">TowerManager Update</span>
                <span style="background:rgba(56,189,248,0.16);border:1px solid rgba(56,189,248,0.4);color:#7dd3fc;font-family:Consolas,monospace;font-size:0.68rem;font-weight:900;padding:2px 8px;border-radius:999px;">v${updateInfo.latestVersion}</span>
            </div>
            <div style="font-size:0.95rem;font-weight:900;">${updateInfo.title || 'Nieuwe update beschikbaar'}</div>
            <div style="color:#94a3b8;font-size:0.8rem;line-height:1.4;">${updateInfo.changelog || 'Er zijn nieuwe functies en tabs toegevoegd.'}</div>
            <div style="display:flex;align-items:center;gap:8px;margin-top:2px;">
                <button id="tm-btn-update-now" type="button" style="flex:1;background:#38bdf8;color:#050811;border:none;border-radius:9px;padding:8px 12px;font-size:0.8rem;font-weight:900;cursor:pointer;">Nu updaten</button>
                <button id="tm-btn-update-later" type="button" style="background:#1e293b;color:#cbd5e1;border:1px solid rgba(148,163,184,0.3);border-radius:9px;padding:8px 12px;font-size:0.8rem;font-weight:800;cursor:pointer;">Later</button>
            </div>
        `;

        document.body.appendChild(banner);

        document.getElementById('tm-btn-update-now').onclick = async () => {
            banner.remove();
            if ('caches' in window) {
                const keys = await caches.keys();
                await Promise.all(keys.map((k) => caches.delete(k)));
            }
            if (updateInfo.downloadUrl && !updateInfo.forceReload) {
                window.open(updateInfo.downloadUrl, '_blank', 'noopener');
            } else {
                window.location.reload();
            }
        };

        document.getElementById('tm-btn-update-later').onclick = () => {
            sessionStorage.setItem('TM_DISMISSED_VER', updateInfo.latestVersion);
            banner.remove();
        };
    };

    window.enrichSdkWithRemoteDB = function enrichSdkWithRemoteDB(fullData) {
        if (!fullData || !fullData.sdk) return fullData;
        const db = window.TOWER_REMOTE_DB || {};
        const relicDb = db.relics || {};

        if (fullData.sdk.relics && Array.isArray(fullData.sdk.relics.relics)) {
            fullData.sdk.relics.relics = fullData.sdk.relics.relics.map((rel) => {
                if (!rel) return rel;
                const rawName = String(rel.name || '').trim();
                const numMatch = rawName.match(/^relic\s*#(\d+)$/i);
                const id = numMatch ? String(numMatch[1]) : String(rel.index ?? '');
                const entry = relicDb[id];

                if (entry) {
                    return {
                        ...rel,
                        name: entry.name || rawName,
                        rarity: entry.rarity || rel.rarity,
                        description: String(rel.description || '').trim() || entry.description || ''
                    };
                }

                if (!rawName || rawName === 'undefined' || /^relic\s*#\d+$/i.test(rawName)) {
                    return {
                        ...rel,
                        name: id ? `Unknown Relic (#${id})` : 'Unknown Relic',
                        description: String(rel.description || '').trim() || 'Nieuwe game-relic (nog niet in database)'
                    };
                }

                return rel;
            });
        }

        return fullData;
    };

    window.syncTowerRemoteDB = async function syncTowerRemoteDB() {
        try {
            const res = await fetch(`${REMOTE_DB_URL}?t=${Math.floor(Date.now() / 60000)}`, { cache: 'no-store' });
            if (!res.ok) return window.TOWER_REMOTE_DB;
            const freshDb = await res.json();
            if (freshDb && typeof freshDb === 'object') {
                window.TOWER_REMOTE_DB = freshDb;
                localStorage.setItem(REMOTE_DB_CACHE_KEY, JSON.stringify(freshDb));
                if (freshDb.appUpdate && isNewerVersion(freshDb.appUpdate.latestVersion, CURRENT_APP_VERSION)) {
                    window.showAppUpdateBanner(freshDb.appUpdate);
                }
                if (typeof ACTIVE_SLOT !== 'undefined' && typeof renderActivePage === 'function') {
                    renderActivePage(ACTIVE_SLOT);
                }
            }
        } catch (err) {
            console.warn('Offline modus actief, lokale database cache gebruikt:', err);
        }
        return window.TOWER_REMOTE_DB;
    };

    window.syncTowerRemoteDB();
})();
