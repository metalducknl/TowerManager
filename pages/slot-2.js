window.TOWER_PAGES = window.TOWER_PAGES || {};

window.TOWER_PAGES.slot2 = function renderCardsPage({ fullData, svgs }) {
    const sdk = fullData?.sdk || {};
    const cardsData = sdk.cards || {};
    const allCards = Array.isArray(cardsData.cards) ? cardsData.cards.filter(c => c && c.name) : [];
    const presetNames = Array.isArray(cardsData.presetNames) ? cardsData.presetNames : [];
    const currentPresetIdx = Number(cardsData.currentPreset) || 0;
    const activePresetName = presetNames[currentPresetIdx] || `Preset ${currentPresetIdx + 1}`;
    const slotsUnlocked = cardsData.slotsUnlocked ?? 'N/A';

    const devModeOn = /Dev\s*mode\s*:\s*On/i.test(document.body?.innerText || '');
    if (!devModeOn) window.__S2_DEBUG_ALL = false;
    const debugAll = devModeOn && window.__S2_DEBUG_ALL === true;

    window.toggleCardsDebugAll = () => {
        window.__S2_DEBUG_ALL = !window.__S2_DEBUG_ALL;
        if (typeof renderActivePage === 'function') renderActivePage(2);
    };

    const r = fullData?.fullRawPlayerData || {};
    let masteryArr = [];
    try {
        const parsed = typeof r.CardMasteryUnlocked === 'string' ? JSON.parse(r.CardMasteryUnlocked) : r.CardMasteryUnlocked;
        if (Array.isArray(parsed)) masteryArr = parsed;
    } catch (_) {}

    const allLabs = Array.isArray(sdk.labs?.labs) ? sdk.labs.labs : [];

    const hasCardMastery = (c) => {
        if (!c) return false;
        if (Boolean(c.masteryUnlocked) || Boolean(c.hasMastery) || Boolean(c.mastery)) return true;
        if (Number(c.masteryLevel) > 0) return true;
        const idx = Number(c.index);
        return Number.isInteger(idx) && idx >= 0 && masteryArr[idx] === true;
    };

    const getCardMasteryLevel = (c) => {
        if (!c) return 0;
        if (Number.isInteger(Number(c._debugMasteryLv))) return Math.min(9, Math.max(0, Number(c._debugMasteryLv)));
        if (Number(c.masteryLevel) > 0) return Math.min(9, Math.max(0, Number(c.masteryLevel)));
        const target = `${String(c.name || '').toLowerCase()} mastery`;
        const labMatch = allLabs.find(l => String(l?.name || '').toLowerCase() === target);
        return (labMatch && Number(labMatch.level) > 0) ? Math.min(9, Number(labMatch.level)) : 0;
    };

    const CARD_STATS = {
        'dmg': { desc: 'Increases Tower Damage by {val}', levels: ['x 1.50', 'x 2.00', 'x 2.40', 'x 2.80', 'x 3.20', 'x 3.60', 'x 4.00'], mTitle: 'DAMAGE+', mAbility: 'Damage+', mShort: 'Tower damage multiplier', mRes: 'Damage Mastery', mText: "Increases the card's stat multiplier, and unlocks Damage+ Mastery research", mVals: ['×1.4', '×1.8', '×2.2', '×2.6', '×3', '×3.4', '×3.8', '×4.2', '×4.6', '×5'] },
        'as': { desc: 'Increases Tower Attack Speed by {val}', levels: ['x 1.25', 'x 1.40', 'x 1.55', 'x 1.70', 'x 1.85', 'x 2.00', 'x 2.15'], mTitle: 'ATTACK SPEED+', mAbility: 'Attack Speed+', mShort: 'Attack speed multiplier', mRes: 'Attack Speed+ Mastery', mText: "Increases the card's stat multiplier, and unlocks Attack Speed+ Mastery research", mVals: ['×1.03', '×1.06', '×1.09', '×1.12', '×1.15', '×1.18', '×1.21', '×1.24', '×1.27', '×1.3'] },
        'hp': { desc: 'Increases Tower Max Health by {val}', levels: ['x 1.50', 'x 2.00', 'x 2.40', 'x 2.80', 'x 3.20', 'x 3.60', 'x 4.00'], mTitle: 'HEALTH+', mAbility: 'Health+', mShort: 'Max health multiplier', mRes: 'Health+ Mastery', mText: "Increases the card's stat multiplier, and unlocks Health+ Mastery research", mVals: ['×1.2', '×1.4', '×1.6', '×1.8', '×2', '×2.2', '×2.4', '×2.6', '×2.8', '×3'] },
        'regen': { desc: 'Increases Health Regen by {val}', levels: ['x 1.40', 'x 1.60', 'x 1.80', 'x 2.00', 'x 2.20', 'x 2.40', 'x 2.60'], mTitle: 'HEALTH REGEN+', mAbility: 'Health Regen+', mShort: 'Health regen multiplier', mRes: 'Health Regen+ Mastery', mText: "Increases the card's stat multiplier, and unlocks Health Regen+ Mastery research", mVals: ['×1.4', '×1.8', '×2.2', '×2.6', '×3', '×3.4', '×3.8', '×4.2', '×4.6', '×5'] },
        'range': { desc: 'Increases Tower Range by {val}', levels: ['x 1.15', 'x 1.20', 'x 1.25', 'x 1.30', 'x 1.35', 'x 1.40', 'x 1.45'], mTitle: 'DAMAGE / METER', mAbility: 'Damage / Meter', mShort: 'Damage per meter multiplier', mRes: 'Damage / Meter Mastery', mText: 'Adds an additional multiplier to increase Damage / Meter, and unlocks Damage / Meter Mastery research', mVals: ['×1.2', '×1.4', '×1.6', '×1.8', '×2', '×2.2', '×2.4', '×2.6', '×2.8', '×3'] },
        'cash': { desc: 'Increases all Cash earned by {val}', levels: ['x 1.20', 'x 1.40', 'x 1.60', 'x 1.80', 'x 2.00', 'x 2.20', 'x 2.40'], mTitle: 'ELITE FARMING', mAbility: 'Elite Farming', mShort: 'Elite Reroll Shards drop chance', mRes: 'Cash Mastery', mText: 'Adds a chance for elites to drop Reroll Dice', mVals: ['0.4%', '0.8%', '1.2%', '1.6%', '2%', '2.4%', '2.8%', '3.2%', '3.6%', '4%'] },
        'coins': { desc: 'Increases all Coins earned by {val}', levels: ['x 1.15', 'x 1.20', 'x 1.25', 'x 1.30', 'x 1.35', 'x 1.40', 'x 1.45'], mTitle: 'COINS+', mAbility: 'Coins+', mShort: 'Coin bonus multiplier', mRes: 'Coins+ Mastery', mText: "Increases the card's stat multiplier, and unlocks Coins+ Mastery research", mVals: ['×1.03', '×1.06', '×1.09', '×1.12', '×1.15', '×1.18', '×1.21', '×1.24', '×1.27', '×1.3'] },
        'sa': { desc: 'Slows enemies inside Tower Range by {val}', levels: ['13%', '16%', '19%', '22%', '25%', '28%', '31%'], mTitle: 'SLOW ATTACK', mAbility: 'Slow Attack', mShort: 'Slows enemy melee & ranged attacks', mRes: 'Slow Aura Mastery', mText: 'Adds an additional affect to slow enemies attack speed, and unlocks Slow Aura Mastery research', mVals: ['+5%', '+10%', '+15%', '+20%', '+25%', '+30%', '+35%', '+40%', '+45%', '+50%'] },
        'crit-chance': { desc: 'Increases Critical Hit Chance by {val}', levels: ['+5%', '+6%', '+7%', '+8%', '+9%', '+10%', '+11%'], mTitle: 'SUPER CRITICAL CHANCE', mAbility: 'Super Critical Chance', mShort: 'Adds to Crit, Super Crit & Factor', mRes: 'Critical Chance Mastery', mText: 'Adds an additional bonus to increase Crit Chance, Super Crit Chance and Super Crit Factor, and unlocks Critical Chance Mastery research', mVals: ['+1%', '+2%', '+3%', '+4%', '+5%', '+6%', '+7%', '+8%', '+9%', '+10%'] },
        'eb': { desc: 'Spawns more enemies and multiplies Cash per kill by {val}', levels: ['x 1.30', 'x 1.40', 'x 1.50', 'x 1.60', 'x 1.70', 'x 1.80', 'x 1.90'], mTitle: 'ELITE BALANCE', mAbility: 'Elite Balance', mShort: 'Chance to double spawn Elites', mRes: 'Enemy Balance Mastery', mText: 'Adds a chance to double spawn elites, and unlocks Enemy Balance Mastery research', mVals: ['6%', '12%', '18%', '24%', '30%', '36%', '42%', '48%', '54%', '60%'] },
        'def': { desc: 'Increases Defense % by {val}', levels: ['+5%', '+6%', '+7%', '+8%', '+9%', '+10%', '+11%'], mTitle: 'EXTRA DEFENSE+', mAbility: 'Extra Defense+', mShort: 'Adds to Defense %', mRes: 'Extra Defense Mastery', mText: "Increases the card's stat multiplier, and unlocks Extra Defense Mastery research", mVals: ['+0.7%', '+1.4%', '+2.1%', '+2.8%', '+3.5%', '+4.2%', '+4.9%', '+5.6%', '+6.3%', '+7%'] },
        'fort': { desc: 'Increases Defense Absolute by {val}', levels: ['x 1.30', 'x 1.45', 'x 1.60', 'x 1.75', 'x 1.90', 'x 2.05', 'x 2.20'], mTitle: 'FORTRESS WALLS', mAbility: 'Fortress Walls', mShort: 'Reduces wall rebuild time', mRes: 'Fortress Mastery', mText: 'Reduces Wall rebuild time, and unlocks Fortress Mastery research', mVals: ['-10s', '-20s', '-30s', '-40s', '-50s', '-60s', '-70s', '-80s', '-90s', '-100s'] },
        'freeups': { desc: 'Increases Free Upgrade chances by {val}', levels: ['+4%', '+5%', '+6%', '+7%', '+8%', '+9%', '+10%'], mTitle: 'LOCKED UPGRADE', mAbility: 'Locked Upgrade', mShort: 'Locked workshop stats count', mRes: 'Locked Upgrade', mText: 'Adds a number of locked stats that are not impacted by free upgrades, and unlocks Locked Upgrade research. This is set before the run starts, and cannot be changed mid run', mVals: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'] },
        'x-orb': { desc: 'Adds Extra Orbs spinning at {val} speed', levels: ['2.6', '3.0', '3.4', '3.9', '4.3', '4.7', '5.1'], mTitle: 'COIN ORB', mAbility: 'Coin Orb', mShort: 'Coin bonus on orb-marked kills', mRes: 'Coin Orb', mText: 'Adds a coin bonus to enemies hit by orbs and unlocks Coin Orb research', mVals: ['×1.04', '×1.08', '×1.12', '×1.16', '×1.2', '×1.24', '×1.28', '×1.32', '×1.36', '×1.4'] },
        'pc': { desc: 'Deals {val} of Boss Max Health on approach', levels: ['30%', '34%', '38%', '42%', '46%', '50%', '54%'], mTitle: 'ELITE CANNON', mAbility: 'Elite Cannon', mShort: 'Plasma Cannon share vs Elites', mRes: 'Elite Cannon Mastery', mText: 'Plasma Cannon fires at Elite enemies for reduced damage and unlocks Elite Cannon Mastery research', mVals: ['5%', '10%', '15%', '20%', '25%', '30%', '35%', '40%', '45%', '50%'] },
        'crit-coin': { desc: '{val} of basic enemies drop 1 extra Coin', levels: ['15%', '18%', '21%', '24%', '27%', '30%', '33%'], mTitle: 'DOUBLE COINS', mAbility: 'Double Coins', mShort: 'Chance to double Critical Coin', mRes: 'Double Coins', mText: 'Adds a chance to drop two coins instead of one and unlocks Double Coins research', mVals: ['10%', '20%', '30%', '40%', '50%', '60%', '70%', '80%', '90%', '100%'] }
    };

    Object.assign(CARD_STATS, {
        'ws': { desc: '{val} chance to skip ahead a wave with 1.1x rewards', levels: ['9%', '10%', '11%', '13%', '15%', '17%', '19%'], mTitle: 'DOUBLE WAVE SKIP', mAbility: 'Double Wave Skip', mShort: 'Chance to skip one more wave', mRes: 'Double Wave Skip', mText: 'Adds a distinct chance to double wave skip and unlocks Double Wave Skip research. This chance can be stacked with other skips', mVals: ['10%', '15%', '20%', '25%', '30%', '35%', '40%', '45%', '50%', '55%'] },
        'is': { desc: 'Jumps 10 waves per wave for the first {val} waves', levels: ['20', '30', '40', '50', '60', '80', '100'], mTitle: 'WARP SPEED', mAbility: 'Warp Speed', mShort: 'Multiplies Intro Sprint waves', mRes: 'Warp Speed Mastery', mText: 'Dramatically increase how many waves Intro Sprint stays active and unlocks Warp Speed Mastery research', mVals: ['×1.8', '×3.6', '×5.4', '×7.2', '×9', '×10.8', '×12.6', '×14.4', '×16.2', '×18'] },
        'lms': { desc: '40% chance for Land Mines to stun enemies for {val}', levels: ['1.4s', '1.8s', '2.2s', '2.6s', '3s', '3.4s', '3.8s'], mTitle: 'FLASHBANG', mAbility: 'Flashbang', mShort: 'Stunned enemy miss chance', mRes: 'Flashbang Mastery', mText: 'Unlocks Flashbang, which causes enemies stunned by a Land Mine to have a chance to miss their attacks and unlocks Flashbang Mastery research', mVals: ['2.5%', '5%', '7.5%', '10%', '12.5%', '15%', '17.5%', '20%', '22.5%', '25%'] },
        'rpc': { desc: 'Increases Recovery Package Chance by {val}', levels: ['+15%', '+18%', '+21%', '+24%', '+27%', '+30%', '+33%'], mTitle: 'CARE PACKAGE', mAbility: 'Care Package', mShort: 'Common module drop chance', mRes: 'Recovery Package Mastery', mText: 'Unlocks Care Package which gives packages a chance to also deliver a common module, and unlocks Recovery Package Mastery research', mVals: ['0.4%', '0.8%', '1.2%', '1.6%', '2%', '2.4%', '2.8%', '3.2%', '3.6%', '4%'] },
        'cells': { desc: 'Adds {val} flat Elite Cells to every Elite kill', levels: ['+2', '+4', '+6', '+8', '+10', '+12', '+14'], mTitle: 'CELLS+', mAbility: 'Cells+', mShort: 'Elite cell multiplier', mRes: 'Cells+ Mastery', mText: 'Multiplies Cells earned, and unlocks Cells+ Mastery research', mVals: ['×1.05', '×1.08', '×1.11', '×1.14', '×1.17', '×1.2', '×1.23', '×1.26', '×1.29', '×1.32'] },
        'dr': { desc: 'Fires a sweeping Death Ray every 11s for {val}', levels: ['2.3s', '2.7s', '3.1s', '3.5s', '3.9s', '4.4s', '4.9s'], mTitle: 'ENHANCED RAY', mAbility: 'Enhanced Ray', mShort: 'Protector & shielded max HP dmg', mRes: 'Enhanced Ray Mastery', mText: "Allows Death Ray to partially pierce protector's shields and unlocks Enhanced Ray Mastery research", mVals: ['5%', '10%', '15%', '20%', '25%', '30%', '35%', '40%', '45%', '50%'] },
        'en': { desc: 'Traps each Boss in an Energy Net for {val}', levels: ['2.5s', '2.8s', '3.1s', '3.4s', '3.7s', '4s', '4.3s'], mTitle: 'ELECTRIFIED NET', mAbility: 'Electrified Net', mShort: 'Damage mult on netted boss', mRes: 'Electrified Mastery', mText: 'Adds a damage multiplier to enemies while they are trapped by the net, lingers for 10 seconds after and unlocks Electrified Mastery research', mVals: ['×2', '×4', '×6', '×8', '×10', '×12', '×14', '×16', '×18', '×20'] },
        'st': { desc: 'Multiplies projectile damage by {val} for 15s every 45s', levels: ['x 2.5', 'x 2.9', 'x 3.3', 'x 3.7', 'x 4.1', 'x 4.5', 'x 5.0'], mTitle: 'ULTIMATE TOWER', mAbility: 'Ultimate Tower', mShort: 'Reduces Super Tower cooldown', mRes: 'Ultimate Tower', mText: 'Causes 35% cards multiplier effect to increase all Ultimate Weapon damage and decreases Super Tower cooldown, also unlocks Ultimate Tower research', mVals: ['-3s', '-6s', '-9s', '-12s', '-15s', '-18s', '-21s', '-24s', '-27s', '-30s'] },
        'sw': { desc: 'Revives Tower at 50% HP with {val} invincibility', levels: ['10s', '15s', '20s', '25s', '30s', '35s', '40s'], mTitle: 'ANGEL WINGS', mAbility: 'Angel Wings', mShort: 'Health regen mult for 400 waves', mRes: 'Angel Wings', mText: 'Unlocks a lingering health regen buff when activated which lasts for 400 waves, and unlocks Angel Wings research', mVals: ['×1.9', '×2.8', '×3.7', '×4.6', '×5.5', '×6.4', '×7.3', '×8.2', '×9.1', '×10'] },
        'dm': { desc: 'Grants x300 projectile damage & invulnerability for {val}', levels: ['180s', '200s', '220s', '240s', '260s', '280s', '300s'], mTitle: 'DEMON REVENGE', mAbility: 'Demon Revenge', mShort: 'Damage mult for 300 waves', mRes: 'Demon Revenge', mText: 'Unlocks a lingering damage buff when activated which lasts for 300 waves, and unlocks Demon Revenge research', mVals: ['×1.5', '×2', '×2.5', '×3', '×3.5', '×4', '×4.5', '×5', '×5.5', '×6'] },
        'es': { desc: 'Blocks 1 hit per charge; recharges every {val}', levels: ['20 min', '18 min', '16 min', '14 min', '12 min', '10 min', '8 min'], mTitle: 'REPEL', mAbility: 'Repel', mShort: 'Knockback % of tower max range', mRes: 'Repel', mText: 'Energy shield activates a blast that repels all enemies back by a percent of tower max range and destroy all enemy projectiles. The charge times of Rays are reset. Also unlocks Repel research', mVals: ['5%', '10%', '15%', '20%', '25%', '30%', '35%', '40%', '45%', '50%'] },
        'wa': { desc: 'Reduces cooldown between waves by {val}', levels: ['30%', '34%', '38%', '42%', '46%', '50%', '54%'], mTitle: 'SPAWN ACCELERATOR', mAbility: 'Spawn Accelerator', mShort: 'Enemy spawn mix speed', mRes: 'Wave Accelerator Mastery', mText: 'Increases the rate at which spawn rates accelerate causing more enemies to spawn in earlier waves, and unlocks Wave Accelerator Mastery research', mVals: ['110%', '120%', '130%', '140%', '150%', '160%', '170%', '180%', '190%', '200%'] },
        'zerk': { desc: 'Converts {val} of damage absorbed into Tower Damage (max x8)', levels: ['0.8%', '0.9%', '1%', '1.1%', '1.2%', '1.3%', '1.4%'], mTitle: 'VIKING FUNERAL', mAbility: 'Viking Funeral', mShort: 'x500 cap duration after Death Defy', mRes: 'Viking Funeral', mText: 'Increases the damage cap to x500 for a duration when Death Defy is activated, and unlocks Viking Funeral research.', mVals: ['30s', '60s', '90s', '120s', '150s', '180s', '210s', '240s', '270s', '300s'] },
        'uwc': { desc: 'Gives Ultimate Weapons a {val} chance to Critical Hit', levels: ['1%', '1.33%', '1.66%', '2%', '2.33%', '2.66%', '3%'], mTitle: 'ULTIMATE CRIT+', mAbility: 'Ultimate Crit+', mShort: 'Adds to UW crit chance', mRes: 'Ultimate Crit+ Mastery', mText: "Increases the card's stat multiplier, and unlocks Ultimate Crit+ Mastery research", mVals: ['+0.3%', '+0.7%', '+1%', '+1.3%', '+1.7%', '+2%', '+2.3%', '+2.7%', '+3%', '+3.3%'] },
        'nuke': { desc: 'Destroys {val} of enemies on screen & grants 15s invincibility', levels: ['25%', '35%', '45%', '55%', '65%', '80%', '100%'], mTitle: 'RADIATION', mAbility: 'Radiation', mShort: 'Enemy attack slow for 300 waves', mRes: 'Radiation', mText: 'Unlocks a lingering attack speed slow which lasts for 300 waves after the nuke and unlocks Radiation research.', mVals: ['5%', '10%', '15%', '20%', '25%', '30%', '35%', '40%', '45%', '50%'] },
        'aoe': { desc: 'Increases Area of Effect damage by {val}', levels: ['+5%', '+8%', '+11%', '+14%', '+17%', '+20%', '+25%'], mTitle: 'BLAST ZONE', mAbility: 'Blast Zone', mShort: 'Increases AoE explosion radius', mRes: 'Area of Effect+ Mastery', mText: 'Increases the range of all damage area of effects, and unlocks Area of Effect+ Mastery research', mVals: ['2.5%', '5%', '7.5%', '10%', '12.5%', '15%', '17.5%', '20%', '22.5%', '25%'] }
    });

    if (!document.getElementById('cardFlipAnimStyle')) {
        const st = document.createElement('style');
        st.id = 'cardFlipAnimStyle';
        st.textContent = `
            @keyframes cardZoomIn {
                from { opacity: 0; transform: scale3d(0.82, 0.82, 1); }
                to { opacity: 1; transform: scale3d(1, 1, 1); }
            }
            @keyframes cardFlip180 {
                0% { transform: rotateY(0deg); }
                100% { transform: rotateY(180deg); }
            }
            .card-inspect-stage {
                perspective: 1600px;
                will-change: transform, opacity;
                animation: cardZoomIn 0.28s cubic-bezier(0.22, 1, 0.36, 1) forwards;
            }
            .card-inspect-inner {
                position: relative;
                width: 406px;
                height: 560px;
                transform-style: preserve-3d;
                will-change: transform;
                animation: cardFlip180 0.65s cubic-bezier(0.22, 1, 0.36, 1) 0.12s forwards;
            }
            .card-inspect-inner.show-front {
                animation: none;
                transform: rotateY(0deg);
                transition: transform 0.55s cubic-bezier(0.22, 1, 0.36, 1);
            }
            .card-inspect-inner.show-back {
                animation: none;
                transform: rotateY(180deg);
                transition: transform 0.55s cubic-bezier(0.22, 1, 0.36, 1);
            }
            .card-face {
                position: absolute;
                inset: 0;
                backface-visibility: hidden;
                -webkit-backface-visibility: hidden;
                transform: translateZ(0);
                will-change: transform;
                border-radius: 26px;
                overflow: hidden;
                display: flex;
                flex-direction: column;
                contain: paint;
            }
            .card-face-back {
                transform: rotateY(180deg) translateZ(0);
            }
        `;
        document.head.appendChild(st);
    }


    const LEVEL_COSTS = { 1: 3, 2: 5, 3: 8, 4: 12, 5: 20, 6: 32 };

    const makeCardImg = (slug, name) => {
        const fileName = `${slug}_card.png`;
        const src = typeof resolveAssetPath === 'function' ? resolveAssetPath('cards/' + fileName) : `assets/cards/${fileName}`;
        return `<div style="position:relative;width:100%;height:100%;overflow:hidden;display:flex;align-items:center;justify-content:center;">
            <img src="${src}" alt="" aria-hidden="true" style="position:absolute;inset:-24px;width:calc(100% + 48px);height:calc(100% + 48px);object-fit:cover;filter:blur(14px) brightness(1.08);opacity:1;pointer-events:none;" onerror="this.style.display='none'">
            <img src="${src}" alt="${name}" style="position:relative;z-index:1;width:100%;height:100%;object-fit:contain;transform:scale(1.06);display:block;filter:contrast(1.08) brightness(1.04);" onerror="this.parentElement.outerHTML='<div style=&quot;width:86%;height:84%;padding:4px 6px;background:rgba(127,29,29,0.45);border:1px solid #ef4444;border-radius:6px;color:#fca5a5;font-family:Consolas,monospace;font-size:0.62rem;font-weight:800;display:flex;align-items:center;justify-content:center;text-align:center;&quot;>Asset Not Found</div>'">
        </div>`;
    };

    const renderStars = (level, unlocked, size = 17, hasMastery = false) => {
        const lv = unlocked ? (Number(level) || 1) : 0;
        const fillColor = hasMastery ? '#5EF253' : (lv === 6 ? '#FFB51E' : (lv >= 7 ? '#FF23ED' : '#ffffff'));
        const filledCount = hasMastery || lv >= 6 ? 5 : Math.min(5, Math.max(0, lv));
        let starsHtml = '';
        for (let i = 1; i <= 5; i++) {
            const isFilled = i <= filledCount;
            const color = isFilled ? fillColor : 'rgba(148,163,184,0.28)';
            const glow = isFilled && hasMastery ? 'filter:drop-shadow(0 0 4px rgba(94,242,83,0.65));' : '';
            starsHtml += `<svg width="${size}" height="${size}" viewBox="0 0 24 24" style="${glow}"><polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" fill="${isFilled ? color : 'none'}" stroke="${color}" stroke-width="2" stroke-linejoin="round"/></svg>`;
        }
        return `<div style="display:flex;align-items:center;justify-content:center;gap:3px;">${starsHtml}</div>`;
    };
    const getEffectiveRarity = (c) => String(c?.slug || '').toLowerCase() === 'cells' ? 'rare' : String(c?.rarity || 'common').toLowerCase();

    const getRarityTheme = (rarity) => {
        const r = String(rarity || '').toLowerCase();
        if (r === 'epic') return { border: '#FF23ED', glow: 'rgba(255,35,237,0.52)', rank: 3 };
        if (r === 'rare') return { border: '#4CEDFF', glow: 'rgba(76,237,255,0.52)', rank: 2 };
        return { border: '#FFFFFF', glow: 'rgba(255,255,255,0.34)', rank: 1 };
    };

    const sortedCards = [...allCards].sort((a, b) => getRarityTheme(getEffectiveRarity(a)).rank - getRarityTheme(getEffectiveRarity(b)).rank);

    const displayCards = debugAll
        ? sortedCards.flatMap((c) => {
            const stages = [];
            for (let lv = 1; lv <= 7; lv++) stages.push({ ...c, unlocked: true, level: lv, count: 0, masteryUnlocked: false });
            for (let mLv = 0; mLv <= 9; mLv++) stages.push({ ...c, unlocked: true, level: 7, count: 0, masteryUnlocked: true, _debugMastery: true, _debugMasteryLv: mLv });
            return stages;
        })
        : sortedCards;

    window.closeCardInspect = () => { const ov = document.getElementById('cardInspectOverlay'); if (ov) ov.remove(); };

    window.toggleInspectSide = () => {
        const inner = document.getElementById('cardInspectInner');
        if (!inner) return;
        const showingFront = inner.classList.contains('show-front');
        inner.classList.remove('show-front', 'show-back');
        inner.classList.add(showingFront ? 'show-back' : 'show-front');
    };

    window.openCardInspect = (slug, overrideLv = null, overrideMastery = null, overrideMasteryLv = null) => {
        window.closeCardInspect();
        const card = allCards.find(c => String(c?.slug || '').toLowerCase() === String(slug || '').toLowerCase());
        if (!card) return;

        const unlocked = overrideLv !== null ? true : Boolean(card.unlocked);
        const lv = overrideLv !== null ? Number(overrideLv) : (Number(card.level) || 1);
        const mastery = overrideMastery !== null ? Boolean(overrideMastery) : hasCardMastery(card);
        const mLv = overrideMasteryLv !== null ? Number(overrideMasteryLv) : getCardMasteryLevel(card);
        const theme = getRarityTheme(getEffectiveRarity(card));
        const titleSize = String(card.name || '').length > 18 ? '1.55rem' : '2.1rem';

        const statInfo = CARD_STATS[String(card.slug || '').toLowerCase()] || { desc: 'Card effect data unavailable.', levels: [], mText: 'Mastery bonus unavailable.', mVals: [] };
        const rawCur = statInfo.levels[lv - 1] || 'N/A';
        const descText = statInfo.desc.includes('{val}') ? statInfo.desc.replace('{val}', `<span style="color:#38bdf8;">${rawCur}</span>`) : statInfo.desc;
        const descFontSize = statInfo.desc.length > 75 ? '0.88rem' : '1.15rem';

        const curMasteryVal = statInfo.mVals[mLv] || statInfo.mVals || '[placeholder]';
        const mAccent = mastery ? '#5EF253' : '#f87171';
        const mValColor = mastery ? '#38bdf8' : '#94a3b8';
        const mValShadow = mastery ? 'text-shadow:0 0 8px rgba(56,189,248,0.45);' : '';

        const levelsListHtml = Array.from({ length: 7 }, (_, i) => i + 1).map((lvlNum) => {
            const isCurrent = unlocked && lv === lvlNum;
            return `<div style="display:flex;align-items:center;justify-content:center;gap:22px;line-height:1.12;font-size:1.14rem;font-weight:900;font-family:Consolas,monospace;">
                <span style="color:${isCurrent ? '#ffffff' : '#64748b'};min-width:72px;text-align:right;">Lv. ${lvlNum}</span>
                <span style="color:${isCurrent ? '#38bdf8' : '#64748b'};${isCurrent ? 'text-shadow:0 0 10px rgba(56,189,248,0.45);' : ''}min-width:92px;text-align:left;">${statInfo.levels[lvlNum - 1] || '—'}</span>
            </div>`;
        }).join('');

        const overlay = document.createElement('div');
        overlay.id = 'cardInspectOverlay';
        overlay.onclick = (e) => { if (e.target === overlay) window.closeCardInspect(); };
        overlay.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(4,5,10,0.82);backdrop-filter:blur(6px);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;';
        overlay.innerHTML = `<div class="card-inspect-stage"><div id="cardInspectInner" class="card-inspect-inner" onclick="window.toggleInspectSide()" style="cursor:pointer;">
            <div class="card-face" style="background:#080d1a;border:4px solid ${theme.border};box-shadow:0 0 32px ${theme.glow},0 24px 60px rgba(0,0,0,0.85);">
                <div style="width:100%;background:linear-gradient(180deg,rgba(12,20,38,0.98) 55%,rgba(30,48,78,0.92) 100%);border-bottom:4px solid ${theme.border};height:122px;display:flex;align-items:center;justify-content:center;padding:0 18px;box-sizing:border-box;text-align:center;"><span style="color:#ffffff;font-size:${titleSize};font-weight:900;line-height:1.15;">${card.name}</span></div>
                <div style="width:100%;height:300px;padding:0;display:flex;align-items:center;justify-content:center;overflow:hidden;background:#080d1a;">${makeCardImg(card.slug, card.name)}</div>
                <div style="width:100%;background:linear-gradient(0deg,rgba(8,13,26,0.99) 55%,rgba(24,40,68,0.92) 100%);border-top:4px solid ${theme.border};height:130px;display:flex;align-items:center;justify-content:center;box-sizing:border-box;">${renderStars(lv, unlocked, 54, mastery)}</div>
            </div>
            <div class="card-face card-face-back" style="transform:rotateY(180deg);background:linear-gradient(180deg,rgba(14,30,52,0.98),rgba(7,11,22,0.99));border:4px solid ${theme.border};box-shadow:0 0 32px ${theme.glow},0 24px 60px rgba(0,0,0,0.85);">
                <div style="background:linear-gradient(180deg,rgba(12,20,38,0.98) 55%,rgba(30,48,78,0.88) 100%);border-bottom:4px solid ${theme.border};height:72px;display:flex;align-items:center;justify-content:center;padding:0 20px;text-align:center;"><span style="color:#ffffff;font-size:1.55rem;font-weight:900;line-height:1.15;">${card.name}</span></div>
                <div style="flex:1;padding:12px 18px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;gap:6px;background:radial-gradient(circle at 50% 30%,rgba(56,189,248,0.10),transparent 70%);">
                    <div style="color:#ffffff;font-size:1.05rem;font-weight:900;line-height:1.22;text-align:center;">${descText}</div>
                    <div style="display:flex;flex-direction:column;align-items:center;gap:1px;width:100%;">${levelsListHtml}</div>
                    <div style="width:100%;background:${mastery ? 'rgba(94,242,83,0.08)' : 'rgba(239,68,68,0.09)'};border:1.5px solid ${mastery ? '#5EF253' : 'rgba(239,68,68,0.6)'};box-shadow:${mastery ? '0 0 12px rgba(94,242,83,0.2)' : '0 0 12px rgba(239,68,68,0.16)'};border-radius:10px;padding:8px 11px;text-align:left;">
                        <div style="text-align:center;color:${mAccent};font-size:0.78rem;font-weight:900;letter-spacing:0.6px;text-transform:uppercase;">${statInfo.mTitle}</div>
                        <div style="text-align:center;color:#e2e8f0;font-size:0.72rem;line-height:1.25;margin-top:2px;margin-bottom:7px;">${statInfo.mText}</div>
                        <div style="color:${mAccent};font-size:0.68rem;font-weight:900;letter-spacing:0.4px;">MASTERY ABILITY: ${statInfo.mAbility}</div>
                        <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.76rem;font-weight:800;margin-bottom:5px;">
                            <span style="color:#ffffff;">${statInfo.mShort}</span>
                            <span style="color:${mValColor};${mValShadow}font-family:Consolas,monospace;font-weight:900;">${curMasteryVal}</span>
                        </div>
                        <div style="color:${mAccent};font-size:0.68rem;font-weight:900;letter-spacing:0.4px;">MASTERY RESEARCH</div>
                        <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.76rem;font-weight:800;">
                            <span style="color:#ffffff;">${statInfo.mRes}</span>
                            <span style="color:${mValColor};${mValShadow}font-family:Consolas,monospace;font-weight:900;">${mastery ? `Lv. ${mLv}` : 'Locked'}</span>
                        </div>
                    </div>
                </div>
                <div style="background:rgba(8,13,26,0.98);border-top:2px solid rgba(255,255,255,0.2);padding:8px;text-align:center;color:#94a3b8;font-size:0.76rem;font-weight:800;">Click card to flip &bull; Click outside to close</div>
            </div>
        </div></div>`;
        document.body.appendChild(overlay);

    };
    const cardsGridHtml = displayCards.map((c) => {
        const unlocked = Boolean(c.unlocked);
        const lv = Number(c.level) || 1;
        const count = Number(c.count) || 0;
        const req = LEVEL_COSTS[lv];
        const mastery = debugAll ? Boolean(c._debugMastery) : hasCardMastery(c);
        const mLv = debugAll ? Number(c._debugMasteryLv || 0) : getCardMasteryLevel(c);
        const progressText = !unlocked
            ? 'Locked'
            : (debugAll
                ? (mastery ? `Mastery Lv ${mLv}` : (lv >= 7 ? 'Lv 7 (Max)' : `Lv ${lv} (${count}/${req})`))
                : (lv >= 7 || !req ? 'Max' : `${count}/${req}`));
        const theme = getRarityTheme(getEffectiveRarity(c));
        const nameFontSize = String(c.name || '').length > 18 ? '0.62rem' : (String(c.name || '').length > 14 ? '0.68rem' : '0.74rem');
        const safeSlug = String(c.slug || '').replace(/'/g, "\\'");
        const clickCall = debugAll ? `window.openCardInspect('${safeSlug}', ${lv}, ${mastery}, ${mLv})` : `window.openCardInspect('${safeSlug}')`;

        return `<div onclick="${clickCall}" title="Click to inspect ${c.name}" style="display:flex;flex-direction:column;align-items:center;gap:6px;opacity:${unlocked ? '1' : '0.45'};cursor:pointer;">
            <div style="width:100%;background:linear-gradient(180deg,rgba(14,30,52,0.96),rgba(7,11,22,0.99));border:2.5px solid ${theme.border};box-shadow:0 0 11px ${theme.glow},inset 0 0 5px ${theme.glow};border-radius:12px;overflow:hidden;display:flex;flex-direction:column;">
                <div style="position:relative;z-index:2;background:linear-gradient(180deg,rgba(12,20,38,0.98) 55%,rgba(30,48,78,0.88) 100%),repeating-linear-gradient(0deg,rgba(255,255,255,0.02) 0px,rgba(255,255,255,0.02) 1px,transparent 1px,transparent 3px);border-bottom:2.5px solid ${theme.border};padding:0 5px;height:36px;display:flex;align-items:center;justify-content:center;text-align:center;overflow:hidden;">
                    <span style="color:#ffffff;font-size:${nameFontSize};font-weight:900;line-height:1.1;letter-spacing:0.1px;text-shadow:0 1px 3px rgba(0,0,0,0.85);">${c.name}</span>
                </div>
                <div style="position:relative;z-index:1;margin-top:-1px;margin-bottom:-1px;height:86px;padding:0;display:flex;align-items:center;justify-content:center;overflow:hidden;background:#080d1a;">${makeCardImg(c.slug, c.name)}</div>
                <div style="position:relative;z-index:2;background:linear-gradient(0deg,rgba(8,13,26,0.99) 55%,rgba(24,40,68,0.88) 100%),repeating-linear-gradient(0deg,rgba(255,255,255,0.02) 0px,rgba(255,255,255,0.02) 1px,transparent 1px,transparent 3px);border-top:2.5px solid ${theme.border};padding:6px 4px;display:flex;align-items:center;justify-content:center;">${renderStars(lv, unlocked, 17, mastery)}</div>
            </div>
            <div style="color:${mastery && debugAll ? '#5EF253' : '#ffffff'};font-size:0.74rem;font-weight:900;font-family:'Segoe UI',Arial,sans-serif;letter-spacing:0.2px;">${progressText}</div>
        </div>`;
    }).join('');

    const equippedCount = allCards.filter(c => c.active).length;
    const adminViewAllBtn = devModeOn ? `<button type="button" onclick="window.toggleCardsDebugAll()" style="background:${debugAll ? 'rgba(239,68,68,0.28)' : 'rgba(239,68,68,0.14)'};color:${debugAll ? '#ffffff' : '#fca5a5'};border:1px solid #ef4444;padding:4px 12px;border-radius:7px;font-size:0.74rem;font-weight:900;cursor:pointer;">View all</button>` : '';

    return `<div style="background:linear-gradient(180deg,rgba(15,23,42,0.92),rgba(7,11,22,0.96));border:1px solid rgba(56,189,248,0.35);border-top:3px solid #38bdf8;border-radius:18px;padding:clamp(18px,2.4vw,26px);box-shadow:0 22px 55px rgba(0,0,0,0.72);display:flex;flex-direction:column;gap:12px;">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;padding-bottom:12px;border-bottom:1px solid rgba(148,163,184,0.14);flex-shrink:0;text-align:left;">
            <div style="display:flex;align-items:center;gap:12px;">${svgs?.SVG_TOWER || ''}<div>
                <div style="color:#38bdf8;font-size:0.7rem;font-weight:800;letter-spacing:1.3px;text-transform:uppercase;">Tower Dashboard &bull;</div>
                <div style="display:flex;align-items:center;gap:10px;"><h2 style="color:#ffffff;font-size:1.5rem;font-weight:900;">Cards</h2>${adminViewAllBtn}</div>
                <div style="color:#94a3b8;font-size:0.76rem;margin-top:2px;">Active Preset: <strong style="color:#38bdf8;font-family:Consolas,monospace;">${activePresetName}</strong> &bull; Equipped: <strong style="color:#ffffff;font-family:Consolas,monospace;">${equippedCount}/${slotsUnlocked}</strong>${debugAll ? ` &bull; <strong style="color:#f87171;">DEBUG (${displayCards.length})</strong>` : ''}</div>
            </div></div>
        </div>
        <div style="flex:1;min-height:0;overflow-y:auto;padding-right:6px;"><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(116px,1fr));gap:16px 14px;">${cardsGridHtml}</div></div>
    </div>`;
};
