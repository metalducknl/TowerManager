(function startTowerMiniGame() {
    const layer = document.getElementById('fleetLayer');
    const loginView = document.getElementById('loginView');
    const startBtn = document.getElementById('startTowerBtn');
    const centerTower = document.getElementById('centerTower');
    const dwRing = document.getElementById('deathWaveRing');
    const gameHud = document.getElementById('gameHud');
    const hudScore = document.getElementById('hudScore');
    const hudBest = document.getElementById('hudBest');
    const hudWaveTag = document.getElementById('hudWaveTag');
    const toast = document.getElementById('gameOverToast');
    if (!layer) return;

    function getTop3() {
        try {
            const raw = JSON.parse(localStorage.getItem('towerMiniTop3') || '[]');
            return Array.isArray(raw) ? raw.map(Number).filter((n) => n > 0).slice(0, 3) : [];
        } catch (_) { return []; }
    }

    function renderLoginLeaderboard() {
        const box = document.getElementById('loginLeaderboard');
        if (!box) return;
        const top3 = getTop3();
        if (top3.length === 0) { box.innerHTML = ''; return; }
        const colors = ['#facc15', '#cbd5e1', '#fb923c'];
        box.innerHTML = `<div style="margin-top:18px;padding-top:14px;border-top:1px solid rgba(148,163,184,0.14);">
            <div style="color:#38bdf8;font-size:0.72rem;font-weight:800;letter-spacing:1.2px;text-transform:uppercase;margin-bottom:8px;">Top 3 Highscores</div>
            <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
                ${top3.map((v, i) => `<span style="background:rgba(15,23,42,0.9);border:1px solid rgba(56,189,248,0.28);padding:6px 12px;border-radius:8px;font-size:0.82rem;font-weight:800;"><strong style="color:${colors.at(i) || '#38bdf8'};">#${i + 1}</strong> ${v.toLocaleString('en-US')}</span>`).join('')}
            </div>
        </div>`;
    }

    function recordScore(pts) {
        if (!pts || pts <= 0) return;
        const list = getTop3();
        list.push(Number(pts));
        list.sort((a, b) => b - a);
        const top3 = list.slice(0, 3);
        localStorage.setItem('towerMiniTop3', JSON.stringify(top3));
        localStorage.setItem('towerMiniBest', String(top3.at(0) || 0));
        renderLoginLeaderboard();
    }

    renderLoginLeaderboard();
    const UW_DEFS = [
        { id: 'cl',  name: 'Chain Lightning',  color: '#38bdf8', desc: 'Klik op een enemy vernietigt ook 1 enemy dichtbij.' },
        { id: 'sm',  name: 'Smart Missiles',   color: '#f97316', desc: 'Elke 250 score: 4 raketten op random enemies (-50% score).' },
        { id: 'dw',  name: 'Death Wave',       color: '#f43f5e', desc: 'Rode schokgolf veegt het scherm schoon (-50% score).' },
        { id: 'cf',  name: 'Chrono Field',     color: '#60a5fa', desc: 'Elke 500 score: vertraagt alle enemies met 80% voor 5s.' },
        { id: 'ilm', name: 'Inner Land Mines', color: '#4ade80', desc: 'Elke 500 score: 5 landmijnen rond je tower (insta-kill, 0 score).' },
        { id: 'bh',  name: 'Black Hole',       color: '#a855f7', desc: 'Zwart gat naast de tower (50% dekking, 1 HP/s, -50% score).' },
        { id: 'sl',  name: 'Spotlight',        color: '#facc15', desc: 'Elke 150 score: 45° bundel vanaf tower (2x damage voor 10s).' },
        { id: 'md',  name: 'Mastery Damage',   color: '#ec4899', desc: 'Elke 500 score: schiet 5s lang razendsnel max-damage projectielen op enemies!' }
    ];

    let towerMode = false, draftPaused = false, score = 0;
    let bestScore = Number(getTop3().at(0) || localStorage.getItem('towerMiniBest') || 0);
    let nextBossScore = 100, dwActiveUntil = 0, dwRadius = 0, lastSpawn = 0;
    let lastFrameTime = performance.now();

    let ownedUWs = new Set();
    let nextSmScore = 250, nextCfScore = 500, nextIlmScore = 500, nextSlScore = 150, nextMdScore = 500;
    let cfActiveUntil = 0, slActiveUntil = 0, slAngle = 0, mdActiveUntil = 0, lastMdShot = 0;

    const TOWER_HIT_RADIUS = 34, BASE_SPEED = 1.45;
    const TYPES = {
        basic:  { name: 'Basic',  size: 24, r: 12, hp: 1,  pts: 5,  speedMult: 1.00, core: '#ffd6d6', neon: '#ff2a2a', glow: 'rgba(255,42,42,0.95)' },
        fast:   { name: 'Fast',   size: 34, r: 17, hp: 1,  pts: 7,  speedMult: 1.05, core: '#fffbd1', neon: '#ffe600', glow: 'rgba(255,230,0,0.95)' },
        tank:   { name: 'Tank',   size: 46, r: 23, hp: 4,  pts: 15, speedMult: 0.55, core: '#ffebd1', neon: '#ff9500', glow: 'rgba(255,149,0,0.95)' },
        ranged: { name: 'Ranged', size: 24, r: 12, hp: 1,  pts: 10, speedMult: 0.95, core: '#d6fff9', neon: '#00f5d4', glow: 'rgba(0,245,212,0.95)', isRanged: true },
        boss:   { name: 'Boss',   size: 74, r: 37, hp: 10, pts: 50, speedMult: 0.25, core: '#fbd6ff', neon: '#d926ff', glow: 'rgba(217,38,255,0.95)', isBoss: true }
    };

    const enemies = [], projectiles = [], missiles = [], mines = [], masteryShots = [];
    const bhEl = document.createElement('div');
    bhEl.style.cssText = 'display:none;position:fixed;border-radius:50%;pointer-events:none;z-index:2;border:2px dashed rgba(168,85,247,0.65);background:radial-gradient(circle,#05020a 12%,rgba(168,85,247,0.22) 55%,transparent 75%);box-shadow:0 0 30px rgba(168,85,247,0.4);transform:translate(-50%,-50%);';
    layer.appendChild(bhEl);

    const slEl = document.createElement('div');
    slEl.style.cssText = 'display:none;position:fixed;left:50%;top:50%;width:120vmax;height:120vmax;pointer-events:none;z-index:2;background:conic-gradient(from -22.5deg at 50% 50%, rgba(250,204,21,0.22) 0deg, rgba(250,204,21,0.22) 45deg, transparent 45deg);transform-origin:50% 50%;';
    layer.appendChild(slEl);

    const draftOverlay = document.createElement('div');
    draftOverlay.style.cssText = 'display:none;position:fixed;inset:0;z-index:90;background:rgba(4,7,15,0.82);backdrop-filter:blur(6px);align-items:center;justify-content:center;padding:20px;pointer-events:auto;';
    document.body.appendChild(draftOverlay);

    function showWaveTag(text, color = '#f43f5e') {
        if (!hudWaveTag) return;
        hudWaveTag.textContent = text;
        hudWaveTag.style.color = color;
        hudWaveTag.style.display = 'inline';
        clearTimeout(hudWaveTag._t);
        hudWaveTag._t = setTimeout(() => { hudWaveTag.style.display = 'none'; }, 2600);
    }

    function spawnExplosion(x, y, spec, scaleMult = 1) {
        const blastSize = spec.size * 2.8 * scaleMult;
        const ring = document.createElement('div');
        ring.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:${blastSize}px;height:${blastSize}px;border-radius:50%;pointer-events:none;z-index:8;border:3px solid ${spec.core};background:radial-gradient(circle,${spec.core} 0%,${spec.glow} 38%,transparent 72%);box-shadow:0 0 22px ${spec.neon};transform:translate(-50%,-50%) scale(0.15);opacity:1;transition:transform 0.36s ease-out,opacity 0.36s ease-out;`;
        layer.appendChild(ring);
        requestAnimationFrame(() => { ring.style.transform = 'translate(-50%,-50%) scale(1.15)'; ring.style.opacity = '0'; });
        setTimeout(() => ring.remove(), 380);
    }

    function drawLightningBolt(x1, y1, x2, y2) {
        const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx) * (180 / Math.PI);
        const bolt = document.createElement('div');
        bolt.style.cssText = `position:fixed;left:${x1}px;top:${y1}px;width:${len}px;height:4px;background:#e0f2fe;box-shadow:0 0 12px #38bdf8,0 0 22px #0284c7;transform-origin:0 50%;transform:rotate(${ang}deg);pointer-events:none;z-index:9;opacity:1;transition:opacity 0.25s;`;
        layer.appendChild(bolt);
        requestAnimationFrame(() => { bolt.style.opacity = '0'; });
        setTimeout(() => bolt.remove(), 260);
    }
    function triggerDeathWave() {
        dwActiveUntil = performance.now() + 3000;
        dwRadius = 60;
        showWaveTag('DEATH WAVE ACTIVE', '#f43f5e');
        for (let i = enemies.length - 1; i >= 0; i--) {
            const e = enemies.at(i);
            if (e && !e.spec.isBoss) {
                spawnExplosion(e.x, e.y, e.spec, 0.9);
                addScore(Math.round(e.spec.pts * 0.5));
                e.el.remove();
                enemies.splice(i, 1);
            }
        }
        while (projectiles.length > 0) projectiles.pop().el.remove();
    }

    function fireSmartMissiles() {
        const W = window.innerWidth, H = window.innerHeight;
        showWaveTag('SMART MISSILES FIRED!', '#f97316');
        for (let i = 0; i < 4; i++) {
            const mEl = document.createElement('div');
            mEl.style.cssText = 'position:fixed;left:0;top:0;width:12px;height:12px;border-radius:50%;background:#ffedd5;border:2px solid #f97316;box-shadow:0 0 14px #f97316;pointer-events:none;z-index:8;';
            layer.appendChild(mEl);
            const target = enemies.length > 0 ? enemies[Math.floor(Math.random() * enemies.length)] : null;
            const ang = (Math.PI * 2 * i) / 4;
            missiles.push({ el: mEl, x: W / 2, y: H / 2, vx: Math.cos(ang) * 5, vy: Math.sin(ang) * 5, target });
        }
    }

    function spawnLandMines() {
        while (mines.length > 0) mines.pop().el.remove();
        const W = window.innerWidth, H = window.innerHeight;
        showWaveTag('INNER LAND MINES DEPLOYED!', '#4ade80');
        for (let i = 0; i < 5; i++) {
            const a = (Math.PI * 2 * i) / 5;
            const mx = W / 2 + Math.cos(a) * 86, my = H / 2 + Math.sin(a) * 86;
            const mEl = document.createElement('div');
            mEl.style.cssText = `position:fixed;left:${mx}px;top:${my}px;width:18px;height:18px;border-radius:50%;background:#052e16;border:2.5px solid #4ade80;box-shadow:0 0 14px #4ade80;transform:translate(-50%,-50%);pointer-events:none;z-index:5;`;
            layer.appendChild(mEl);
            mines.push({ el: mEl, x: mx, y: my, r: 9 });
        }
    }

    function fireMasteryShot(target) {
        const W = window.innerWidth, H = window.innerHeight;
        const sEl = document.createElement('div');
        sEl.style.cssText = 'position:fixed;left:0;top:0;width:12px;height:12px;border-radius:50%;background:#fdf2f8;border:2.5px solid #ec4899;box-shadow:0 0 16px #ec4899,0 0 28px #db2777;pointer-events:none;z-index:9;';
        layer.appendChild(sEl);
        const ang = Math.atan2(target.y - H / 2, target.x - W / 2);
        masteryShots.push({ el: sEl, x: W / 2, y: H / 2, vx: Math.cos(ang) * 14, vy: Math.sin(ang) * 14, target });
    }
    function addScore(pts) {
        if (pts <= 0) return;
        score += Math.round(pts);
        if (score > bestScore) bestScore = score;
        if (hudScore) hudScore.textContent = score;
        if (hudBest) hudBest.textContent = bestScore;
        if (!towerMode) return;

        if (score >= nextBossScore) { nextBossScore += 100; spawnEnemy(TYPES.boss); }
        if (ownedUWs.has('sm') && score >= nextSmScore) { while (score >= nextSmScore) nextSmScore += 250; fireSmartMissiles(); }
        if (ownedUWs.has('cf') && score >= nextCfScore) { while (score >= nextCfScore) nextCfScore += 500; cfActiveUntil = performance.now() + 5000; showWaveTag('CHRONO FIELD (80% SLOW - 5s)', '#60a5fa'); }
        if (ownedUWs.has('ilm') && score >= nextIlmScore) { while (score >= nextIlmScore) nextIlmScore += 500; spawnLandMines(); }
        if (ownedUWs.has('sl') && score >= nextSlScore) { while (score >= nextSlScore) nextSlScore += 150; slActiveUntil = performance.now() + 10000; slAngle = Math.random() * 360; showWaveTag('SPOTLIGHT (2X DMG - 10s)', '#facc15'); }
        if (ownedUWs.has('md') && score >= nextMdScore) { while (score >= nextMdScore) nextMdScore += 500; mdActiveUntil = performance.now() + 5000; showWaveTag('MASTERY DAMAGE ACTIVE (5s)!', '#ec4899'); }
    }

    function openBossDraft() {
        draftPaused = true;
        const unowned = UW_DEFS.filter((u) => !ownedUWs.has(u.id));
        const pool = unowned.length >= 3 ? unowned : UW_DEFS.slice();
        const choices = pool.sort(() => Math.random() - 0.5).slice(0, 3);

        draftOverlay.innerHTML = `
            <div style="background:linear-gradient(180deg,rgba(15,23,42,0.97),rgba(6,10,22,0.98));border:1px solid #facc15;box-shadow:0 0 38px rgba(250,204,21,0.35);border-radius:18px;padding:26px;max-width:760px;width:100%;text-align:center;">
                <div style="color:#facc15;font-size:0.75rem;font-weight:900;letter-spacing:1.5px;text-transform:uppercase;margin-bottom:4px;">Boss Defeated!</div>
                <h2 style="color:#ffffff;font-size:1.5rem;font-weight:900;margin-bottom:18px;">Choose Your Ultimate Weapon</h2>
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;">
                    ${choices.map((c) => `
                        <button type="button" data-uw="${c.id}" style="background:rgba(15,23,42,0.94);border:1px solid ${c.color};border-top:4px solid ${c.color};border-radius:12px;padding:16px;text-align:left;cursor:pointer;color:#f8fafc;">
                            <div style="color:${c.color};font-size:1.02rem;font-weight:900;margin-bottom:6px;">${c.name}</div>
                            <div style="color:#cbd5e1;font-size:0.82rem;line-height:1.4;">${c.desc}</div>
                        </button>
                    `).join('')}
                </div>
            </div>
        `;
        draftOverlay.style.display = 'flex';
        draftOverlay.querySelectorAll('button[data-uw]').forEach((btn) => {
            btn.onclick = () => {
                const id = btn.getAttribute('data-uw');
                ownedUWs.add(id);
                if (id === 'dw') triggerDeathWave();
                if (id === 'sm') fireSmartMissiles();
                if (id === 'cf') { cfActiveUntil = performance.now() + 5000; showWaveTag('CHRONO FIELD (80% SLOW)', '#60a5fa'); }
                if (id === 'ilm') spawnLandMines();
                if (id === 'sl') { slActiveUntil = performance.now() + 10000; slAngle = Math.random() * 360; showWaveTag('SPOTLIGHT (2X DMG)', '#facc15'); }
                if (id === 'bh') showWaveTag('BLACK HOLE ACTIVE!', '#a855f7');
                if (id === 'md') { mdActiveUntil = performance.now() + 5000; showWaveTag('MASTERY DAMAGE ACTIVE (5s)!', '#ec4899'); }
                draftOverlay.style.display = 'none';
                draftPaused = false;
                lastFrameTime = performance.now();
            };
        });
    }
    function clearAll() {
        while (enemies.length > 0) enemies.pop().el.remove();
        while (projectiles.length > 0) projectiles.pop().el.remove();
        while (missiles.length > 0) missiles.pop().el.remove();
        while (mines.length > 0) mines.pop().el.remove();
        while (masteryShots.length > 0) masteryShots.pop().el.remove();
        dwActiveUntil = 0; cfActiveUntil = 0; slActiveUntil = 0; mdActiveUntil = 0;
        draftPaused = false; draftOverlay.style.display = 'none';
        bhEl.style.display = 'none'; slEl.style.display = 'none';
        if (dwRing) dwRing.style.display = 'none';
        if (hudWaveTag) hudWaveTag.style.display = 'none';
    }

    function setTowerMode(active, wasHit) {
        const finalScore = score;
        if (towerMode && !active && finalScore > 0) recordScore(finalScore);
        towerMode = active;
        layer.style.pointerEvents = active ? 'auto' : 'none';
        layer.style.cursor = active ? 'crosshair' : 'default';
        clearAll(); ownedUWs.clear();
        if (active) {
            score = 0; bestScore = Number(getTop3().at(0) || bestScore);
            nextBossScore = 100; nextSmScore = 250; nextCfScore = 500; nextIlmScore = 500; nextSlScore = 150; nextMdScore = 500;
            if (hudScore) hudScore.textContent = '0';
            if (hudBest) hudBest.textContent = bestScore;
            if (loginView) loginView.style.display = 'none';
            if (centerTower) centerTower.style.display = 'block';
            if (gameHud) gameHud.style.display = 'flex';
            if (startBtn) startBtn.textContent = 'Back to Import';
            if (toast) toast.style.display = 'none';
        } else {
            if (centerTower) centerTower.style.display = 'none';
            if (gameHud) gameHud.style.display = 'none';
            if (loginView) loginView.style.display = 'block';
            if (startBtn) startBtn.textContent = 'Start The Tower';
            if (wasHit && toast) {
                toast.textContent = `TOWER DESTROYED! SCORE: ${finalScore}`;
                toast.style.display = 'block';
                setTimeout(() => { toast.style.display = 'none'; }, 3200);
            }
        }
    }

    if (startBtn) startBtn.onclick = () => setTowerMode(!towerMode, false);

    function pickRandomStandardType() {
        const r = Math.random();
        if (r < 0.42) return TYPES.basic;
        if (r < 0.68) return TYPES.fast;
        if (r < 0.86) return TYPES.ranged;
        return TYPES.tank;
    }

    function isInsideSpotlight(x, y, now) {
        if (now >= slActiveUntil) return false;
        const W = window.innerWidth, H = window.innerHeight;
        const angToEnemy = (Math.atan2(y - H / 2, x - W / 2) * 180 / Math.PI + 90 + 360) % 360;
        const beamCenter = (slAngle % 360 + 360) % 360;
        let diff = Math.abs(angToEnemy - beamCenter);
        if (diff > 180) diff = 360 - diff;
        return diff <= 22.5;
    }

    function killEnemyObj(obj, scoreMult = 1, allowChain = false) {
        const idx = enemies.indexOf(obj);
        if (idx === -1) return;
        const ex = obj.x, ey = obj.y, wasBoss = obj.spec.isBoss;
        spawnExplosion(ex, ey, obj.spec);
        obj.el.remove();
        enemies.splice(idx, 1);
        addScore(obj.spec.pts * scoreMult);
        if (allowChain && ownedUWs.has('cl') && enemies.length > 0) {
            let nearest = null, bestD = 260;
            for (const other of enemies) {
                const d = Math.hypot(other.x - ex, other.y - ey);
                if (d < bestD) { bestD = d; nearest = other; }
            }
            if (nearest) { drawLightningBolt(ex, ey, nearest.x, nearest.y); killEnemyObj(nearest, 1, false); }
        }
        if (wasBoss && towerMode && !draftPaused) openBossDraft();
    }

    function damageEnemy(obj, dmg = 1, scoreMult = 1, allowChain = false) {
        if (enemies.indexOf(obj) === -1) return;
        obj.hp -= dmg;
        if (obj.hp <= 0) killEnemyObj(obj, scoreMult, allowChain);
        else {
            if (obj.hpLabel) obj.hpLabel.textContent = Math.ceil(obj.hp);
            obj.el.style.filter = 'brightness(2)';
            setTimeout(() => { if (obj.el) obj.el.style.filter = ''; }, 70);
        }
    }
    function fireRangedShot(obj) {
        const W = window.innerWidth, H = window.innerHeight;
        const pEl = document.createElement('div');
        pEl.style.cssText = 'position:fixed;left:0;top:0;width:10px;height:10px;border-radius:50%;background:#ffffff;border:2px solid #00f5d4;box-shadow:0 0 12px #00f5d4;pointer-events:none;z-index:7;';
        layer.appendChild(pEl);
        const ang = Math.atan2(H / 2 - obj.y, W / 2 - obj.x);
        projectiles.push({ el: pEl, x: obj.x, y: obj.y, vx: Math.cos(ang) * 5.2, vy: Math.sin(ang) * 5.2 });
    }

    function spawnEnemy(forcedSpec) {
        const spec = forcedSpec || pickRandomStandardType();
        if (!forcedSpec && enemies.length >= (towerMode ? 18 : 10)) return;
        const W = window.innerWidth, H = window.innerHeight, r = spec.r, s = spec.size, side = Math.floor(Math.random() * 4);
        const diffMult = towerMode ? (1 + Math.min(0.85, score / 900)) : 1;
        const speed = BASE_SPEED * spec.speedMult * diffMult;
        let x, y, vx, vy;
        if (side === 0) { x = r + Math.random() * (W - r * 2); y = -r; }
        else if (side === 1) { x = W + r; y = r + Math.random() * (H - r * 2); }
        else if (side === 2) { x = r + Math.random() * (W - r * 2); y = H + r; }
        else { x = -r; y = r + Math.random() * (H - r * 2); }
        if (!towerMode) {
            const spread = (Math.random() - 0.5) * 1.1;
            if (side === 0) { vx = Math.sin(spread) * speed; vy = Math.cos(spread) * speed; }
            else if (side === 1) { vx = -Math.cos(spread) * speed; vy = Math.sin(spread) * speed; }
            else if (side === 2) { vx = Math.sin(spread) * speed; vy = -Math.cos(spread) * speed; }
            else { vx = Math.cos(spread) * speed; vy = Math.sin(spread) * speed; }
        }
        const el = document.createElement('div');
        el.style.cssText = `position:absolute;left:0;top:0;width:${s}px;height:${s}px;border:2.5px solid ${spec.core};outline:1.5px solid ${spec.neon};border-radius:3px;background:rgba(4,5,10,0.62);box-shadow:0 0 8px ${spec.neon},0 0 16px ${spec.glow},inset 0 0 7px ${spec.glow};display:flex;align-items:center;justify-content:center;opacity:0.95;pointer-events:${towerMode ? 'auto' : 'none'};cursor:${towerMode ? 'crosshair' : 'default'};will-change:transform,opacity;`;
        let hpLabel = null;
        if (towerMode && spec.hp > 1) {
            hpLabel = document.createElement('span');
            hpLabel.textContent = spec.hp;
            hpLabel.style.cssText = `color:${spec.core};font-weight:900;font-size:${spec.isBoss ? '15px' : '12px'};pointer-events:none;text-shadow:0 0 6px #000;`;
            el.appendChild(hpLabel);
        }
        const obj = { el, hpLabel, spec, hp: spec.hp, x, y, vx, vy, r, speed, bounces: 0, entered: false, exiting: false, alpha: 0.95, rot: Math.random() * 360, vRot: (Math.random() - 0.5) * 2, chargeStart: 0, fired: false };
        if (towerMode) {
            el.onpointerdown = (ev) => { if (towerMode && !draftPaused) { ev.stopPropagation(); damageEnemy(obj, isInsideSpotlight(obj.x, obj.y, performance.now()) ? 2 : 1, 1, true); } };
        }
        layer.appendChild(el);
        enemies.push(obj);
    }

    function step(now) {
        const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
        lastFrameTime = now;
        if (draftPaused) { requestAnimationFrame(step); return; }
        const W = window.innerWidth, H = window.innerHeight;
        const onLogin = loginView && loginView.style.display !== 'none';
        if (startBtn) startBtn.style.display = (onLogin || towerMode) ? 'block' : 'none';
        const spawnInterval = towerMode ? Math.max(420, 1150 - Math.floor(score * 1.4)) : 1150;
        if (!document.hidden && now - lastSpawn >= spawnInterval) { lastSpawn = now; spawnEnemy(); }

        if (towerMode && now < slActiveUntil) { slAngle = (slAngle + 28 * dt) % 360; slEl.style.display = 'block'; slEl.style.transform = `translate(-50%, -50%) rotate(${slAngle}deg)`; }
        else slEl.style.display = 'none';

        const bhX = W / 2 + 135, bhY = H / 2 - 40, bhRadius = Math.min(W, H) * 0.25;
        if (towerMode && ownedUWs.has('bh')) { bhEl.style.display = 'block'; bhEl.style.left = bhX + 'px'; bhEl.style.top = bhY + 'px'; bhEl.style.width = (bhRadius * 2) + 'px'; bhEl.style.height = (bhRadius * 2) + 'px'; }
        else bhEl.style.display = 'none';

        // Mastery Damage auto-fire (elke 140ms tijdens 5s activatie)
        if (towerMode && now < mdActiveUntil && enemies.length > 0 && now - lastMdShot >= 140) {
            lastMdShot = now;
            let closest = null, minDist = Infinity;
            for (const e of enemies) {
                const d = Math.hypot(W / 2 - e.x, H / 2 - e.y);
                if (d < minDist) { minDist = d; closest = e; }
            }
            if (closest) fireMasteryShot(closest);
        }

        const dwActive = towerMode && now < dwActiveUntil;
        if (dwRing) {
            if (dwActive) { dwRing.style.display = 'block'; dwRadius = Math.min(Math.max(W, H) * 0.42, dwRadius + 9); dwRing.style.width = (dwRadius * 2) + 'px'; dwRing.style.height = (dwRadius * 2) + 'px'; }
            else dwRing.style.display = 'none';
        }

        for (let i = masteryShots.length - 1; i >= 0; i--) {
            const ms = masteryShots.at(i);
            if (ms.target && enemies.includes(ms.target)) { const a = Math.atan2(ms.target.y - ms.y, ms.target.x - ms.x); ms.vx = Math.cos(a) * 15; ms.vy = Math.sin(a) * 15; }
            ms.x += ms.vx; ms.y += ms.vy; ms.el.style.transform = `translate(${ms.x - 6}px, ${ms.y - 6}px)`;
            let hit = false;
            for (let j = enemies.length - 1; j >= 0; j--) {
                const e = enemies.at(j);
                if (Math.hypot(ms.x - e.x, ms.y - e.y) <= e.r + 12) { hit = true; killEnemyObj(e, 1, false); break; }
            }
            if (hit || ms.x < -60 || ms.x > W + 60 || ms.y < -60 || ms.y > H + 60) { ms.el.remove(); masteryShots.splice(i, 1); }
        }

        for (let i = missiles.length - 1; i >= 0; i--) {
            const m = missiles.at(i);
            if (m.target && enemies.includes(m.target)) { const a = Math.atan2(m.target.y - m.y, m.target.x - m.x); m.vx = Math.cos(a) * 6.5; m.vy = Math.sin(a) * 6.5; }
            m.x += m.vx; m.y += m.vy; m.el.style.transform = `translate(${m.x - 6}px, ${m.y - 6}px)`;
            let hit = false;
            for (let j = enemies.length - 1; j >= 0; j--) {
                const e = enemies.at(j);
                if (Math.hypot(m.x - e.x, m.y - e.y) <= e.r + 10) { hit = true; damageEnemy(e, 3, 0.5, false); break; }
            }
            if (hit || m.x < -60 || m.x > W + 60 || m.y < -60 || m.y > H + 60) { m.el.remove(); missiles.splice(i, 1); }
        }

        for (let i = projectiles.length - 1; i >= 0; i--) {
            const p = projectiles.at(i);
            p.x += p.vx; p.y += p.vy; p.el.style.transform = `translate(${p.x - 5}px, ${p.y - 5}px)`;
            if (Math.hypot(W / 2 - p.x, H / 2 - p.y) <= TOWER_HIT_RADIUS) { spawnExplosion(W / 2, H / 2, TYPES.ranged); setTowerMode(false, true); break; }
        }

        const cfSlowMult = (towerMode && now < cfActiveUntil) ? 0.2 : 1.0;
        for (let i = enemies.length - 1; i >= 0; i--) {
            const f = enemies.at(i);
            if (!f) continue;
            if (towerMode) {
                const dx = W / 2 - f.x, dy = H / 2 - f.y, dist = Math.hypot(dx, dy);
                if (dwActive && dist <= dwRadius + f.r) { killEnemyObj(f, 0.5, false); continue; }
                if (ownedUWs.has('bh')) {
                    const dBh = Math.hypot(bhX - f.x, bhY - f.y);
                    if (dBh <= bhRadius) {
                        const aBh = Math.atan2(bhY - f.y, bhX - f.x);
                        f.x += Math.cos(aBh) * 1.4; f.y += Math.sin(aBh) * 1.4;
                        damageEnemy(f, 1 * dt, 0.5, false);
                        if (enemies.indexOf(f) === -1) continue;
                    }
                }
                let hitMine = false;
                for (let mIdx = mines.length - 1; mIdx >= 0; mIdx--) {
                    const mn = mines.at(mIdx);
                    if (Math.hypot(f.x - mn.x, f.y - mn.y) <= f.r + mn.r) {
                        spawnExplosion(f.x, f.y, f.spec, 0.9); mn.el.remove(); mines.splice(mIdx, 1); f.el.remove(); enemies.splice(i, 1); hitMine = true; break;
                    }
                }
                if (hitMine) continue;
                const stopDist = Math.min(W, H) * 0.30;
                if (f.spec.isRanged && dist <= stopDist) {
                    if (!f.chargeStart) { f.chargeStart = now; f.el.style.boxShadow = '0 0 18px #ff2a2a, inset 0 0 12px #ff2a2a'; f.el.style.borderColor = '#ff2a2a'; }
                    else if (!f.fired && now - f.chargeStart >= 1000) { f.fired = true; fireRangedShot(f); }
                    f.rot += 4 * cfSlowMult;
                } else {
                    if (dist <= TOWER_HIT_RADIUS + f.r) { spawnExplosion(W / 2, H / 2, f.spec); setTowerMode(false, true); break; }
                    f.x += (dx / dist) * f.speed * cfSlowMult; f.y += (dy / dist) * f.speed * cfSlowMult; f.rot += f.vRot * cfSlowMult;
                }
            } else {
                f.x += f.vx; f.y += f.vy; f.rot += f.vRot;
                if (!f.entered && f.x >= f.r && f.x <= W - f.r && f.y >= f.r && f.y <= H - f.r) f.entered = true;
                if (f.entered && !f.exiting) {
                    let hit = false;
                    if (f.x - f.r <= 0 && f.vx < 0) { if (f.bounces < 5) { f.x = f.r; f.vx = -f.vx; hit = true; } else f.exiting = true; }
                    else if (f.x + f.r >= W && f.vx > 0) { if (f.bounces < 5) { f.x = W - f.r; f.vx = -f.vx; hit = true; } else f.exiting = true; }
                    if (f.y - f.r <= 0 && f.vy < 0) { if (f.bounces < 5) { f.y = f.r; f.vy = -f.vy; hit = true; } else f.exiting = true; }
                    else if (f.y + f.r >= H && f.vy > 0) { if (f.bounces < 5) { f.y = H - f.r; f.vy = -f.vy; hit = true; } else f.exiting = true; }
                    if (hit) f.bounces++;
                }
                if (f.exiting) {
                    f.alpha = Math.max(0, f.alpha - 0.014); f.el.style.opacity = f.alpha.toFixed(2);
                    if (f.alpha <= 0 || f.x < -f.r * 3 || f.x > W + f.r * 3 || f.y < -f.r * 3 || f.y > H + f.r * 3) { f.el.remove(); enemies.splice(i, 1); continue; }
                }
            }
            f.el.style.transform = `translate(${f.x - f.r}px, ${f.y - f.r}px) rotate(${f.rot.toFixed(1)}deg)`;
        }
        requestAnimationFrame(step);
    }

    spawnEnemy(); spawnEnemy(); spawnEnemy();
    requestAnimationFrame(step);
})();
