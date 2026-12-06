(() => {
    const CONSENT_STORAGE_KEY = 'TM_CLOUD_CONSENT_V1';
    const SUPABASE_URL = 'https://JOUW-PROJECT-ID.supabase.co';
    const SUPABASE_ANON_KEY = 'JOUW_PUBLIC_ANON_KEY';

    window.getTowerCloudConsent = () => localStorage.getItem(CONSENT_STORAGE_KEY);

    window.resetTowerCloudConsent = () => {
        localStorage.removeItem(CONSENT_STORAGE_KEY);
        window.showTowerConsentModal();
    };

    window.showTowerConsentModal = function showTowerConsentModal(onDecision) {
        if (document.getElementById('tm-consent-overlay')) return;

        const overlay = document.createElement('div');
        overlay.id = 'tm-consent-overlay';
        overlay.style.cssText = 'position:fixed;inset:0;z-index:100000;background:rgba(5,8,17,0.86);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:18px;font-family:system-ui,sans-serif;';

        overlay.innerHTML = `
            <div style="max-width:460px;width:100%;background:linear-gradient(180deg,#0f172a,#090f1d);border:1.5px solid #38bdf8;border-radius:16px;padding:22px 24px;box-shadow:0 24px 60px rgba(0,0,0,0.8);color:#ffffff;display:flex;flex-direction:column;gap:14px;">
                <div style="display:flex;align-items:center;justify-content:space-between;">
                    <span style="color:#38bdf8;font-size:0.72rem;font-weight:900;letter-spacing:1.2px;text-transform:uppercase;">TowerManager &bull; Privacy</span>
                    <span style="background:rgba(56,189,248,0.14);border:1px solid rgba(56,189,248,0.35);color:#7dd3fc;font-size:0.68rem;font-weight:800;padding:2px 8px;border-radius:999px;">Eerste keer opstarten</span>
                </div>
                <h3 style="margin:0;font-size:1.2rem;font-weight:900;">Playerdata opslaan in de database?</h3>
                <p style="margin:0;color:#cbd5e1;font-size:0.86rem;line-height:1.5;">
                    Om je voortgang te bewaren en op andere apparaten terug te laden, kan TowerManager <strong>alleen je geïmporteerde Tower-speldata</strong> opslaan (stats, labs, cards, modules en relics).
                </p>
                <div style="background:#0b1222;border:1px solid rgba(148,163,184,0.2);border-radius:10px;padding:10px 12px;color:#94a3b8;font-size:0.78rem;line-height:1.45;">
                    &bull; Er worden <strong>geen</strong> wachtwoorden, e-mailadressen of accountgegevens opgeslagen.<br>
                    &bull; Kies je voor weigeren, dan blijft alles 100% lokaal op je eigen apparaat.
                </div>
                <div style="display:flex;gap:10px;margin-top:4px;">
                    <button id="tm-consent-accept" type="button" style="flex:1;background:#38bdf8;color:#050811;border:none;border-radius:10px;padding:10px 14px;font-size:0.84rem;font-weight:900;cursor:pointer;">Akkoord &amp; Opslaan</button>
                    <button id="tm-consent-decline" type="button" style="background:#1e293b;color:#cbd5e1;border:1px solid rgba(148,163,184,0.3);border-radius:10px;padding:10px 14px;font-size:0.84rem;font-weight:800;cursor:pointer;">Alleen lokaal</button>
                </div>
            </div>
        `;

        document.body.appendChild(overlay);

        document.getElementById('tm-consent-accept').onclick = () => {
            localStorage.setItem(CONSENT_STORAGE_KEY, 'accepted');
            overlay.remove();
            if (typeof onDecision === 'function') onDecision(true);
        };

        document.getElementById('tm-consent-decline').onclick = () => {
            localStorage.setItem(CONSENT_STORAGE_KEY, 'declined');
            overlay.remove();
            if (typeof onDecision === 'function') onDecision(false);
        };
    };

    function extractPureTowerData(fullData) {
        const sdk = fullData?.sdk || {};
        const raw = fullData?.fullRawPlayerData || {};
        return {
            player_id: String(raw.playerId || raw.id || sdk.player?.id || '').trim(),
            player_name: String(raw.playerName || raw.username || sdk.player?.name || 'Tower Player').trim(),
            game_version: String(raw.version || sdk.version || '').trim(),
            tower_data: {
                overview: sdk.overview || {},
                workshop: sdk.workshop || {},
                labs: sdk.labs || {},
                cards: sdk.cards || {},
                modules: sdk.modules || {},
                ultimateWeapons: sdk.ultimateWeapons || {},
                bots: sdk.bots || {},
                guardians: sdk.guardians || {},
                themes: sdk.themes || {},
                relics: sdk.relics || {},
                vault: sdk.vault || {},
                stats: {
                    coins: raw.Coins ?? raw.coins ?? 0,
                    gems: raw.Gems ?? raw.gems ?? 0,
                    medals: raw.Medals ?? raw.medals ?? 0,
                    stones: raw.Stones ?? raw.stones ?? 0,
                    bits: raw.Bits ?? raw.bits ?? 0,
                    highestTiers: raw.highestWavePerTier || raw.tiers || {}
                }
            }
        };
    }

    window.saveTowerDataWithConsent = async function saveTowerDataWithConsent(fullData) {
        if (window.getTowerCloudConsent() !== 'accepted') return false;
        if (!SUPABASE_URL.startsWith('https://') || SUPABASE_URL.includes('JOUW-PROJECT-ID')) return false;
        const payload = extractPureTowerData(fullData);
        if (!payload.player_id) return false;

        try {
            const res = await fetch(`${SUPABASE_URL}/rest/v1/player_saves`, {
                method: 'POST',
                headers: {
                    'apikey': SUPABASE_ANON_KEY,
                    'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
                    'Content-Type': 'application/json',
                    'Prefer': 'resolution=merge-duplicates'
                },
                body: JSON.stringify({ ...payload, updated_at: new Date().toISOString() })
            });
            return res.ok;
        } catch {
            return false;
        }
    };

    window.addEventListener('DOMContentLoaded', () => {
        if (!window.getTowerCloudConsent()) {
            window.showTowerConsentModal();
        }
    });
})();
