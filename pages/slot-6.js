window.TOWER_PAGES = window.TOWER_PAGES || {};

if (!window.__MOD_ADMIN_HOOKED) {
    window.__MOD_ADMIN_HOOKED = true;
    let lastAdm = Boolean(window.__ADMIN_MODE_ENABLED);
    setInterval(() => {
        if (typeof ACTIVE_SLOT === 'undefined' || Number(ACTIVE_SLOT) !== 6) return;
        const cur = Boolean(window.__ADMIN_MODE_ENABLED);
        if (cur !== lastAdm) {
            lastAdm = cur;
            if (typeof renderActivePage === 'function') renderActivePage(6);
        }
    }, 250);
}

window.TOWER_PAGES.slot6 = function renderModulesPage({ raw, fullData, svgs, devMode }) {
    const r = raw || {};
    const sdk = fullData?.sdk || {};
    const modsSdk = sdk.modules || {};
    const equipped = Array.isArray(modsSdk.equipped) ? modsSdk.equipped : [];
    const inventory = Array.isArray(modsSdk.inventory) ? modsSdk.inventory : [];

    const modPresets = Array.isArray(r.ModulePresets) ? r.ModulePresets : [];
    const curModPreset = Number(r.CurrentModulePreset) || 0;
    if (window.__MOD_PRESET_IDX === undefined) window.__MOD_PRESET_IDX = curModPreset;
    if (window.__MOD_INSPECT_KEY === undefined) window.__MOD_INSPECT_KEY = null;

    const isAdminActive = Boolean(devMode || window.__ADMIN_MODE_ENABLED);
    window.setModulePreset = (idx) => {
        window.__MOD_PRESET_IDX = Number(idx) || 0;
        window.__MOD_RANDOM_STATE = null;
        window.__MOD_INSPECT_KEY = null;
        if (typeof renderActivePage === 'function' && Number(ACTIVE_SLOT) === 6) renderActivePage(6);
    };
    window.inspectModuleSlot = (key) => {
        window.__MOD_INSPECT_KEY = key || null;
        if (typeof renderActivePage === 'function' && Number(ACTIVE_SLOT) === 6) renderActivePage(6);
    };
    window.clearRandomModules = () => {
        window.__MOD_RANDOM_STATE = null;
        window.__MOD_INSPECT_KEY = null;
        if (typeof renderActivePage === 'function' && Number(ACTIVE_SLOT) === 6) renderActivePage(6);
    };
    window.toggleUnlockPresetsAdmin = () => {
        window.__MOD_FORCE_UNLOCK_PRESETS = !window.__MOD_FORCE_UNLOCK_PRESETS;
        if (typeof renderActivePage === 'function' && Number(ACTIVE_SLOT) === 6) renderActivePage(6);
    };

    const MODULE_ASSET_MAP = {
        'Astral Deliverance': 'cannon/u/ad.png', 'Being Annihilator': 'cannon/u/ba.png', 'Death Penalty': 'cannon/u/dp.png',
        'Havoc Bringer': 'cannon/u/hb.png', 'Shrink Ray': 'cannon/u/sr.png', 'Amplifying Strike': 'cannon/u/as.png', 'Gravimetric Strike': 'cannon/u/gs.png',
        'Anti-Cube Portal': 'armor/u/acp.png', 'Negative Mass Projector': 'armor/u/nmp.png', 'Space Displacer': 'armor/u/sd.png',
        'Wormhole Redirector': 'armor/u/wr.png', 'Sharp Fortitude': 'armor/u/sf.png', 'Orbital Augment': 'armor/u/oa.png', 'Stasis Pulse': 'armor/u/sp.png',
        'Black Hole Digestor': 'generator/u/bhd.png', 'Galaxy Compressor': 'generator/u/gc.png', 'Pulsar Harvester': 'generator/u/ph.png',
        'Singularity Harness': 'generator/u/sh.png', 'Project Funding': 'generator/u/pf.png', 'Restorative Bonus': 'generator/u/rb.png', 'Inertia Thruster': 'generator/u/it.png',
        'Dimension Core': 'core/u/dc.png', 'Harmony Conductor': 'core/u/hc.png', 'Multiverse Nexus': 'core/u/mvn.png',
        'Om Chip': 'core/u/oc.png', 'Primordial Collapse': 'core/u/pc.png', 'Magnetic Hook': 'core/u/mh.png', 'Temporal Beacon': 'core/u/tb.png',
        'Bounce Blitzer': 'cannon/nu/nu_bb.png', 'Omniboost': 'cannon/nu/nu_ob.png', 'Rapidfire': 'cannon/nu/nu_rb.png',
        'Sub-Zero': 'cannon/nu/nu_sb.png', 'Electron Cannon': 'cannon/nu/nu_ec.png', 'Micro Cannon': 'cannon/nu/nu_mc.png',
        'Diamond Nanowall': 'armor/nu/nu_dn.png', 'Nano Intercept': 'armor/nu/nu_ni.png', 'Photon Counter': 'armor/nu/nu_pc.png',
        'Solar Reflector': 'armor/nu/nu_sr.png', 'Electron Barrier': 'armor/nu/nu_eb.png', 'Micro Barrier': 'armor/nu/nu_mb.png',
        'Orbital Sail': 'generator/nu/nu_os.png', 'Stellar Lift': 'generator/nu/nu_sl.png', 'Astral Reactor': 'generator/nu/nu_ar.png',
        'Solar Drive': 'generator/nu/nu_sds.png', 'Electron Core': 'generator/nu/nu_ec.png', 'Micro Core': 'generator/nu/nu_mc.png',
        'Eon Mind': 'core/nu/nu_em.png', 'Galacton': 'core/nu/nu_gl.png', 'Matrix Sim': 'core/nu/nu_ms.png',
        'Electron Conduit': 'core/nu/nu_ec.png', 'Micro Conduit': 'core/nu/nu_mc.png'
    };

    const getModAssetFile = (mod) => {
        if (!mod || !mod.mappedName) return 'cannon/nu/nu_bb.png';
        if (MODULE_ASSET_MAP[mod.mappedName]) return MODULE_ASSET_MAP[mod.mappedName];
        const cat = String(mod.category || 'cannon').toLowerCase();
        const init = String(mod.mappedInitials || 'bb').toLowerCase();
        return `${cat}/nu/nu_${init}.png`;
    };

    const getCategoryBgFile = (categoryName, rarityLabel, isEmptySlot = false) => {
        const cat = String(categoryName || 'cannon').toLowerCase();
        if (isEmptySlot) return `modules/${cat}/bg/bg_${cat}_empty.png`;
        const clean = String(rarityLabel || 'Common').trim().toLowerCase();
        if (clean.startsWith('ancestral')) return `modules/${cat}/bg/bg_ancestral.png`;
        const isPlus = clean.includes('+');
        const base = clean.replace('+', '').trim() || 'common';
        return `modules/${cat}/bg/bg_${base}${isPlus ? '_plus' : ''}.png`;
    };
    const RARITY_STYLES = {
        'Common': { color: '#94a3b8', bg: 'rgba(148,163,184,0.14)', border: 'rgba(148,163,184,0.38)' },
        'Rare': { color: '#38bdf8', bg: 'rgba(56,189,248,0.14)', border: 'rgba(56,189,248,0.45)' },
        'Rare +': { color: '#38bdf8', bg: 'rgba(56,189,248,0.18)', border: 'rgba(56,189,248,0.55)' },
        'Epic': { color: '#c084fc', bg: 'rgba(192,132,252,0.15)', border: 'rgba(192,132,252,0.5)' },
        'Epic +': { color: '#c084fc', bg: 'rgba(192,132,252,0.2)', border: 'rgba(192,132,252,0.6)' },
        'Legendary': { color: '#fb923c', bg: 'rgba(251,146,60,0.15)', border: 'rgba(251,146,60,0.52)' },
        'Legendary +': { color: '#fb923c', bg: 'rgba(251,146,60,0.2)', border: 'rgba(251,146,60,0.62)' },
        'Mythic': { color: '#f43f5e', bg: 'rgba(244,63,94,0.16)', border: 'rgba(244,63,94,0.55)' },
        'Mythic +': { color: '#f43f5e', bg: 'rgba(244,63,94,0.22)', border: 'rgba(244,63,94,0.65)' },
        'Ancestral': { color: '#34d399', bg: 'rgba(52,211,153,0.16)', border: 'rgba(52,211,153,0.58)' }
    };

    const RARITY_MAX_LEVELS = {
        'Common': 20, 'Rare': 40, 'Rare +': 60, 'Epic': 80, 'Epic +': 100,
        'Legendary': 120, 'Legendary +': 140, 'Mythic': 160, 'Mythic +': 180, 'Ancestral': 200
    };

    const getRarityStyle = (label) => {
        const clean = String(label || 'Common');
        if (RARITY_STYLES[clean]) return RARITY_STYLES[clean];
        if (clean.startsWith('Ancestral')) return RARITY_STYLES['Ancestral'];
        return RARITY_STYLES['Common'];
    };

    const getModMaxLevel = (rarityLabel) => {
        const clean = String(rarityLabel || 'Common');
        if (RARITY_MAX_LEVELS[clean]) return RARITY_MAX_LEVELS[clean];
        return 200;
    };

    const getMaxSubSlots = (lvl) => {
        const l = Number(lvl) || 0;
        if (l >= 201) return 7;
        if (l >= 161) return 6;
        if (l >= 141) return 5;
        if (l >= 101) return 4;
        if (l >= 41) return 3;
        if (l >= 1) return 2;
        return 0;
    };

    const SUB_UNLOCK_LEVELS = Array.of(1, 1, 41, 101, 141, 161, 201, 241);
    const MAIN_STAT_LABELS = { Cannon: 'Tower Damage', Armor: 'Tower Health', Generator: 'Coin Bonus', Core: 'UW Damage' };
    const CATEGORIES = Array.of('Cannon', 'Armor', 'Generator', 'Core');
    const allModulesPool = [
        ...equipped.filter((m) => m && m.guid),
        ...inventory.filter((m) => m && m.guid)
    ];

    let maxUnlockedModPreset = Math.max(0, curModPreset);
    modPresets.forEach((mp, idx) => {
        if (!mp) return;
        const hasAny = (Array.isArray(mp.PrimaryModuleGuids) && mp.PrimaryModuleGuids.some(Boolean))
            || (Array.isArray(mp.AssistModuleGuids) && mp.AssistModuleGuids.some(Boolean));
        const hasCustomName = mp.PresetName && String(mp.PresetName).trim() !== '' && String(mp.PresetName).trim() !== `Preset ${idx + 1}`;
        const isUnlockedFlag = mp.Unlocked === true || mp.IsUnlocked === true || Number(mp.Unlocked) > 0;
        if (idx === curModPreset || hasAny || hasCustomName || isUnlockedFlag) maxUnlockedModPreset = Math.max(maxUnlockedModPreset, idx);
    });
    if (window.__MOD_FORCE_UNLOCK_PRESETS) {
        maxUnlockedModPreset = Math.max(maxUnlockedModPreset, Math.max(4, modPresets.length - 1));
    }


    const pIdx = Math.max(0, Math.min(maxUnlockedModPreset, Number(window.__MOD_PRESET_IDX) || 0));
    const activePresetObj = modPresets.at(pIdx) || null;

    const RANDOM_POOL = {
        Cannon: [
            { name: 'Astral Deliverance', unique: 'Bounce shot range is increased by 20%. Each bounce increases projectile damage by 60%.' },
            { name: 'Being Annihilator', unique: 'When you super crit, your next 4 shots are guaranteed to super crit.' },
            { name: 'Death Penalty', unique: 'Chance of 12% to mark an enemy for death when it spawns. Marked enemies die on the first hit.' },
            { name: 'Havoc Bringer', unique: '20% chance for rend armor to instantly reach max multiplier.' },
            { name: 'Shrink Ray', unique: 'Attacks have a 1% chance to apply a non-stacking effect that decreases the enemy mass by 40%.' },
            { name: 'Amplifying Strike', unique: 'Killing a Boss or Elite increases Tower Damage by 5x for 22 seconds.' },
            { name: 'Gravimetric Strike', unique: 'Projectiles pull nearby enemies inward on impact and deal bonus damage based on distance.' }
        ],
        Armor: [
            { name: 'Anti-Cube Portal', unique: 'Enemies take 20x damage for 7s after they are hit by a shockwave.' },
            { name: 'Negative Mass Projector', unique: 'Orbs reduce enemy damage by 2% and speed by 2% per hit, up to 50%.' },
            { name: 'Space Displacer', unique: 'Land mines have a 25% chance to spawn as an Inner Land Mine instead of a normal mine.' },
            { name: 'Wormhole Redirector', unique: 'Health Regen can heal up to 75% of Package Max Recovery.' },
            { name: 'Sharp Fortitude', unique: 'Increases The Wall health and regen by 2.0x. Wall thorns increase by +1% per hit.' },
            { name: 'Orbital Augment', unique: 'Spawns 2 extra electrons orbiting your tower that deal plasma damage to enemies.' },
            { name: 'Stasis Pulse', unique: 'Periodically emits a stasis pulse that briefly freezes nearby enemies and reduces their attack speed.' }
        ],
        Generator: [
            { name: 'Black Hole Digestor', unique: 'Temporarily get 7% extra Coins / Kill bonus for each free upgrade you got on the current wave.' },
            { name: 'Galaxy Compressor', unique: 'Collecting a recovery package reduces the cooldown of all Ultimate Weapons by 17 seconds.' },
            { name: 'Pulsar Harvester', unique: 'Each time a projectile hits an enemy, there is a 2.5% chance it will reduce their health and attack level by 1.' },
            { name: 'Singularity Harness', unique: 'Increases the range of each bot by +12m. Enemies killed within Golden Bot range drop 2x coins.' },
            { name: 'Project Funding', unique: 'Gain a damage multiplier equal to 75% of the number of digits in your current Cash.' },
            { name: 'Restorative Bonus', unique: 'Collecting a Recovery Package increases Attack Speed by 20% for 12 seconds.' },
            { name: 'Inertia Thruster', unique: 'Gain stacking Coin Bonus and Cash Bonus while remaining undamaged during a wave.' }
        ],
        Core: [
            { name: 'Dimension Core', unique: 'Chain Lightning has a 60% chance of hitting the initial target. Shock chance & multiplier are doubled.' },
            { name: 'Harmony Conductor', unique: 'Poisoned enemies have a 25% chance to miss an attack (Boss chance is halved).' },
            { name: 'Multiverse Nexus', unique: 'Death Wave, Golden Tower, and Black Hole will always activate at the same time, averaging their cooldowns -10s.' },
            { name: 'Om Chip', unique: 'Spotlight will rotate to focus a Boss when it spawns until it is destroyed.' },
            { name: 'Primordial Collapse', unique: 'Spawns 1 additional Black Hole. Enemies inside Black Hole deal 65% less damage.' },
            { name: 'Magnetic Hook', unique: 'Fires 4 Inner Land Mines directly at Bosses when they enter tower range.' },
            { name: 'Temporal Beacon', unique: 'Extends active Ultimate Weapon durations and slows enemies inside Ultimate Weapon zones.' }
        ]
    };

    const RANDOM_COMMONS = { Cannon: ['Electron Cannon', 'Micro Cannon'], Armor: ['Electron Barrier', 'Micro Barrier'], Generator: ['Electron Core', 'Micro Core'], Core: ['Electron Conduit', 'Micro Conduit'] };
    const RANDOM_RARES = { Cannon: ['Bounce Blitzer', 'Omniboost', 'Rapidfire', 'Sub-Zero'], Armor: ['Diamond Nanowall', 'Nano Intercept', 'Photon Counter', 'Solar Reflector'], Generator: ['Orbital Sail', 'Stellar Lift', 'Astral Reactor', 'Solar Drive'], Core: ['Eon Mind', 'Galacton', 'Matrix Sim'] };
    const RANDOM_SUBSTATS = {
        Cannon: ['+3 Attack Speed', '+10x Critical Factor', '+4% Critical Chance', '+3 Multishot Targets', '+12% Super Crit Chance', '+4x Super Crit Mult', '+15% Rend Armor Chance'],
        Armor: ['+6% Defense %', '+90% Wall Health', '+250% Health Regen', '+7% Thorns Damage', '+1.5m Shockwave Size', '+8% Death Defy', '+3s Wall Rebuild'],
        Generator: ['+6% Enemy Attack Level Skip', '+6% Enemy Health Level Skip', '+11% Package Chance', '+0.5x Coins / Kill Bonus', '+8% Free Attack Upgrade', '+8% Free Utility Upgrade', '+12% Cash Bonus'],
        Core: ['+3x Golden Tower Bonus', '+10m Black Hole Size', '+3s Black Hole Duration', '+2 Death Wave Quantity', '+11° Spotlight Angle', '+15x Spotlight Bonus', '+5% Chrono Field Speed Reduction']
    };
    const getBaseRarityTier = (rarityLabel) => {
        const s = String(rarityLabel || 'Common');
        if (s.startsWith('Ancestral')) return 5;
        if (s.startsWith('Mythic')) return 4;
        if (s.startsWith('Legendary')) return 3;
        if (s.startsWith('Epic')) return 2;
        if (s.startsWith('Rare')) return 1;
        return 0;
    };

    window.randomizeModulesAdmin = () => {
        const allRarities = [
            'Common', 'Rare', 'Rare +', 'Epic', 'Epic +',
            'Legendary', 'Legendary +', 'Mythic', 'Mythic +',
            'Ancestral', 'Ancestral 1★', 'Ancestral 2★', 'Ancestral 3★', 'Ancestral 4★', 'Ancestral 5★'
        ];
        const subRarityTiers = ['Common', 'Rare', 'Epic', 'Legendary', 'Mythic', 'Ancestral'];
        const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
        const out = [];
        const assistsUnlockedInRoll = Math.random() < 0.72;

        CATEGORIES.forEach((cat) => {
            const uPool = [...RANDOM_POOL[cat]].sort(() => Math.random() - 0.5);
            const rPool = [...RANDOM_RARES[cat]].sort(() => Math.random() - 0.5);
            const cPool = [...RANDOM_COMMONS[cat]].sort(() => Math.random() - 0.5);

            ['primary', 'assist'].forEach((role, rIdx) => {
                if (role === 'assist' && !assistsUnlockedInRoll) {
                    out.push({
                        role, category: cat, infoIndex: null, mappedName: null,
                        __forcedEmpty: false, __forcedLocked: true,
                        assistSlotUniqueRarity: null, assistMainStatUpgradeLevel: 0,
                        assistSubstatUpgradeLevel: 0, assistUniqueEffectUpgradeLevel: 0
                    });
                    return;
                }

                const emptyChance = role === 'assist' ? 0.35 : 0.15;
                if (Math.random() < emptyChance) {
                    out.push({
                        role, category: cat, infoIndex: null, mappedName: null,
                        __forcedEmpty: true, __forcedLocked: false,
                        assistSlotUniqueRarity: role === 'assist' ? 'Ancestral' : null,
                        assistMainStatUpgradeLevel: role === 'assist' ? 1 : 0,
                        assistSubstatUpgradeLevel: 0, assistUniqueEffectUpgradeLevel: 0
                    });
                    return;
                }

                const rar = pick(allRarities);
                const maxSubTier = getBaseRarityTier(rar);
                const allowedSubRarities = subRarityTiers.slice(0, maxSubTier + 1);
                let modName = uPool[rIdx].name;
                let modUnique = uPool[rIdx].unique;
                if (maxSubTier === 0) { modName = cPool[rIdx % cPool.length]; modUnique = ''; }
                else if (maxSubTier === 1) { modName = rPool[rIdx % rPool.length]; modUnique = ''; }

                const maxLv = getModMaxLevel(rar);
                const lv = Math.max(1, Math.min(maxLv, Math.floor(Math.random() * maxLv) + 1));
                const mult = Number((1 + lv * (role === 'primary' ? 0.048 : 0.022)).toFixed(3));
                const openSlots = getMaxSubSlots(lv);
                const subPool = [...RANDOM_SUBSTATS[cat]].sort(() => Math.random() - 0.5).slice(0, openSlots);

                out.push({
                    role, category: cat, infoIndex: rIdx + 1, mappedName: modName, rarityLabel: rar, level: lv, mainStatMult: mult, uniqueEffect: modUnique,
                    resolvedEffects: subPool.map((txt) => ({ rarityName: pick(allowedSubRarities), displayText: txt, label: txt })),
                    assistSlotUniqueRarity: 'Ancestral',
                    assistMainStatUpgradeLevel: role === 'assist' ? Math.floor(Math.random() * 20) + 1 : 0,
                    assistSubstatUpgradeLevel: role === 'assist' ? Math.floor(Math.random() * 20) + 1 : 0,
                    assistUniqueEffectUpgradeLevel: role === 'assist' ? Math.floor(Math.random() * 5) + 1 : 0
                });
            });
        });

        window.__MOD_RANDOM_STATE = out;
        window.__MOD_INSPECT_KEY = null;
        if (typeof renderActivePage === 'function' && Number(ACTIVE_SLOT) === 6) renderActivePage(6);
    };

    const getSlotModule = (role, cat, catIdx) => {
        if (Array.isArray(window.__MOD_RANDOM_STATE)) {
            return window.__MOD_RANDOM_STATE.find((m) => m && m.role === role && m.category === cat) || null;
        }
        if (pIdx === curModPreset || !activePresetObj) {
            return equipped.find((m) => m && m.role === role && m.category === cat) || null;
        }
        const guidArr = role === 'primary' ? activePresetObj.PrimaryModuleGuids : activePresetObj.AssistModuleGuids;
        const targetGuid = Array.isArray(guidArr) ? guidArr.at(catIdx) : null;
        if (targetGuid) {
            const found = allModulesPool.find((m) => m.guid === targetGuid);
            if (found) return Object.assign({}, found, { role });
        }
        return equipped.find((m) => m && m.role === role && m.category === cat) || null;
    };
    const CATEGORY_ICON_OFFSETS = {
        cannon:    { size: 0.70, top: 0, left: 0 },
        armor:     { size: 0.70, top: 0, left: 0 },
        generator: { size: 0.70, top: 0, left: 0 },
        core:      { size: 0.70, top: 0, left: 0 }
    };

    const makeFittedModImg = (assetFile, altText, categoryName, sizeScale = 1, extraShadow = '') => {
        const cat = String(categoryName || 'cannon').toLowerCase();
        const cfg = CATEGORY_ICON_OFFSETS[cat] || CATEGORY_ICON_OFFSETS.cannon;
        const boxSize = Math.round(128 * sizeScale);
        const iconPx = Math.round(boxSize * cfg.size);
        const offTop = Math.round(boxSize * cfg.top);
        const offLeft = Math.round(boxSize * cfg.left);
        return `<img src="assets/modules/${assetFile}" alt="${altText}" style="width:${iconPx}px;height:${iconPx}px;margin-top:${offTop}px;margin-left:${offLeft}px;object-fit:contain;display:block;${extraShadow}">`;
    };

    const renderCategoryFrame = (categoryName, innerHtml, sizeScale = 1, rarityLabel = null, isEmptySlot = false) => {
        const cat = String(categoryName || '').toLowerCase();
        const bgRel = getCategoryBgFile(cat, rarityLabel, isEmptySlot);
        const boxSize = Math.round(128 * sizeScale);
        const maskBlocker = `<div style="position:absolute;inset:0;background:#0f172a;-webkit-mask:url('assets/${bgRel}') center/contain no-repeat;mask:url('assets/${bgRel}') center/contain no-repeat;pointer-events:none;z-index:0;"></div>`;
        return `<div style="width:${boxSize}px;height:${boxSize}px;position:relative;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
            ${maskBlocker}
            <img src="assets/${bgRel}" alt="" style="position:relative;z-index:1;width:100%;height:100%;object-fit:contain;pointer-events:none;">
            ${isEmptySlot ? '' : `<div style="position:absolute;inset:0;z-index:2;display:flex;align-items:center;justify-content:center;pointer-events:none;">${innerHtml}</div>`}
        </div>`;
    };
    
    const getRarityMaxLevelCap = (rarityLabel) => {
        const clean = String(rarityLabel || '').toLowerCase().replace(/\s*\+.*/, '').trim();
        if (clean === 'common') return 20;
        if (clean === 'rare') return 40;
        if (clean === 'epic') return 60;
        if (clean === 'legendary') return 100;
        if (clean === 'mythic') return 140;
        return 300;
    };

    const renderSubEffectsHtml = (mod) => {
        const effectiveLv = Math.min(Number(mod.level) || 0, getRarityMaxLevelCap(mod.rarityLabel));
        const maxActive = getMaxSubSlots(effectiveLv);
        const effects = Array.isArray(mod.resolvedEffects) ? mod.resolvedEffects : [];
        const subRarityTiers = ['Common', 'Rare', 'Epic', 'Legendary', 'Mythic', 'Ancestral'];
        const maxModTier = getBaseRarityTier(mod.rarityLabel);

        return Array.from({ length: 7 }, (_, i) => {
            const eff = effects.at(i);
            const isSlotOpen = i < maxActive;
            const reqLv = SUB_UNLOCK_LEVELS.at(i) || 1;

            if (!isSlotOpen) {
                return `<div style="background:#0b1222;border:1px dashed rgba(148,163,184,0.22);border-radius:7px;padding:6px 9px;display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:0.74rem;color:#64748b;opacity:0.55;">
                    <span>Slot ${i + 1}: Locked</span>
                    <span style="font-family:Consolas,monospace;font-size:0.68rem;font-weight:800;color:#94a3b8;">Unlock at Lv. ${reqLv}</span>
                </div>`;
            }

            if (!eff) {
                return `<div style="background:#0b1222;border:1px dashed rgba(148,163,184,0.22);border-radius:7px;padding:6px 9px;display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:0.74rem;color:#64748b;opacity:0.85;">
                    <span>Slot ${i + 1}: Empty</span>
                    <span style="font-family:Consolas,monospace;font-size:0.68rem;font-weight:800;color:#38bdf8;">Open</span>
                </div>`;
            }

            const rawEffTier = getBaseRarityTier(eff.rarityName);
            const safeRarityName = rawEffTier > maxModTier ? subRarityTiers[maxModTier] : (eff.rarityName || 'Common');
            const rStyle = getRarityStyle(safeRarityName);
            const fullRarity = String(safeRarityName).toUpperCase();
            return `<div style="background:#0b1222;border:1px solid ${rStyle.border};border-left:3px solid ${rStyle.color};border-radius:7px;padding:6px 9px;display:flex;align-items:center;gap:6px;min-width:0;">
                <span style="background:${rStyle.bg};color:${rStyle.color};border:1px solid ${rStyle.border};font-size:0.62rem;font-weight:900;padding:1px 6px;border-radius:4px;flex-shrink:0;">${fullRarity}</span>
                <span style="color:#f1f5f9;font-size:0.76rem;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${eff.displayText || eff.label}</span>
            </div>`;
        }).join('');
    };

    const __INSPECT_REGISTRY = {};

    const getTierHighestWave = (tierNum) => {
        const idx = tierNum - 1;
        if (Array.isArray(r.HighestWavePerTier) && r.HighestWavePerTier[idx] !== undefined) return Number(r.HighestWavePerTier[idx]) || 0;
        if (Array.isArray(r.TierWaves) && r.TierWaves[idx] !== undefined) return Number(r.TierWaves[idx]) || 0;
        if (Array.isArray(sdk.tiers) && sdk.tiers[idx]) return Number(sdk.tiers[idx].highestWave || sdk.tiers[idx].wave) || 0;
        const directKey = r[`Tier${tierNum}HighestWave`] ?? r[`HighestWaveTier${tierNum}`];
        if (directKey !== undefined) return Number(directKey) || 0;
        return 0;
    };

    const isPrimaryModulesUnlocked = () => {
        if (Array.isArray(window.__MOD_RANDOM_STATE) && window.__MOD_RANDOM_STATE.some((m) => m && m.role === 'primary' && m.infoIndex !== null)) return true;
        if (equipped.some((m) => m && m.role === 'primary' && m.infoIndex !== null)) return true;
        if (inventory.length > 0) return true;
        if (r.ModulesUnlocked === true || Number(r.ModulesUnlocked) > 0) return true;
        return getTierHighestWave(2) >= 90;
    };

    const isAssistSlotUnlocked = (mod, categoryName) => {
        if (window.__MOD_FORCE_UNLOCK_ASSISTS) return true;
        if (Array.isArray(window.__MOD_RANDOM_STATE) && window.__MOD_RANDOM_STATE.some((m) => m && m.role === 'assist' && m.infoIndex !== null)) return true;
        if (equipped.some((m) => m && m.role === 'assist' && m.infoIndex !== null && m.mappedName)) return true;
        if (mod && mod.infoIndex !== null && mod.mappedName) return true;
        if (mod && mod.__forcedEmpty === true) return true;
        if (mod && mod.__forcedLocked === true) return false;
        if ((Number(mod?.assistUniqueEffectUpgradeLevel) || 0) > 0) return true;
        if ((Number(mod?.assistMainStatUpgradeLevel) || 0) > 0) return true;
        if ((Number(mod?.assistSubstatUpgradeLevel) || 0) > 0) return true;
        if (getTierHighestWave(19) < 40) return false;
        const catLow = String(categoryName || '').toLowerCase();
        for (const [k, v] of Object.entries(r)) {
            if (/assist/i.test(k) && new RegExp(catLow, 'i').test(k) && (v === true || Number(v) > 0)) return true;
        }
        return false;
    };    const renderModuleSlot = (mod, roleLabel, categoryName, scale = 1) => {
        const isEmpty = !mod || mod.infoIndex === null || !mod.mappedName;
        const boxPad = scale < 1 ? '3px 10px' : '4px 14px';
        const fontSize = scale < 1 ? '0.78rem' : '0.94rem';

        if (isEmpty) {
            const isAssist = roleLabel === 'Assist';
            const unlocked = mod?.__forcedLocked ? false : (mod?.__forcedEmpty ? true : (isAssist ? isAssistSlotUnlocked(mod, categoryName) : isPrimaryModulesUnlocked()));
            const isLockedSlot = !unlocked;
            const reqHint = isAssist ? 'Unlock: T19 W40+' : 'Unlock: T2 W90+';

            const pillStyle = isLockedSlot
                ? 'background:#090e1a;border:1.5px solid rgba(100,116,139,0.28);color:#475569;'
                : 'background:rgba(56,189,248,0.08);border:1.5px dashed rgba(56,189,248,0.45);color:#38bdf8;';
            const pillContent = isLockedSlot ? 'LOCKED' : 'EMPTY';

            return `<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;" title="${roleLabel} ${categoryName} (${isLockedSlot ? `Locked • ${reqHint}` : 'Empty Slot'})">
                <div style="opacity:${isLockedSlot ? '0.58' : '0.95'};">
                    ${renderCategoryFrame(categoryName, '', scale, null, true)}
                </div>
                <div style="${pillStyle}border-radius:8px;padding:${boxPad};font-family:Consolas,monospace;font-size:${fontSize};font-weight:900;letter-spacing:0.6px;white-space:nowrap;">${pillContent}</div>
            </div>`;
        }

        const inspectKey = `${roleLabel}_${categoryName}`;
        __INSPECT_REGISTRY[inspectKey] = { mod, roleLabel, categoryName };

        const rStyle = getRarityStyle(mod.rarityLabel);
        const assetFile = getModAssetFile(mod);
        const lvNum = Number(mod.level) || 1;
        const imgHtml = makeFittedModImg(assetFile, mod.mappedName, categoryName, scale, 'filter:drop-shadow(0 2px 6px rgba(0,0,0,0.9));');
        return `<div onclick="window.inspectModuleSlot('${inspectKey}')" style="cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;transition:transform 0.14s ease;" onmouseover="this.style.transform='scale(1.04)'" onmouseout="this.style.transform='scale(1)'" title="Klik voor details: ${mod.mappedName}">
            ${renderCategoryFrame(categoryName, imgHtml, scale, mod.rarityLabel, false)}
            <div style="background:#0f172a;border:1.5px solid ${rStyle.border};border-radius:8px;padding:${boxPad};font-family:Consolas,monospace;font-size:${fontSize};font-weight:900;color:#ffffff;box-shadow:0 4px 12px rgba(0,0,0,0.45);white-space:nowrap;">Lv. <span style="color:${rStyle.color};">${lvNum}</span></div>
        </div>`;
    };
    const renderModuleDetailModal = (entry) => {
        if (!entry || !entry.mod) return '';
        const { mod, roleLabel, categoryName } = entry;
        const isAssist = roleLabel === 'Assist';
        const rStyle = getRarityStyle(mod.rarityLabel);
        const assetFile = getModAssetFile(mod);
        const lvNum = Number(mod.level) || 1;
        const maxLv = getModMaxLevel(mod.rarityLabel);
        const multVal = Number(mod.mainStatMult) > 0 ? `x${Number(mod.mainStatMult).toFixed(3)}` : '';
        const statLabel = MAIN_STAT_LABELS[categoryName] || 'Main Stat';
        const cleanUnique = mod.uniqueEffect ? String(mod.uniqueEffect).trim() : '';

        const assistCap = mod.assistSlotUniqueRarity || null;
        const assistCapStyle = assistCap ? getRarityStyle(assistCap) : null;
        const assistBarHtml = isAssist ? `<div style="background:#131d33;border:1px solid rgba(56,189,248,0.28);border-radius:9px;padding:8px 12px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;font-size:0.76rem;font-weight:800;">
            <span style="color:#94a3b8;">Assist Unique Cap: ${assistCap ? `<span style="color:${assistCapStyle.color};">${assistCap}</span>` : '<span style="color:#cbd5e1;">Default</span>'}</span>
            <span style="font-family:Consolas,monospace;color:#38bdf8;">Main Lv.${Number(mod.assistMainStatUpgradeLevel) || 0} &bull; Sub Lv.${Number(mod.assistSubstatUpgradeLevel) || 0} &bull; Uniq Lv.${Number(mod.assistUniqueEffectUpgradeLevel) || 0}</span>
        </div>` : '';

        const imgHtml = makeFittedModImg(assetFile, mod.mappedName, categoryName, 1.08, 'filter:drop-shadow(0 2px 8px rgba(0,0,0,0.9));');
        const frameHtml = renderCategoryFrame(categoryName, imgHtml, 1.08, mod.rarityLabel, false);

        return `<div onclick="if(event.target===this) window.inspectModuleSlot(null)" style="position:fixed;inset:0;z-index:9999;background:rgba(4,7,15,0.82);backdrop-filter:blur(5px);display:flex;align-items:center;justify-content:center;padding:18px;">
            <div style="width:100%;max-width:460px;background:linear-gradient(180deg,#0f172a 0%,#090f1d 100%);border:2px solid #38bdf8;border-radius:16px;padding:20px 22px;box-shadow:0 24px 60px rgba(0,0,0,0.85),0 0 28px rgba(56,189,248,0.22);display:flex;flex-direction:column;gap:16px;position:relative;text-align:left;">
                <button type="button" onclick="window.inspectModuleSlot(null)" style="position:absolute;top:14px;right:14px;width:32px;height:32px;border-radius:8px;background:#131d33;border:1.5px solid rgba(56,189,248,0.4);color:#34d399;font-size:1.1rem;font-weight:900;cursor:pointer;display:flex;align-items:center;justify-content:center;line-height:1;">&#10005;</button>
                <div style="display:flex;align-items:flex-start;gap:18px;padding-right:32px;">
                    <div style="display:flex;flex-direction:column;align-items:center;gap:10px;flex-shrink:0;">
                        ${frameHtml}
                        <div style="font-family:Consolas,monospace;font-size:1.05rem;font-weight:900;color:#ffffff;">Lv. <span style="color:${rStyle.color};">${lvNum}</span><span style="color:#64748b;">/${maxLv}</span></div>
                    </div>
                    <div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:7px;padding-top:4px;">
                        <div style="display:inline-flex;align-items:center;gap:6px;">
                            <span style="background:${rStyle.bg};color:${rStyle.color};border:1px solid ${rStyle.border};font-size:0.74rem;font-weight:900;padding:2px 10px;border-radius:6px;letter-spacing:0.6px;text-transform:uppercase;">${mod.rarityLabel || 'Common'}</span>
                        </div>
                        <div style="color:#ffffff;font-size:1.28rem;font-weight:900;line-height:1.2;">${mod.mappedName}</div>
                        ${multVal ? `<div style="display:flex;align-items:center;gap:6px;margin-top:2px;">
                            <span style="color:#38bdf8;font-family:Consolas,monospace;font-size:0.96rem;font-weight:900;">${multVal}</span>
                            <span style="color:#e2e8f0;font-size:0.92rem;font-weight:800;">${statLabel}</span>
                        </div>` : ''}
                        <div style="color:#94a3b8;font-size:0.82rem;font-weight:800;margin-top:2px;">Equipped: <span style="color:#38bdf8;">${roleLabel}</span></div>
                    </div>
                </div>
                ${assistBarHtml}
                <div style="display:flex;flex-direction:column;gap:8px;">
                    <div style="color:#ffffff;font-size:0.92rem;font-weight:900;text-align:center;letter-spacing:0.4px;">Unique Effect</div>
                    <div style="background:#131d33;border:1.5px solid ${cleanUnique ? 'rgba(56,189,248,0.32)' : 'rgba(148,163,184,0.2)'};border-radius:10px;padding:12px 14px;color:${cleanUnique ? '#f1f5f9' : '#64748b'};font-size:0.82rem;font-weight:700;line-height:1.45;text-align:center;">${cleanUnique || 'No Unique Effect (Standard Module)'}</div>
                </div>
                <div style="display:flex;flex-direction:column;gap:8px;">
                    <div style="color:#ffffff;font-size:0.92rem;font-weight:900;text-align:center;letter-spacing:0.4px;">Effects</div>
                    <div style="display:flex;flex-direction:column;gap:6px;">${renderSubEffectsHtml(mod)}</div>
                </div>
            </div>
        </div>`;
    };
    const renderCornerPair = (catName, isRightSide = false) => {
        const catIdx = CATEGORIES.indexOf(catName);
        const primMod = getSlotModule('primary', catName, catIdx);
        const asstMod = getSlotModule('assist', catName, catIdx);
        const isTriangle = catName === 'Generator';
        const lineTop = isTriangle ? 76 : 67;
        const assistTop = isTriangle ? 27 : 21;
        const lineBounds = isRightSide
            ? (isTriangle ? 'left:67px;right:73px;' : 'left:67px;right:84px;')
            : 'left:84px;right:67px;';

        return `<div style="position:relative;display:flex;align-items:flex-start;gap:28px;flex-direction:${isRightSide ? 'row' : 'row-reverse'};">
            <div style="position:absolute;top:${lineTop}px;${lineBounds}height:4px;transform:translateY(-50%);background:#ffffff;box-shadow:0 0 8px rgba(255,255,255,0.65);pointer-events:none;z-index:0;"></div>
            <div style="position:relative;z-index:2;">${renderModuleSlot(primMod, 'Primary', catName, 1.05)}</div>
            <div style="margin-top:${assistTop}px;position:relative;z-index:2;">${renderModuleSlot(asstMod, 'Assist', catName, 0.72)}</div>
        </div>`;
    };

    const centerTowerHtml = `<div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:410px;height:560px;display:flex;align-items:center;justify-content:center;pointer-events:none;z-index:2;">
        <img src="assets/ui/tower_center.png" alt="Tower" style="position:relative;z-index:2;width:392px;height:556px;object-fit:contain;display:block;filter:drop-shadow(0 16px 32px rgba(0,0,0,0.88));">
    </div>`;
    const shardObj = modsSdk.shards || {};
    const fmtShardNum = (val) => {
        const n = Math.floor(Number(val) || 0);
        if (typeof fmtVal === 'function') return fmtVal(n);
        if (typeof formatNum === 'function') return formatNum(n);
        return n.toLocaleString('en-US');
    };

    const rerollCount = shardObj.rerollCurrency ?? r.ModuleRerollCurrency_v2 ?? r.RerollShards ?? 0;
    const cannonShardCount = shardObj.cannon ?? r.ModuleCannonShards_v2 ?? r.CannonShards ?? 0;
    const armorShardCount = shardObj.armor ?? r.ModuleArmorShards_v2 ?? r.ArmorShards ?? 0;
    const genShardCount = shardObj.generator ?? r.ModuleGeneratorShards_v2 ?? r.GeneratorShards ?? 0;
    const coreShardCount = shardObj.core ?? r.ModuleCoreShards_v2 ?? r.CoreShards ?? 0;

    const shardBarItems = [
        { label: 'Reroll Shards', file: 'assets/currencies/reroll_shard_icon.png', val: rerollCount },
        { label: 'Cannon Shards', file: 'assets/currencies/cannon_shard_icon.png', val: cannonShardCount },
        { label: 'Armor Shards', file: 'assets/currencies/armor_shard_icon.png', val: armorShardCount },
        { label: 'Generator Shards', file: 'assets/currencies/generator_shard_icon.png', val: genShardCount },
        { label: 'Core Shards', file: 'assets/currencies/core_shard_icon.png', val: coreShardCount }
    ];

    const leftShardsColumnHtml = `<div style="background:rgba(11,18,34,0.88);border:1.5px solid rgba(56,189,248,0.28);border-radius:14px;padding:16px 18px;display:flex;flex-direction:column;gap:12px;box-shadow:0 10px 28px rgba(0,0,0,0.45);">
        <div style="color:#94a3b8;font-size:0.72rem;font-weight:800;letter-spacing:1.1px;text-transform:uppercase;padding-bottom:6px;border-bottom:1px solid rgba(148,163,184,0.14);">Shards</div>
        ${shardBarItems.map((it, i) => `
            ${i === 1 ? `<div style="height:1.5px;width:100%;background:rgba(148,163,184,0.2);margin:2px 0;"></div>` : ''}
            <div style="background:#0f172a;border:1.5px solid rgba(148,163,184,0.22);border-radius:11px;padding:10px 14px;display:flex;align-items:center;justify-content:space-between;gap:12px;" title="${it.label}">
                <div style="display:flex;align-items:center;gap:11px;min-width:0;">
                    <img src="${it.file}" alt="${it.label}" style="width:32px;height:32px;object-fit:contain;display:block;flex-shrink:0;filter:drop-shadow(0 2px 6px rgba(0,0,0,0.65));">
                    <span style="color:#cbd5e1;font-size:0.82rem;font-weight:800;white-space:nowrap;">${it.label.replace(' Shards', '')}</span>
                </div>
                <span style="font-family:Consolas,monospace;font-size:1.2rem;font-weight:900;color:#38bdf8;line-height:1;">${fmtShardNum(it.val)}</span>
            </div>
        `).join('')}
    </div>`;

    const categoryCardsHtml = `<div style="position:relative;flex:1;min-width:0;min-height:600px;background:radial-gradient(circle at 50% 50%,rgba(56,189,248,0.08),rgba(15,23,42,0.92) 70%);border:1.5px solid rgba(56,189,248,0.28);border-radius:16px;padding:clamp(22px,3vw,34px);display:flex;align-items:center;justify-content:center;overflow:hidden;">
        ${centerTowerHtml}
        <div style="position:relative;z-index:3;display:grid;grid-template-columns:repeat(2,auto);grid-template-rows:repeat(2,auto);column-gap:185px;row-gap:80px;align-items:center;">
            <div style="justify-self:end;align-self:center;">${renderCornerPair('Cannon', false)}</div>
            <div style="justify-self:start;align-self:center;">${renderCornerPair('Generator', true)}</div>
            <div style="justify-self:end;align-self:center;">${renderCornerPair('Armor', false)}</div>
            <div style="justify-self:start;align-self:center;">${renderCornerPair('Core', true)}</div>
        </div>
    </div>`;
    const presetButtonsHtml = Array.from({ length: maxUnlockedModPreset + 1 }, (_, idx) => {
        const mp = modPresets.at(idx);
        const selected = idx === pIdx;
        const isEquipped = idx === curModPreset;
        const cleanName = String(mp?.PresetName || `Preset ${idx + 1}`);
        return `<button type="button" onclick="window.setModulePreset(${idx})" style="background:${selected ? 'rgba(56,189,248,0.22)' : '#0f172a'};border:1.5px solid ${selected ? '#38bdf8' : 'rgba(148,163,184,0.28)'};color:${selected ? '#ffffff' : '#94a3b8'};border-radius:9px;padding:7px 14px;font-size:0.8rem;font-weight:900;cursor:pointer;display:inline-flex;align-items:center;gap:6px;transition:all 0.14s ease;">
            <span>${cleanName}</span>
            ${isEquipped ? `<span style="background:rgba(56,189,248,0.22);border:1px solid #38bdf8;color:#38bdf8;font-size:0.62rem;padding:1px 6px;border-radius:999px;">ACTIVE</span>` : ''}
        </button>`;
    }).join('');

    const isRandomized = Array.isArray(window.__MOD_RANDOM_STATE);
    const assistsUnlockedAdmin = Boolean(window.__MOD_FORCE_UNLOCK_ASSISTS);
    const presetsUnlockedAdmin = Boolean(window.__MOD_FORCE_UNLOCK_PRESETS);
    const activeModalHtml = window.__MOD_INSPECT_KEY ? renderModuleDetailModal(__INSPECT_REGISTRY[window.__MOD_INSPECT_KEY]) : '';

    const adminControlsHtml = isAdminActive ? `<div style="display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;margin-left:auto;">
        <button type="button" onclick="window.randomizeModulesAdmin()" style="background:rgba(244,63,94,0.22);border:1.5px solid #f43f5e;color:#ffffff;border-radius:8px;padding:5px 11px;font-size:0.74rem;font-weight:900;cursor:pointer;">Randomize Modules</button>
        <button type="button" onclick="window.toggleUnlockAssistsAdmin()" style="background:${assistsUnlockedAdmin ? 'rgba(56,189,248,0.25)' : '#0f172a'};border:1.5px solid ${assistsUnlockedAdmin ? '#38bdf8' : 'rgba(56,189,248,0.45)'};color:${assistsUnlockedAdmin ? '#ffffff' : '#38bdf8'};border-radius:8px;padding:5px 11px;font-size:0.74rem;font-weight:900;cursor:pointer;">${assistsUnlockedAdmin ? 'Assists: Unlocked' : 'Unlock Assists'}</button>
        <button type="button" onclick="window.toggleUnlockPresetsAdmin()" style="background:${presetsUnlockedAdmin ? 'rgba(56,189,248,0.25)' : '#0f172a'};border:1.5px solid ${presetsUnlockedAdmin ? '#38bdf8' : 'rgba(56,189,248,0.45)'};color:${presetsUnlockedAdmin ? '#ffffff' : '#38bdf8'};border-radius:8px;padding:5px 11px;font-size:0.74rem;font-weight:900;cursor:pointer;">${presetsUnlockedAdmin ? 'Presets: Unlocked' : 'Unlock Presets'}</button>
        ${isRandomized ? `<button type="button" onclick="window.clearRandomModules()" style="background:#0f172a;border:1.5px solid rgba(148,163,184,0.4);color:#cbd5e1;border-radius:8px;padding:5px 9px;font-size:0.74rem;font-weight:900;cursor:pointer;">Reset</button>` : ''}
    </div>` : '';

    return `<div style="width:100%;box-sizing:border-box;background:linear-gradient(180deg,rgba(15,23,42,0.92),rgba(11,18,34,0.94));border:1px solid rgba(56,189,248,0.35);border-top:3px solid #38bdf8;border-radius:18px;padding:clamp(18px,2.4vw,26px);box-shadow:0 22px 55px rgba(0,0,0,0.65);display:flex;flex-wrap:wrap;gap:20px;align-items:stretch;">
        ${activeModalHtml}
        <div style="width:270px;flex-shrink:0;display:flex;flex-direction:column;gap:16px;text-align:left;">
            <div style="display:flex;align-items:center;gap:12px;padding-bottom:12px;border-bottom:1px solid rgba(148,163,184,0.14);">
                ${svgs?.SVG_TOWER || ''}
                <div>
                    <div style="color:#38bdf8;font-size:0.7rem;font-weight:800;letter-spacing:1.3px;text-transform:uppercase;">Tower Dashboard &bull;</div>
                    <h2 style="color:#ffffff;font-size:1.5rem;font-weight:900;margin:0;">Modules</h2>
                </div>
            </div>
            ${leftShardsColumnHtml}
        </div>
        <div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:14px;">
            <div style="background:rgba(11,18,34,0.88);border:1.5px solid rgba(56,189,248,0.28);border-radius:14px;padding:10px 14px;display:flex;flex-wrap:wrap;align-items:center;gap:8px;box-shadow:0 8px 22px rgba(0,0,0,0.35);">
                ${presetButtonsHtml}
                ${adminControlsHtml}
            </div>
            ${categoryCardsHtml}
        </div>
    </div>`;
};
