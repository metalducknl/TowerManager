(() => {
    const CONSENT_KEY = 'TM_DATA_CONSENT_V1';
    const QUEUE_KEY = 'TM_PENDING_SYNC_QUEUE_V1';
    const SUPABASE_URL = '';
    const SUPABASE_ANON_KEY = '';

    window.getTowerDataConsent = function getTowerDataConsent() {
        return localStorage.getItem(CONSENT_KEY);
    };

    window.setTowerDataConsent = function setTowerDataConsent(status) {
        if (status === 'granted' || status === 'denied') {
            localStorage.setItem(CONSENT_KEY, status);
        } else {
            localStorage.removeItem(CONSENT_KEY);
        }
    };

    function buildAnonymizedPayload(fullData) {
        const raw = fullData?.fullRawPlayerData || fullData || {};
        const sdk = fullData?.sdk || {};
        return {
            exportedAt: raw.ExportedAt || new Date().toISOString(),
            versionNumber: raw.VersionNumber || null,
            currentTier: raw.CurrentTier ?? null,
            highestWaveThisTier: raw.HighestWaveThisTier ?? null,
            coins: raw.Coins ?? null,
            gems: raw.Gems ?? null,
            stones: raw.Stones ?? null,
            medals: raw.Medals ?? null,
            cells: raw.Cells ?? null,
            keys: raw.Keys ?? null,
            lifetime: sdk.lifetime?.values || null,
            cardsUnlocked: Array.isArray(sdk.cards?.cards) ? sdk.cards.cards.filter((c) => c.unlocked).length : 0,
            relicsUnlocked: Array.isArray(sdk.relics?.relics) ? sdk.relics.relics.filter((r) => r.unlocked).length : 0,
            syncedAt: new Date().toISOString()
        };
    }

    async function flushSyncQueue() {
        if (window.getTowerDataConsent() !== 'granted') return;
        let queue = [];
        try { queue = JSON.parse(localStorage.getItem(QUEUE_KEY) || '[]'); } catch { queue = []; }
        if (!Array.isArray(queue) || queue.length === 0) return;

        if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return;

        try {
            const res = await fetch(`${SUPABASE_URL}/rest/v1/player_exports`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'apikey': SUPABASE_ANON_KEY,
                    'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
                    'Prefer': 'return=minimal'
                },
                body: JSON.stringify(queue)
            });
            if (res.ok) localStorage.removeItem(QUEUE_KEY);
        } catch (err) {
            console.warn('Cloud sync failed, kept in local queue:', err);
        }
    }

    window.saveTowerDataWithConsent = async function saveTowerDataWithConsent(fullData) {
        if (window.getTowerDataConsent() !== 'granted') return;
        const payload = buildAnonymizedPayload(fullData);
        let queue = [];
        try { queue = JSON.parse(localStorage.getItem(QUEUE_KEY) || '[]'); } catch { queue = []; }
        if (!Array.isArray(queue)) queue = [];
        queue.push(payload);
        if (queue.length > 25) queue = queue.slice(-25);
        try { localStorage.setItem(QUEUE_KEY, JSON.stringify(queue)); } catch {}
        await flushSyncQueue();
    };

    window.showDataConsentModal = function showDataConsentModal(onResolved) {
        if (document.getElementById('tm-consent-modal')) return;

        const overlay = document.createElement('div');
        overlay.id = 'tm-consent-modal';
        overlay.style.cssText = 'position:fixed;inset:0;z-index:100000;background:rgba(4,5,10,0.86);display:flex;align-items:center;justify-content:center;padding:16px;font-family:system-ui,sans-serif;';

        overlay.innerHTML = `
            <div style="width:100%;max-width:480px;background:linear-gradient(180deg,#0f172a,#080d1a);border:1.5px solid #38bdf8;border-top:3px solid #38bdf8;border-radius:16px;padding:22px 24px;box-shadow:0 24px 60px rgba(0,0,0,0.85);color:#e2e8f0;display:flex;flex-direction:column;gap:14px;">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                    <span style="color:#38bdf8;font-size:0.72rem;font-weight:900;letter-spacing:1.2px;text-transform:uppercase;">TowerManager &bull; Data &amp; Privacy</span>
                    <span style="background:rgba(56,189,248,0.14);border:1px solid rgba(56,189,248,0.35);color:#7dd3fc;font-size:0.68rem;font-weight:800;padding:2px 8px;border-radius:999px;">Optional</span>
                </div>
                <h3 style="margin:0;color:#ffffff;font-size:1.15rem;font-weight:900;">Share anonymous progression data?</h3>
                <p style="margin:0;color:#94a3b8;font-size:0.84rem;line-height:1.5;">
                    Your save file always stays locally in your browser. If you opt in, anonymized progression stats (such as highest tier/wave, unlocked cards, and relics) may be synced to improve community leaderboards and meta analytics.
                </p>
                <div style="background:#0b1222;border:1px solid rgba(148,163,184,0.2);border-radius:10px;padding:10px 12px;font-size:0.78rem;color:#cbd5e1;line-height:1.45;">
                    <strong style="color:#38bdf8;">Privacy guarantee:</strong> No personal account credentials are shared, and you can change this preference anytime.
                </div>
                <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:4px;">
                    <button id="tm-consent-accept" type="button" style="flex:1;min-width:160px;background:#38bdf8;color:#050811;border:none;border-radius:9px;padding:10px 14px;font-size:0.84rem;font-weight:900;cursor:pointer;">Agree &amp; Share Data</button>
                    <button id="tm-consent-decline" type="button" style="flex:1;min-width:160px;background:#1e293b;color:#cbd5e1;border:1px solid rgba(148,163,184,0.3);border-radius:9px;padding:10px 14px;font-size:0.84rem;font-weight:800;cursor:pointer;">No, Keep Local Only</button>
                </div>
            </div>
        `;

        document.body.appendChild(overlay);

        const finish = (choice) => {
            window.setTowerDataConsent(choice);
            overlay.remove();
            if (choice === 'granted') flushSyncQueue();
            if (typeof onResolved === 'function') onResolved(choice);
        };

        document.getElementById('tm-consent-accept').onclick = () => finish('granted');
        document.getElementById('tm-consent-decline').onclick = () => finish('denied');
    };

    window.addEventListener('DOMContentLoaded', () => {
        const current = window.getTowerDataConsent();
        if (!current) {
            setTimeout(() => window.showDataConsentModal(), 400);
        } else if (current === 'granted') {
            flushSyncQueue();
        }
    });
})();
