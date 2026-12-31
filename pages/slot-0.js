window.TOWER_PAGES = window.TOWER_PAGES || {};

window.TOWER_PAGES.slot0 = function renderWelcomePage({ fullData, raw, isAdmin }) {
    const r = fullData?.fullRawPlayerData || raw || {};
    const sdk = fullData?.sdk || {};
    const p = sdk.playerInfo || {};
    const lt = sdk.lifetime?.values || {};
    const ep = sdk.effectivePaths || {};
    const ign = p.userName || p.UserName || p.name || r.UserName || r.userName || r.PlayerName || r.username || r.name || 'Defender';
    const SLIDE_DURATION = 15000;

    const getFirstSlot = (groupKey, fallbackSlot) => {
        if (typeof NAV_GROUPS !== 'undefined' && Array.isArray(NAV_GROUPS[groupKey]) && NAV_GROUPS[groupKey].length) {
            return Number(NAV_GROUPS[groupKey]?.slot) || fallbackSlot;
        }
        return fallbackSlot;
    };

    window.openSlideTarget = (groupKey, slotNum) => {
        const s = Number(slotNum) || 1;
        if (typeof selectNavSlot === 'function') {
            selectNavSlot(groupKey, s);
            return;
        }
        const sideBtn = document.querySelector(`#drop-${groupKey} .side-btn`);
        if (sideBtn) {
            sideBtn.click();
            return;
        }
        if (typeof renderActivePage === 'function') {
            renderActivePage(s);
        }
    };
    const slides = [
        {
            badge: 'DID YOU KNOW?',
            title: 'In the Tower Dashboard,',
            desc: 'You can check a snapshot of almost your entire profile, such as your <span style="color:#facc15;font-weight:800;">LTC</span>, <span style="color:#c084fc;font-weight:800;">currencies</span>, <span style="color:#38bdf8;font-weight:800;">highest waves</span>, and much more!',
            targetGroup: 'dashboard',
            targetSlot: 1,
            previewTitle: 'TOWER DASHBOARD // SNAPSHOT',
            rows: [
                { k: 'Lifetime Coins (LTC)', v: lt.coinsEarned || 'N/A' },
                { k: 'Gems / Stones', v: `${typeof fmtVal === 'function' ? fmtVal(r.Gems || 0) : (r.Gems || 0)} / ${typeof fmtVal === 'function' ? fmtVal(r.Stones || r.UltimateWeaponStones || 0) : (r.Stones || r.UltimateWeaponStones || 0)}` },
                { k: 'Highest Wave', v: (() => {
                    const arr = Array.isArray(r.HighestWaveThisTier) ? r.HighestWaveThisTier : [];
                    let bestTier = 0, bestWave = 0;
                    for (let t = 1; t < arr.length; t++) {
                        const w = Number(arr[t]) || 0;
                        if (w > bestWave) { bestWave = w; bestTier = t; }
                    }
                    return bestWave > 0 ? `T${bestTier} • W${bestWave.toLocaleString()}` : 'N/A';
                })() }
            ]
        },
        {
            badge: 'DID YOU KNOW?',
            title: 'In Path to Max,',
            desc: 'Track your <span style="color:#38bdf8;font-weight:800;">active labs</span>, <span style="color:#fb923c;font-weight:800;">workshop levels</span>, and <span style="color:#4ade80;font-weight:800;">upgrade progress</span> to plan your next best move.',
            targetGroup: 'optimizer',
            targetSlot: getFirstSlot('optimizer', 8),
            previewTitle: 'PATH TO MAX // SNAPSHOT',
            rows: [
                { k: 'Researches Complete', v: sdk.labs?.researchesComplete !== undefined ? String(sdk.labs.researchesComplete) : 'N/A' },
                { k: 'Workshop Upgrades', v: sdk.workshop?.meta?.totalUpgradesBought ? (typeof fmtVal === 'function' ? fmtVal(sdk.workshop.meta.totalUpgradesBought) : String(sdk.workshop.meta.totalUpgradesBought)) : 'N/A' },
                { k: 'Maxed Labs', v: sdk.labs?.maxedCount !== undefined ? String(sdk.labs.maxedCount) : 'N/A' }
            ]
        },
        {
            badge: 'DID YOU KNOW?',
            title: 'In Calculators & Sim,',
            desc: 'Calculate <span style="color:#f43f5e;font-weight:800;">upgrade costs</span>, <span style="color:#facc15;font-weight:800;">coin income</span>, and <span style="color:#38bdf8;font-weight:800;">wave scaling</span> before spending any resources.',
            targetGroup: 'calculators',
            targetSlot: getFirstSlot('calculators', 13),
            previewTitle: 'CALCULATORS // SNAPSHOT',
            rows: [
                { k: 'Recent Coins / Hr', v: lt.recentCoinsPerHour || 'N/A' },
                { k: 'Card Slots', v: sdk.cards?.slotsUnlocked !== undefined ? `${sdk.cards.slotsUnlocked} Unlocked` : 'N/A' },
                { k: 'Ultimate Weapons', v: Array.isArray(sdk.ultimateWeapons?.slots) ? `${sdk.ultimateWeapons.slots.filter(u => u.unlocked).length} / ${sdk.ultimateWeapons.slots.length}` : 'N/A' }
            ]
        },
        {
            badge: 'DID YOU KNOW?',
            title: 'In the Tower Codex & Wiki,',
            desc: 'Browse your unlocked <span style="color:#facc15;font-weight:800;">relics</span>, <span style="color:#f472b6;font-weight:800;">themes</span>, and <span style="color:#38bdf8;font-weight:800;">game reference data</span> without leaving the app.',
            targetGroup: 'codex',
            targetSlot: getFirstSlot('codex', 17),
            previewTitle: 'CODEX & WIKI // SNAPSHOT',
            rows: [
                { k: 'Relics Unlocked', v: sdk.relics?.unlockedCount !== undefined ? `${sdk.relics.unlockedCount} / ${sdk.relics.relics?.length || 0}` : 'N/A' },
                { k: 'Themes Collected', v: Array.isArray(sdk.themes) ? String(sdk.themes.length) : 'N/A' },
                { k: 'Guardian Skins', v: Array.isArray(sdk.guardians?.skins) ? `${sdk.guardians.skins.filter(s => s.unlocked).length} Unlocked` : 'N/A' }
            ]
        }
    ];
    if (!document.getElementById('billboardAnimStyle')) {
        const st = document.createElement('style');
        st.id = 'billboardAnimStyle';
        st.textContent = `
            @keyframes bbSlowLeft { from { opacity: 0; transform: translateX(42px); } to { opacity: 1; transform: translateX(0); } }
            @keyframes bbSlowRight { from { opacity: 0; transform: translateX(-42px); } to { opacity: 1; transform: translateX(0); } }
            @keyframes bbSlowCard { from { opacity: 0; transform: translateY(22px) scale(0.97); } to { opacity: 1; transform: translateY(0) scale(1); } }
        `;
        document.head.appendChild(st);
    }

    const getPauseIcon = (p) => p
        ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="9" y1="5" x2="9" y2="19"/><line x1="15" y1="5" x2="15" y2="19"/><line x1="4" y1="20" x2="20" y2="4"/></svg>`
        : `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="9" y1="5" x2="9" y2="19"/><line x1="15" y1="5" x2="15" y2="19"/></svg>`;

    if (window.__W_IDX === undefined) window.__W_IDX = 0;
    if (window.__W_DIR === undefined) window.__W_DIR = 1;
    window.__W_PAUSED = false;
    window.__W_REMAINING = SLIDE_DURATION;
    window.__W_STARTED_AT = Date.now();

    const total = slides.length;
    const idx = ((Number(window.__W_IDX) || 0) % total + total) % total;
    const cur = slides[idx];
    const isPaused = false;
    const animName = window.__W_DIR >= 0 ? 'bbSlowLeft' : 'bbSlowRight';

    const scheduleNextSlide = (delayMs) => {
        if (window.__W_TMR) clearTimeout(window.__W_TMR);
        if (window.__W_PAUSED) return;
        window.__W_STARTED_AT = Date.now();
        window.__W_REMAINING = delayMs;
        window.__W_TMR = setTimeout(() => {
            if (typeof ACTIVE_SLOT !== 'undefined' && Number(ACTIVE_SLOT) === 0 && !window.__W_PAUSED && document.getElementById('billboardRoot')) {
                window.setWelcomeSlide((Number(window.__W_IDX) || 0) + 1);
            }
        }, delayMs);
    };

    window.setWelcomeSlide = (n) => {
        const prev = Number(window.__W_IDX) || 0;
        window.__W_DIR = Number(n) >= prev ? 1 : -1;
        window.__W_IDX = ((Number(n) || 0) % total + total) % total;
        if (typeof renderActivePage === 'function' && Number(ACTIVE_SLOT) === 0) renderActivePage(0);
    };

    window.toggleWelcomePause = () => {
        window.__W_PAUSED = !window.__W_PAUSED;
        const paused = window.__W_PAUSED;

        const heroText = document.getElementById('bbHeroText');
        const heroCard = document.getElementById('bbHeroCard');
        if (paused) {
            if (heroText) { heroText.style.animation = 'none'; heroText.style.opacity = '1'; heroText.style.transform = 'none'; }
            if (heroCard) { heroCard.style.animation = 'none'; heroCard.style.opacity = '1'; heroCard.style.transform = 'none'; }
        }

        const btn = document.getElementById('bbPauseBtn');
        if (btn) {
            btn.innerHTML = getPauseIcon(paused);
            btn.title = paused ? 'Resume slideshow' : 'Pause slideshow';
            btn.style.background = paused ? 'rgba(56,189,248,0.22)' : '#0b1222';
            btn.style.borderColor = paused ? '#38bdf8' : 'rgba(56,189,248,0.38)';
            btn.style.color = paused ? '#ffffff' : '#38bdf8';
            btn.style.boxShadow = paused ? '0 0 14px rgba(56,189,248,0.35)' : 'none';
        }

        if (paused) {
            if (window.__W_TMR) clearTimeout(window.__W_TMR);
            const elapsed = Date.now() - (window.__W_STARTED_AT || Date.now());
            window.__W_REMAINING = Math.max(800, (window.__W_REMAINING || SLIDE_DURATION) - elapsed);
        } else {
            scheduleNextSlide(window.__W_REMAINING || SLIDE_DURATION);
        }
    };

    scheduleNextSlide(SLIDE_DURATION);
    const towerHexLogo = `<svg width="46" height="46" viewBox="0 0 256 256" fill="none" style="flex-shrink:0;filter:drop-shadow(0 0 10px rgba(56,189,248,0.45));">
        <polygon points="128,14 228,72 228,184 128,242 28,184 28,72" fill="#080d1a" stroke="#38bdf8" stroke-width="9"/>
        <polygon points="78,196 178,196 170,182 86,182" fill="#0f2942" stroke="#38bdf8" stroke-width="5"/>
        <polygon points="94,182 162,182 154,94 102,94" fill="#080d1a" stroke="#38bdf8" stroke-width="6"/>
        <line x1="128" y1="108" x2="128" y2="170" stroke="#7dd3fc" stroke-width="5" stroke-linecap="round"/>
        <circle cx="128" cy="134" r="9" fill="#04050a" stroke="#ffffff" stroke-width="4"/>
        <polygon points="88,94 168,94 174,72 154,72 154,82 138,82 138,72 118,72 118,82 102,82 102,72 82,72" fill="#0f2942" stroke="#7dd3fc" stroke-width="5" stroke-linejoin="round"/>
        <polygon points="128,36 140,52 128,64 116,52" fill="#38bdf8" stroke="#ffffff" stroke-width="3.5"/>
    </svg>`;

    const previewRowsHtml = cur.rows.map((row) => `
        <div style="background:rgba(8,13,26,0.9);border:1px solid rgba(56,189,248,0.35);box-shadow:0 0 12px rgba(56,189,248,0.1);border-radius:10px;padding:12px 14px;display:flex;justify-content:space-between;align-items:center;gap:12px;">
            <span style="color:#cbd5e1;font-size:0.8rem;font-weight:800;">${row.k}</span>
            <span style="color:#38bdf8;font-size:0.82rem;font-weight:900;font-family:Consolas,monospace;text-shadow:0 0 8px rgba(56,189,248,0.35);">${row.v}</span>
        </div>
    `).join('');

    return `<div id="billboardRoot" style="height:calc(100vh - 148px);background:linear-gradient(180deg,rgba(15,23,42,0.94),rgba(7,11,22,0.98));border:1px solid rgba(56,189,248,0.38);border-top:3px solid #38bdf8;border-radius:18px;padding:clamp(22px,2.8vw,34px);box-shadow:0 24px 65px rgba(0,0,0,0.78);display:flex;flex-direction:column;justify-content:space-between;gap:18px;">
        <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:16px;padding-bottom:14px;border-bottom:1px solid rgba(56,189,248,0.22);">
            <div style="display:flex;align-items:center;gap:14px;text-align:left;">
                ${towerHexLogo}
                <div>
                    <div style="color:#38bdf8;font-size:0.7rem;font-weight:800;letter-spacing:1.4px;text-transform:uppercase;margin-bottom:3px;">The Tower &bull; Home</div>
                    <h2 style="color:#f8fafc;font-size:clamp(1.45rem,2.3vw,1.95rem);font-weight:900;line-height:1.15;display:flex;align-items:center;gap:10px;">Welcome, <span style="border-left:4px solid ${isAdmin ? '#ef4444' : '#38bdf8'};padding-left:10px;color:#ffffff;">${ign}</span></h2>
                    <div style="color:#94a3b8;font-size:0.86rem;margin-top:4px;">Your Tower save is synced and ready. Explore what you can do below.</div>
                </div>
            </div>
            <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
                <button type="button" onclick="window.setWelcomeSlide(${idx - 1})" title="Previous slide" style="background:#0b1222;border:1px solid rgba(56,189,248,0.42);color:#38bdf8;border-radius:8px;width:36px;height:36px;font-weight:900;cursor:pointer;">&#9664;</button>
                <button type="button" id="bbPauseBtn" onclick="window.toggleWelcomePause()" title="Pause slideshow" style="background:#0b1222;border:1px solid rgba(56,189,248,0.42);color:#38bdf8;border-radius:8px;width:36px;height:36px;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;">${getPauseIcon(isPaused)}</button>
                <button type="button" onclick="window.setWelcomeSlide(${idx + 1})" title="Next slide" style="background:#0b1222;border:1px solid rgba(56,189,248,0.42);color:#38bdf8;border-radius:8px;width:36px;height:36px;font-weight:900;cursor:pointer;">&#9654;</button>
            </div>
        </div>

        <div style="position:relative;flex:1;background:radial-gradient(circle at 18% 30%,rgba(56,189,248,0.18),transparent 55%),radial-gradient(circle at 85% 75%,rgba(14,165,233,0.14),transparent 55%),linear-gradient(135deg,#0c192e 0%,#070c18 100%);border:1px solid rgba(56,189,248,0.38);box-shadow:inset 0 0 28px rgba(56,189,248,0.08);border-radius:16px;padding:clamp(28px,3.6vw,48px);padding-bottom:74px;display:grid;grid-template-columns:1.35fr 1fr;align-items:center;gap:32px;text-align:left;overflow:hidden;">
            <div id="bbHeroText" style="animation:${animName} 1.8s cubic-bezier(0.22,1,0.36,1) both;">
                <div style="display:inline-block;background:rgba(56,189,248,0.14);border:1px solid rgba(56,189,248,0.55);border-radius:999px;padding:7px 20px;color:#38bdf8;font-size:clamp(1.15rem,1.8vw,1.45rem);font-weight:900;letter-spacing:1px;margin-bottom:18px;box-shadow:0 0 18px rgba(56,189,248,0.28);">${cur.badge}</div>
                <h1 style="color:#ffffff;font-size:clamp(1.35rem,2vw,1.7rem);font-weight:900;line-height:1.25;margin-bottom:10px;letter-spacing:-0.2px;">${cur.title}</h1>
                <p style="color:#cbd5e1;font-size:1.05rem;line-height:1.65;max-width:520px;">${cur.desc}</p>
            </div>

            <div id="bbHeroCard" style="animation:bbSlowCard 1.95s cubic-bezier(0.22,1,0.36,1) 0.15s both;background:rgba(11,18,34,0.92);border:1px solid rgba(56,189,248,0.42);border-top:2.5px solid #38bdf8;border-radius:14px;padding:20px;box-shadow:0 16px 40px rgba(0,0,0,0.55),0 0 20px rgba(56,189,248,0.12);display:flex;flex-direction:column;gap:12px;">
                <div style="background:rgba(56,189,248,0.14);border:1px solid rgba(56,189,248,0.48);border-radius:7px;padding:6px 10px;color:#38bdf8;font-size:0.7rem;font-weight:900;letter-spacing:0.9px;text-align:center;box-shadow:0 0 12px rgba(56,189,248,0.2);">${cur.previewTitle}</div>
                ${previewRowsHtml}
            </div>

            <button type="button" onclick="window.openSlideTarget('${cur.targetGroup}',${cur.targetSlot})" style="position:absolute;right:24px;bottom:20px;background:linear-gradient(135deg,#38bdf8,#0284c7);border:1px solid #bae6fd;color:#04050a;padding:10px 22px;border-radius:10px;font-size:0.86rem;font-weight:900;letter-spacing:0.4px;cursor:pointer;box-shadow:0 0 22px rgba(56,189,248,0.55);display:inline-flex;align-items:center;gap:8px;z-index:10;">
                <span>Click to view</span>
                <span>&#10140;</span>
            </button>
        </div>
    </div>`;
};
