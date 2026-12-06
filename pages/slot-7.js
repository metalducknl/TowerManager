window.TOWER_PAGES = window.TOWER_PAGES || {};

if (!window.__BOTS_ADMIN_HOOKED) {
    window.__BOTS_ADMIN_HOOKED = true;
    let lastAdm = Boolean(window.__ADMIN_MODE_ENABLED);
    setInterval(() => {
        if (typeof ACTIVE_SLOT === 'undefined' || Number(ACTIVE_SLOT) !== 7) return;
        const cur = Boolean(window.__ADMIN_MODE_ENABLED);
        if (cur !== lastAdm) {
            lastAdm = cur;
            if (typeof renderActivePage === 'function') renderActivePage(7);
        }
    }, 250);
}

window.TOWER_PAGES.slot7 = function renderBotsAndGuardiansPage({ raw, fullData, svgs, devMode }) {
    const r = fullData?.fullRawPlayerData || raw || {};
    const sdk = fullData?.sdk || {};
    const botsSdk = sdk.bots || {};
    const guardiansSdk = sdk.guardians || {};
    const labsList = Array.isArray(sdk.labs?.researches) ? sdk.labs.researches : [];
    const relicsList = Array.isArray(sdk.relics?.relics) ? sdk.relics.relics : [];

    if (!window.__S7_TAB) window.__S7_TAB = 'bots';
    if (window.__BOT_PRESET_IDX === undefined) window.__BOT_PRESET_IDX = Number(botsSdk.currentPreset) || 0;
    if (window.__GUARDIAN_INSPECT_KEY === undefined) window.__GUARDIAN_INSPECT_KEY = null;
    if (window.__GUARDIAN_SKINS_OPEN === undefined) window.__GUARDIAN_SKINS_OPEN = false;

    window.setSlot7SubTab = (tab) => {
        window.__S7_TAB = tab || 'bots';
        window.__GUARDIAN_INSPECT_KEY = null;
        window.__GUARDIAN_SKINS_OPEN = false;
        if (typeof renderActivePage === 'function' && Number(ACTIVE_SLOT) === 7) renderActivePage(7);
    };
    window.setBotPresetIdx = (idx) => {
        window.__BOT_PRESET_IDX = Number(idx) || 0;
        if (typeof renderActivePage === 'function' && Number(ACTIVE_SLOT) === 7) renderActivePage(7);
    };
    window.inspectGuardianChip = (key) => {
        window.__GUARDIAN_INSPECT_KEY = key || null;
        if (typeof renderActivePage === 'function' && Number(ACTIVE_SLOT) === 7) renderActivePage(7);
    };
    window.toggleGuardianSkinsTab = (open) => {
        window.__GUARDIAN_SKINS_OPEN = Boolean(open);
        if (typeof renderActivePage === 'function' && Number(ACTIVE_SLOT) === 7) renderActivePage(7);
    };
    const getLabLevel = (slug) => {
        const found = labsList.find((l) => l && l.slug === slug);
        return Number(found?.level) || 0;
    };

    let relicBotRange = 0;
    relicsList.forEach((rel) => {
        if (!rel || !rel.unlocked || !rel.description) return;
        const desc = String(rel.description);
        if (/bot\s+range/i.test(desc)) {
            const num = parseFloat(desc.replace(/.*?(\d+(?:\.\d+)?)\s*m.*/i, '$1'));
            if (!Number.isNaN(num)) relicBotRange += num;
        }
    });

    let vaultBotRange = 0;
    const powerNodes = Array.isArray(sdk.vault?.powerNodes) ? sdk.vault.powerNodes : [];
    powerNodes.forEach((pn) => {
        if (!pn || !pn.unlocked || !pn.name) return;
        const nm = String(pn.name);
        if (/bot\s+range/i.test(nm)) {
            const num = parseFloat(nm.replace(/.*?(\d+(?:\.\d+)?)\s*m.*/i, '$1'));
            if (!Number.isNaN(num)) vaultBotRange += num * Math.max(1, Number(pn.level) || 1);
        }
    });

    let moduleBotRange = 0;
    const equippedMods = Array.isArray(sdk.modules?.equipped) ? sdk.modules.equipped : [];
    equippedMods.forEach((mod) => {
        if (!mod || mod.mappedName !== 'Singularity Harness' || !mod.uniqueEffect) return;
        const cleanTxt = String(mod.uniqueEffect).replace(/<[^>]*>/g, '');
        if (/bot/i.test(cleanTxt)) {
            const num = parseFloat(cleanTxt.replace(/.*?(\d+(?:\.\d+)?)\s*m.*/i, '$1'));
            if (!Number.isNaN(num)) moduleBotRange += num;
        }
    });

    const bonusBotRangeMeters = relicBotRange + vaultBotRange + moduleBotRange;

    const fmtSec = (v) => {
        const n = Number(v) || 0;
        return Number.isInteger(n) ? `${n}s` : `${n.toFixed(1)}s`;
    };
    const fmtNumClean = (val) => {
        const n = Number(val) || 0;
        if (typeof fmtVal === 'function') return fmtVal(n);
        if (typeof formatNum === 'function') return formatNum(n);
        return Math.floor(n).toLocaleString('en-US');
    };
    const BOT_SPECS = [
        {
            index: 0,
            key: 'flame_bot',
            name: 'Flame Bot',
            file: 'flame_bot.png',
            accent: '#38bdf8',
            desc: 'Fires explosive fire waves that burn enemies and reduce their damage.',
            buildStats: (lv) => {
                const cdLab = getLabLevel('flame_bot_cooldown');
                const burnLab = getLabLevel('flame_bot_burn_stack');
                const dmgLv = Number(lv.at(0)) || 0;
                const cdLv = Number(lv.at(1)) || 0;
                const radLv = Number(lv.at(2)) || 0;
                const redLv = Number(lv.at(3)) || 0;
                const cdVal = Math.max(5, 75 - cdLv * 2 - cdLab * 1);
                const radVal = 25 + radLv * 2 + bonusBotRangeMeters;
                return [
                    { label: 'Damage', level: dmgLv, max: 30, value: `x${(10 + dmgLv * 5).toFixed(0)}` },
                    { label: 'Cooldown', level: cdLv, max: 25, value: fmtSec(cdVal), labNote: cdLab > 0 ? `Lab Lv.${cdLab}` : '' },
                    { label: 'Range', level: radLv, max: 15, value: `${radVal.toFixed(1).replace(/\.0$/, '')}m` },
                    { label: 'Dmg Reduction', level: redLv, max: 20, value: `${5 + redLv * 2}%`, labNote: burnLab > 0 ? `Stack +${burnLab}` : '' }
                ];
            }
        },
        {
            index: 1,
            key: 'thunder_bot',
            name: 'Thunder Bot',
            file: 'thunder_bot.png',
            accent: '#38bdf8',
            desc: 'Emits electric shockwaves that stun and slow enemies inside its field.',
            buildStats: (lv) => {
                const cdLab = getLabLevel('thunder_bot_cooldown');
                const lingerLab = getLabLevel('thunder_bot_linger_time');
                const durLv = Number(lv.at(0)) || 0;
                const cdLv = Number(lv.at(1)) || 0;
                const rngLv = Number(lv.at(2)) || 0;
                const stunLv = Number(lv.at(3)) || 0;
                const lingerVal = 5 + durLv * 0.5 + lingerLab * 0.5;
                const cdVal = Math.max(5, 90 - cdLv * 2 - cdLab * 1);
                const radVal = 25 + rngLv * 2 + bonusBotRangeMeters;
                return [
                    { label: 'Linger Time', level: durLv, max: 20, value: fmtSec(lingerVal), labNote: lingerLab > 0 ? `Lab Lv.${lingerLab}` : '' },
                    { label: 'Cooldown', level: cdLv, max: 25, value: fmtSec(cdVal), labNote: cdLab > 0 ? `Lab Lv.${cdLab}` : '' },
                    { label: 'Range', level: rngLv, max: 15, value: `${radVal.toFixed(1).replace(/\.0$/, '')}m` },
                    { label: 'Stun / Slow', level: stunLv, max: 20, value: `${20 + stunLv * 2}%` }
                ];
            }
        },
        {
            index: 2,
            key: 'golden_bot',
            name: 'Golden Bot',
            file: 'golden_bot.png',
            accent: '#38bdf8',
            desc: 'Creates a golden aura that multiplies coins dropped by enemies inside.',
            buildStats: (lv) => {
                const cdLab = getLabLevel('golden_bot_cooldown');
                const durLab = getLabLevel('golden_bot_duration');
                const durLv = Number(lv.at(0)) || 0;
                const cdLv = Number(lv.at(1)) || 0;
                const bonLv = Number(lv.at(2)) || 0;
                const rngLv = Number(lv.at(3)) || 0;
                const durVal = 20 + durLv * 0.5 + durLab * 0.5;
                const cdVal = Math.max(5, 120 - cdLv * 3 - cdLab * 1);
                const bonVal = 2.0 + bonLv * 0.2;
                const rngVal = 20 + rngLv * 2 + bonusBotRangeMeters;
                return [
                    { label: 'Duration', level: durLv, max: 20, value: fmtSec(durVal), labNote: durLab > 0 ? `Lab Lv.${durLab}` : '' },
                    { label: 'Cooldown', level: cdLv, max: 25, value: fmtSec(cdVal), labNote: cdLab > 0 ? `Lab Lv.${cdLab}` : '' },
                    { label: 'Bonus', level: bonLv, max: 30, value: `x${bonVal.toFixed(2)}` },
                    { label: 'Range', level: rngLv, max: 15, value: `${rngVal.toFixed(1).replace(/\.0$/, '')}m` }
                ];
            }
        },
        {
            index: 3,
            key: 'amplify_bot',
            name: 'Amplify Bot',
            file: 'amplify_bot.png',
            accent: '#38bdf8',
            desc: 'Projects an amplification field that multiplies damage taken by enemies.',
            buildStats: (lv) => {
                const cdLab = getLabLevel('amplify_bot_cooldown');
                const durLab = getLabLevel('amplify_bot_duration');
                const durLv = Number(lv.at(0)) || 0;
                const cdLv = Number(lv.at(1)) || 0;
                const bonLv = Number(lv.at(2)) || 0;
                const rngLv = Number(lv.at(3)) || 0;
                const durVal = 20 + durLv * 0.5 + durLab * 0.5;
                const cdVal = Math.max(5, 120 - cdLv * 3 - cdLab * 1);
                const bonVal = 3.5 + bonLv * 0.25;
                const rngVal = 25 + rngLv * 2 + bonusBotRangeMeters;
                return [
                    { label: 'Duration', level: durLv, max: 20, value: fmtSec(durVal), labNote: durLab > 0 ? `Lab Lv.${durLab}` : '' },
                    { label: 'Cooldown', level: cdLv, max: 25, value: fmtSec(cdVal), labNote: cdLab > 0 ? `Lab Lv.${cdLab}` : '' },
                    { label: 'Bonus', level: bonLv, max: 30, value: `x${bonVal.toFixed(2)}` },
                    { label: 'Range', level: rngLv, max: 15, value: `${rngVal.toFixed(1).replace(/\.0$/, '')}m` }
                ];
            }
        },
        {
            index: 4,
            key: 'bot_bot',
            name: 'Bot Bot',
            file: 'bot_bot.png',
            accent: '#38bdf8',
            desc: 'Autonomous support bot that boosts active bot efficiency and utility.',
            buildStats: (lv) => {
                const cdLab = getLabLevel('bot_bot_cooldown');
                const durLab = getLabLevel('bot_bot_duration');
                const durLv = Number(lv.at(0)) || 0;
                const cdLv = Number(lv.at(1)) || 0;
                const bonLv = Number(lv.at(2)) || 0;
                const rngLv = Number(lv.at(3)) || 0;
                const durVal = 20 + durLv * 0.5 + durLab * 0.5;
                const cdVal = Math.max(5, 120 - cdLv * 3 - cdLab * 1);
                const bonVal = 1.5 + bonLv * 0.15;
                const rngVal = 20 + rngLv * 2 + bonusBotRangeMeters;
                return [
                    { label: 'Duration', level: durLv, max: 20, value: fmtSec(durVal), labNote: durLab > 0 ? `Lab Lv.${durLab}` : '' },
                    { label: 'Cooldown', level: cdLv, max: 25, value: fmtSec(cdVal), labNote: cdLab > 0 ? `Lab Lv.${cdLab}` : '' },
                    { label: 'Bonus', level: bonLv, max: 30, value: `x${bonVal.toFixed(2)}` },
                    { label: 'Range', level: rngLv, max: 15, value: `${rngVal.toFixed(1).replace(/\.0$/, '')}m` }
                ];
            }
        }
    ];
    const botPresets = Array.isArray(botsSdk.presets) ? botsSdk.presets : [];
    const curBotPreset = Number(botsSdk.currentPreset) || 0;
    const activeBotPresetIdx = Math.max(0, Math.min(Math.max(0, botPresets.length - 1), Number(window.__BOT_PRESET_IDX) || 0));
    const selectedPresetData = botPresets.at(activeBotPresetIdx) || null;
    const activeBotsArray = Array.isArray(selectedPresetData?.bots)
        ? selectedPresetData.bots
        : (Array.isArray(botsSdk.bots) ? botsSdk.bots : []);

    const unlockedBotsCount = activeBotsArray.filter((b) => b && b.unlocked).length;
    const medalsCurrent = Number(r.Medals ?? r.medals ?? 0);
    const botCoinsTotal = Number(botsSdk.totalCoins ?? r.TotalCoinsByBot ?? 0);

    const renderBotCard = (spec) => {
        const sdkEntry = activeBotsArray.find((b) => Number(b?.index) === spec.index) || {};
        const isUnlocked = Boolean(sdkEntry.unlocked);
        const isActive = Boolean(sdkEntry.active);
        const lvArr = Array.isArray(sdkEntry.statLevels) ? sdkEntry.statLevels : [];
        const stats = spec.buildStats(isUnlocked ? lvArr : []);

        const togglePillHtml = !isUnlocked
            ? `<div style="background:#050811;border:1.5px solid rgba(100,116,139,0.5);border-radius:999px;padding:4px 14px;display:inline-flex;align-items:center;gap:6px;flex-shrink:0;" title="Bot is Locked">
                <span style="color:#94a3b8;font-size:0.74rem;font-weight:900;letter-spacing:1px;">LOCKED</span>
            </div>`
            : (isActive
                ? `<div style="background:rgba(52,211,153,0.16);border:1.5px solid #34d399;border-radius:999px;padding:4px 12px;display:inline-flex;align-items:center;gap:6px;flex-shrink:0;" title="Bot is Active">
                    <span style="color:#34d399;font-size:0.74rem;font-weight:900;letter-spacing:0.5px;">ON</span>
                    <span style="width:10px;height:10px;border-radius:50%;background:#34d399;box-shadow:0 0 8px #34d399;"></span>
                </div>`
                : `<div style="background:rgba(244,63,94,0.14);border:1.5px solid rgba(244,63,94,0.55);border-radius:999px;padding:4px 12px;display:inline-flex;align-items:center;gap:6px;flex-shrink:0;" title="Bot is Off">
                    <span style="width:10px;height:10px;border-radius:50%;background:#f43f5e;box-shadow:0 0 6px #f43f5e;"></span>
                    <span style="color:#fca5a5;font-size:0.74rem;font-weight:900;letter-spacing:0.5px;">OFF</span>
                </div>`);

        const fourBoxesHtml = stats.map((st, idx) => `
            <div style="background:#0b1222;border:1.5px solid ${isUnlocked ? (idx === 0 ? 'rgba(56,189,248,0.55)' : 'rgba(56,189,248,0.28)') : 'rgba(148,163,184,0.2)'};border-radius:10px;padding:12px 10px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;text-align:center;gap:6px;min-width:0;">
                <div style="color:#94a3b8;font-size:0.72rem;font-weight:800;text-transform:uppercase;letter-spacing:0.4px;">${st.label}</div>
                <div style="font-family:Consolas,monospace;font-size:1.25rem;font-weight:900;color:${isUnlocked ? '#38bdf8' : '#cbd5e1'};line-height:1.1;">${st.value}</div>
                <div style="font-family:Consolas,monospace;font-size:0.7rem;font-weight:800;color:${isUnlocked ? '#cbd5e1' : '#64748b'};background:#131d33;border-radius:5px;padding:2px 8px;">${isUnlocked ? `Lv.${st.level}/${st.max}` : `Base (Lv.0/${st.max})`}</div>
            </div>
        `).join('');

        return `<div style="width:100%;box-sizing:border-box;background:linear-gradient(180deg,#0f172a 0%,#090f1d 100%);border:1.5px solid ${isUnlocked ? 'rgba(56,189,248,0.4)' : 'rgba(56,189,248,0.22)'};border-top:3px solid ${isUnlocked ? '#38bdf8' : '#475569'};border-radius:15px;padding:16px 20px;display:flex;flex-direction:column;gap:14px;box-shadow:0 12px 30px rgba(0,0,0,0.45);">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:14px;">
                <div style="width:58px;height:58px;border-radius:12px;background:#0b1222;border:1.5px solid rgba(56,189,248,0.32);display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                    <img src="assets/bots/${spec.file}" alt="${spec.name}" style="width:44px;height:44px;object-fit:contain;display:block;filter:${isUnlocked ? 'drop-shadow(0 2px 8px rgba(0,0,0,0.85))' : 'grayscale(0.65) opacity(0.75)'};">
                </div>
                <div style="flex:1;min-width:0;text-align:center;">
                    <h3 style="margin:0;color:#7dd3fc;font-size:1.22rem;font-weight:900;letter-spacing:0.4px;">${spec.name}</h3>
                    <div style="color:#94a3b8;font-size:0.74rem;font-weight:600;margin-top:2px;">${spec.desc}</div>
                </div>
                ${togglePillHtml}
            </div>
            <div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;">
                ${fourBoxesHtml}
            </div>
        </div>`;
    };
    const harmonyNodes = Array.isArray(sdk.vault?.harmonyNodes) ? sdk.vault.harmonyNodes : [];
    const hasBotPresetsUnlocked = harmonyNodes.some((hn) => hn && hn.id === 'botpreset' && hn.unlocked);
    const visibleBotPresets = hasBotPresetsUnlocked ? botPresets : botPresets.slice(0, 1);

    const botPresetButtonsHtml = visibleBotPresets.map((pr, idx) => {
        const selected = idx === activeBotPresetIdx;
        const isCurrent = idx === curBotPreset;
        const label = String(pr?.name || `Preset ${idx + 1}`);
        return `<button type="button" onclick="window.setBotPresetIdx(${idx})" style="background:${selected ? 'rgba(56,189,248,0.22)' : '#0f172a'};border:1.5px solid ${selected ? '#38bdf8' : 'rgba(148,163,184,0.25)'};color:${selected ? '#ffffff' : '#94a3b8'};border-radius:9px;padding:6px 13px;font-size:0.78rem;font-weight:900;cursor:pointer;display:inline-flex;align-items:center;gap:6px;">
            <span>${label}</span>
            ${isCurrent ? `<span style="background:rgba(56,189,248,0.22);border:1px solid #38bdf8;color:#38bdf8;font-size:0.6rem;padding:1px 6px;border-radius:999px;">ACTIVE</span>` : ''}
        </button>`;
    }).join('');

    const botsBodyHtml = `<div style="display:flex;flex-direction:column;gap:14px;">
        <div style="background:rgba(11,18,34,0.88);border:1.5px solid rgba(56,189,248,0.25);border-radius:12px;padding:10px 14px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;">
            <div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;">${botPresetButtonsHtml}</div>
            <div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;font-family:Consolas,monospace;font-size:0.78rem;font-weight:900;">
                <span style="color:#94a3b8;">Unlocked: <strong style="color:#38bdf8;">${unlockedBotsCount}/${BOT_SPECS.length}</strong></span>
                <span style="color:#94a3b8;">Extra Range: <strong style="color:#38bdf8;">+${bonusBotRangeMeters}m</strong></span>
                <span style="color:#94a3b8;">Bot Coins: <strong style="color:#38bdf8;">${fmtNumClean(botCoinsTotal)}</strong></span>
            </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:14px;">
            ${BOT_SPECS.map(renderBotCard).join('')}
        </div>
    </div>`;

    const GUARDIAN_CHIP_SPECS = {
        attack: {
            file: 'attack.png',
            label: 'Attack',
            desc: 'Tower Guardian attacks simple, advanced, and elite enemies with the most missing health, dealing a percentage of their lost health as damage (50% damage to bosses)',
            buildStats: (lv) => {
                const l0 = Number(lv.at(0)) || 0;
                const l1 = Number(lv.at(1)) || 0;
                const l2 = Number(lv.at(2)) || 0;
                return [
                    { label: 'Percentage', value: `${(1 + l0 * 0.5).toFixed(1).replace(/\.0$/, '')}%`, level: l0, max: 30 },
                    { label: 'Cooldown', value: `${Math.max(60, 120 - l1)}s`, level: l1, max: 60 },
                    { label: 'Targets', value: `${1 + l2}`, level: l2, max: 4 }
                ];
            }
        },
        ally: {
            file: 'ally.png',
            label: 'Ally',
            desc: 'Converts an enemy into an Ally Recovery Package that can heal the tower beyond the basic Maximum Recovery limit. This does not trigger Workshop Recovery Package effects',
            buildStats: (lv) => {
                const l0 = Number(lv.at(0)) || 0;
                const l1 = Number(lv.at(1)) || 0;
                const l2 = Number(lv.at(2)) || 0;
                return [
                    { label: 'Recovery Amount', value: `${1 + l0}%`, level: l0, max: 30 },
                    { label: 'Max Recovery', value: `x${(1.10 + l1 * 0.05).toFixed(2)}`, level: l1, max: 30 },
                    { label: 'Cooldown', value: `${Math.max(60, 120 - l2)}s`, level: l2, max: 60 }
                ];
            }
        },
        bounty: {
            file: 'bounty.png',
            label: 'Bounty',
            desc: 'Tower Guardian places a Bounty on a nearby non-Common Enemy. Grants Bonus Coins on Kill.',
            buildStats: (lv) => {
                const l0 = Number(lv.at(0)) || 0;
                const l1 = Number(lv.at(1)) || 0;
                const l2 = Number(lv.at(2)) || 0;
                return [
                    { label: 'Multiplier', value: `x${(1.01 + l0 * 0.01).toFixed(2)}`, level: l0, max: 50 },
                    { label: 'Cooldown', value: `${Math.max(60, 120 - l1)}s`, level: l1, max: 60 },
                    { label: 'Targets', value: `${1 + l2}`, level: l2, max: 4 }
                ];
            }
        },
        fetch: {
            file: 'fetch.png',
            label: 'Fetch',
            desc: 'Tower Guardian retrieves hidden loot (Coins, Gems, Medals, Shards, Modules).',
            buildStats: (lv) => {
                const l0 = Number(lv.at(0)) || 0;
                const l1 = Number(lv.at(1)) || 0;
                const l2 = Number(lv.at(2)) || 0;
                return [
                    { label: 'Cooldown', value: `${Math.max(60, 120 - l0)}s`, level: l0, max: 60 },
                    { label: 'Find Chance', value: `${10 + l1}%`, level: l1, max: 40 },
                    { label: 'Double Find Chance', value: `${2 + l2}%`, level: l2, max: 35 }
                ];
            }
        },
        summon: {
            file: 'summon.png',
            label: 'Summon',
            desc: 'Spawn 2 enemies/s. During Summons Duration: Grants Bonus Cash on Kill.',
            buildStats: (lv) => {
                const l0 = Number(lv.at(0)) || 0;
                const l1 = Number(lv.at(1)) || 0;
                const l2 = Number(lv.at(2)) || 0;
                return [
                    { label: 'Cooldown', value: `${Math.max(70, 140 - l0)}s`, level: l0, max: 70 },
                    { label: 'Duration', value: `${5 + l1}s`, level: l1, max: 25 },
                    { label: 'Cash Bonus', value: `x${(1.00 + l2 * 0.05).toFixed(2)}`, level: l2, max: 30 }
                ];
            }
        },
        scout: {
            file: 'scout.png',
            label: 'Scout',
            desc: 'Scouts on-screen enemies. Scouted Enemies count as further from Tower for Damage calculations.',
            buildStats: (lv) => {
                const l0 = Number(lv.at(0)) || 0;
                const l1 = Number(lv.at(1)) || 0;
                const l2 = Number(lv.at(2)) || 0;
                return [
                    { label: 'Cooldown', value: `${Math.max(50, 105 - l0)}s`, level: l0, max: 55 },
                    { label: 'Range Bonus', value: `x${(2.0 + l1 * 0.2).toFixed(1)}`, level: l1, max: 30 },
                    { label: 'Duration', value: `${5 + l2}s`, level: l2, max: 25 }
                ];
            }
        }
    };
    const GUARDIAN_ICON_OFFSETS = {
        ally:   { size: 0.46, top: 0, left: 0 },
        attack: { size: 0.46, top: 0, left: 0 },
        bounty: { size: 0.46, top: 0, left: 0 },
        fetch:  { size: 0.46, top: 0, left: 0 },
        scout:  { size: 0.46, top: 0, left: 0 },
        summon: { size: 0.46, top: 0, left: 0 }
    };

    const gChips = (Array.isArray(guardiansSdk.chips) ? guardiansSdk.chips : []).filter((c) => {
        if (!c || !c.chipType) return false;
        const k = String(c.targetKey || c.label || '').toLowerCase();
        return Boolean(GUARDIAN_CHIP_SPECS[k]);
    });
    const gEquipped = Array.isArray(guardiansSdk.equippedChips) ? guardiansSdk.equippedChips : [];
    const gSlotsOpen = Math.max(1, (Number(guardiansSdk.slotsUnlocked) || 0) + 1);

    const renderChipOutlineTile = (chipKey, labelText, isUnlocked = true, sizePx = 142) => {
        const spec = GUARDIAN_CHIP_SPECS[chipKey];
        if (!spec) return '';
        const cfg = GUARDIAN_ICON_OFFSETS[chipKey] || { size: 0.46, top: 0, left: 0 };
        const iconSize = Math.round(sizePx * cfg.size);
        const offTop = Math.round(sizePx * cfg.top);
        const offLeft = Math.round(sizePx * cfg.left);
        const titleSize = sizePx >= 130 ? '0.98rem' : '0.86rem';
        const dotOffset = Math.round(sizePx * 0.13);
        const dotColor = isUnlocked ? '#ffffff' : '#64748b';

        return `<button type="button" onclick="window.inspectGuardianChip('${chipKey}')" style="background:#17214d;border:3.5px solid ${isUnlocked ? '#ffffff' : 'rgba(148,163,184,0.45)'};border-radius:26px;width:${sizePx}px;height:${sizePx}px;position:relative;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:${Math.round(sizePx * 0.12)}px 10px ${Math.round(sizePx * 0.14)}px;box-sizing:border-box;transition:transform 0.14s ease;flex-shrink:0;box-shadow:0 8px 22px rgba(0,0,0,0.55);" onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform='scale(1)'" title="Klik voor details: ${labelText}">
            <span style="position:absolute;top:${dotOffset}px;left:${dotOffset}px;width:5px;height:5px;border-radius:50%;background:${dotColor};pointer-events:none;"></span>
            <span style="position:absolute;top:${dotOffset}px;right:${dotOffset}px;width:5px;height:5px;border-radius:50%;background:${dotColor};pointer-events:none;"></span>
            <span style="position:absolute;bottom:${dotOffset}px;left:${dotOffset}px;width:5px;height:5px;border-radius:50%;background:${dotColor};pointer-events:none;"></span>
            <span style="position:absolute;bottom:${dotOffset}px;right:${dotOffset}px;width:5px;height:5px;border-radius:50%;background:${dotColor};pointer-events:none;"></span>
            <div style="position:relative;z-index:1;color:${isUnlocked ? '#7dd3fc' : '#64748b'};font-size:${titleSize};font-weight:900;letter-spacing:0.3px;text-align:center;line-height:1.1;">${labelText}</div>
            <img src="assets/guardians/${spec.file}" alt="${labelText}" style="position:relative;z-index:1;width:${iconSize}px;height:${iconSize}px;margin-top:${offTop}px;margin-left:${offLeft}px;object-fit:contain;display:block;filter:${isUnlocked ? 'drop-shadow(0 2px 6px rgba(0,0,0,0.85))' : 'grayscale(1) opacity(0.45)'};">
        </button>`;
    };

    const slotCardsArr = Array.from({ length: 4 }, (_, sIdx) => {
        const eq = gEquipped.find((e) => Number(e?.equipSlot) === sIdx);
        const isSlotUnlocked = sIdx < 3 && (sIdx < gSlotsOpen || Boolean(eq));
        const keyLow = String(eq?.targetKey || eq?.label || '').toLowerCase();

        if (!isSlotUnlocked) {
            return `<div style="display:flex;flex-direction:column;align-items:center;gap:8px;">
                <div style="background:#0f172a;border:3.5px solid rgba(100,116,139,0.45);border-radius:26px;width:142px;height:142px;position:relative;display:flex;align-items:center;justify-content:center;box-sizing:border-box;box-shadow:0 8px 22px rgba(0,0,0,0.55);">
                    <span style="position:absolute;top:18px;left:18px;width:5px;height:5px;border-radius:50%;background:#64748b;pointer-events:none;"></span>
                    <span style="position:absolute;top:18px;right:18px;width:5px;height:5px;border-radius:50%;background:#64748b;pointer-events:none;"></span>
                    <span style="position:absolute;bottom:18px;left:18px;width:5px;height:5px;border-radius:50%;background:#64748b;pointer-events:none;"></span>
                    <span style="position:absolute;bottom:18px;right:18px;width:5px;height:5px;border-radius:50%;background:#64748b;pointer-events:none;"></span>
                    <img src="assets/ui/general_lock.png" alt="Locked" style="width:44px;height:44px;object-fit:contain;opacity:0.75;filter:drop-shadow(0 2px 6px rgba(0,0,0,0.85));">
                </div>
                <span style="font-family:Consolas,monospace;font-size:0.74rem;font-weight:900;color:#64748b;">SLOT ${sIdx + 1} &bull; LOCKED</span>
            </div>`;
        }

        if (!eq || !GUARDIAN_CHIP_SPECS[keyLow]) {
            return `<div style="display:flex;flex-direction:column;align-items:center;gap:8px;">
                <div style="background:#0f172a;border:3.5px dashed rgba(56,189,248,0.45);border-radius:26px;width:142px;height:142px;position:relative;display:flex;align-items:center;justify-content:center;box-sizing:border-box;">
                    <span style="position:absolute;top:18px;left:18px;width:5px;height:5px;border-radius:50%;background:#38bdf8;pointer-events:none;"></span>
                    <span style="position:absolute;top:18px;right:18px;width:5px;height:5px;border-radius:50%;background:#38bdf8;pointer-events:none;"></span>
                    <span style="position:absolute;bottom:18px;left:18px;width:5px;height:5px;border-radius:50%;background:#38bdf8;pointer-events:none;"></span>
                    <span style="position:absolute;bottom:18px;right:18px;width:5px;height:5px;border-radius:50%;background:#38bdf8;pointer-events:none;"></span>
                </div>
                <span style="font-family:Consolas,monospace;font-size:0.74rem;font-weight:900;color:#38bdf8;">SLOT ${sIdx + 1} &bull; EMPTY</span>
            </div>`;
        }

        return `<div style="display:flex;flex-direction:column;align-items:center;gap:8px;">
            ${renderChipOutlineTile(keyLow, eq.label || GUARDIAN_CHIP_SPECS[keyLow].label, true, 142)}
            <span style="font-family:Consolas,monospace;font-size:0.74rem;font-weight:900;color:#38bdf8;">SLOT ${sIdx + 1}</span>
        </div>`;
    });
    const renderGuardianChipModal = (chipKey) => {
        if (!chipKey || !GUARDIAN_CHIP_SPECS[chipKey]) return '';
        const spec = GUARDIAN_CHIP_SPECS[chipKey];
        const chipData = gChips.find((c) => String(c?.targetKey || c?.label || '').toLowerCase() === chipKey) || {};
        const isUnlocked = Boolean(chipData.unlocked);
        const lvArr = Array.isArray(chipData.statLevels) ? chipData.statLevels : [];
        const stats = spec.buildStats(isUnlocked ? lvArr : []);

        const statCardsHtml = stats.map((st) => `
            <div style="background:#0b1222;border:1.5px solid rgba(56,189,248,0.42);border-radius:10px;overflow:hidden;display:flex;flex-direction:column;justify-content:space-between;text-align:center;">
                <div style="padding:12px 8px 10px;display:flex;flex-direction:column;align-items:center;gap:6px;">
                    <div style="color:#e2e8f0;font-size:0.78rem;font-weight:800;line-height:1.2;">${st.label}</div>
                    <div style="font-family:Consolas,monospace;font-size:1.3rem;font-weight:900;color:#ffffff;">${st.value}</div>
                </div>
                <div style="background:#070c17;border-top:1.5px solid rgba(56,189,248,0.32);padding:7px 8px;font-family:Consolas,monospace;font-size:0.9rem;font-weight:900;color:#38bdf8;">
                    ${st.level}/${st.max}
                </div>
            </div>
        `).join('');

        return `<div onclick="if(event.target===this) window.inspectGuardianChip(null)" style="position:fixed;inset:0;z-index:9999;background:rgba(4,7,15,0.82);backdrop-filter:blur(5px);display:flex;align-items:center;justify-content:center;padding:18px;">
            <div style="width:100%;max-width:500px;background:linear-gradient(180deg,#0f172a 0%,#090f1d 100%);border:2px solid #38bdf8;border-radius:16px;padding:20px 22px 22px;box-shadow:0 24px 60px rgba(0,0,0,0.85),0 0 28px rgba(56,189,248,0.22);display:flex;flex-direction:column;gap:18px;position:relative;">
                <button type="button" onclick="window.inspectGuardianChip(null)" style="position:absolute;top:14px;right:14px;width:32px;height:32px;border-radius:8px;background:#131d33;border:1.5px solid rgba(56,189,248,0.45);color:#38bdf8;font-size:1.1rem;font-weight:900;cursor:pointer;display:flex;align-items:center;justify-content:center;line-height:1;">&#10005;</button>
                <div style="text-align:center;color:#ffffff;font-size:1.35rem;font-weight:900;letter-spacing:0.4px;">${spec.label}</div>
                <div style="display:flex;align-items:center;gap:18px;padding:4px 6px;">
                    <div style="width:92px;height:92px;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                        <img src="assets/guardians/${spec.file}" alt="${spec.label}" style="width:82px;height:82px;object-fit:contain;filter:drop-shadow(0 4px 12px rgba(0,0,0,0.85));">
                    </div>
                    <div style="flex:1;color:#f1f5f9;font-size:0.86rem;font-weight:700;line-height:1.45;text-align:left;">
                        ${spec.desc}
                    </div>
                </div>
                <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;">
                    ${statCardsHtml}
                </div>
            </div>
        </div>`;
    };
    const lockedChipTileHtml = `<div style="background:#0f172a;border:3.5px solid rgba(100,116,139,0.45);border-radius:26px;width:142px;height:142px;position:relative;display:flex;align-items:center;justify-content:center;box-sizing:border-box;box-shadow:0 8px 22px rgba(0,0,0,0.55);flex-shrink:0;">
        <span style="position:absolute;top:18px;left:18px;width:5px;height:5px;border-radius:50%;background:#64748b;pointer-events:none;"></span>
        <span style="position:absolute;top:18px;right:18px;width:5px;height:5px;border-radius:50%;background:#64748b;pointer-events:none;"></span>
        <span style="position:absolute;bottom:18px;left:18px;width:5px;height:5px;border-radius:50%;background:#64748b;pointer-events:none;"></span>
        <span style="position:absolute;bottom:18px;right:18px;width:5px;height:5px;border-radius:50%;background:#64748b;pointer-events:none;"></span>
        <img src="assets/ui/general_lock.png" alt="Locked" style="width:44px;height:44px;object-fit:contain;opacity:0.75;filter:drop-shadow(0 2px 6px rgba(0,0,0,0.85));">
    </div>`;

    const orderedChipGridKeys = [
        'attack', 'ally', 'bounty', '__LOCKED__',
        'fetch', 'summon', 'scout', '__LOCKED__'
    ];

    const allChipTilesHtml = orderedChipGridKeys.map((chipKey) => {
        if (chipKey === '__LOCKED__') return lockedChipTileHtml;
        const spec = GUARDIAN_CHIP_SPECS[chipKey];
        if (!spec) return '';
        const chipData = gChips.find((c) => String(c?.targetKey || c?.label || '').toLowerCase() === chipKey) || {};
        const isUnlocked = Boolean(chipData.unlocked);
        return renderChipOutlineTile(chipKey, spec.label, isUnlocked, 142);
    }).join('');
    const GUARDIAN_SKIN_FILES = [
        'orb.png', 'dog.png', 'cat.png', 'fox.png', 'shark.png',
        'drake.png', 'gecko.png', 'Glenn.png', 'Zeplin.png', 'Iris.png',
        'Silk.png', 'MouseVariant.png', 'Planet.png', 'Arwing.png', 'Frank.png',
        'Earl.png', 'Mei.png', 'Shelly.png', 'Disco.png', 'Crab.png',
        'Seal.png', 'dragonfly.png', 'Jimothy.png'
    ];


    const gSkinsList = Array.isArray(guardiansSdk.skins) ? guardiansSdk.skins : [];
    const sIdxNum = Number(guardiansSdk.skinIndex) || 0;
    const skinFile = GUARDIAN_SKIN_FILES.at(sIdxNum) || 'orb.png';
    const skinAssetPath = `assets/skins/guardian/${skinFile}`;
    const isAdminActive = Boolean(devMode || window.__ADMIN_MODE_ENABLED);

    const devInfoHtml = isAdminActive
        ? `<div style="background:#0b1222;border:1px solid rgba(56,189,248,0.38);border-radius:8px;padding:4px 12px;color:#38bdf8;font-family:Consolas,monospace;font-size:0.74rem;font-weight:900;">Index #${sIdxNum} &bull; ${skinFile}</div>`
        : '';

    const skinsButtonHtml = `<button type="button" onclick="window.toggleGuardianSkinsTab(true)" style="position:absolute;bottom:10px;right:10px;width:33px;height:33px;background:transparent;border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0;transition:transform 0.14s ease;z-index:3;" onmouseover="this.style.transform='scale(1.1)'" onmouseout="this.style.transform='scale(1)'" title="Guardian Skins">
        <img src="assets/ui/skins_button.png" alt="Skins" style="width:100%;height:100%;object-fit:contain;display:block;filter:drop-shadow(0 2px 6px rgba(0,0,0,0.85));" onerror="this.outerHTML='<span style=&quot;color:#38bdf8;font-size:0.7rem;font-weight:900;&quot;>SKINS</span>'">
    </button>`;


    const centerDividerRectHtml = `<div style="width:275px;height:348px;background:linear-gradient(180deg,#0f172a 0%,#090f1d 100%);border:2.25px solid #ffffff;border-radius:16px;box-shadow:inset 0 0 22px rgba(0,0,0,0.65),0 10px 26px rgba(0,0,0,0.45);flex-shrink:0;position:relative;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:18px 16px;box-sizing:border-box;">
        ${skinsButtonHtml}
        <div style="color:#94a3b8;font-size:0.7rem;font-weight:800;letter-spacing:1px;text-transform:uppercase;">Active Guardian Skin</div>
        <div style="flex:1;width:100%;display:flex;align-items:center;justify-content:center;min-height:0;">
            <img src="${skinAssetPath}" alt="Guardian Skin" style="max-width:210px;max-height:230px;width:auto;height:auto;object-fit:contain;display:block;filter:drop-shadow(0 8px 20px rgba(0,0,0,0.85));" onerror="if(!this.dataset.f1){this.dataset.f1='1';this.src='assets/skins/guardian/orb.png';}else{this.style.display='none';}">
        </div>
        ${devInfoHtml}
    </div>`;
    const renderGuardianSkinsModal = () => {
        if (!window.__GUARDIAN_SKINS_OPEN) return '';
        const allSkinsMapped = GUARDIAN_SKIN_FILES.map((file, idx) => {
            const sdkSk = gSkinsList.find((s) => Number(s?.index) === idx);
            const isUnlocked = Boolean(sdkSk?.unlocked) || idx === sIdxNum;
            const isSelected = Boolean(sdkSk?.selected) || idx === sIdxNum;
            return { idx, file, isUnlocked, isSelected };
        });
        const visibleSkins = isAdminActive ? allSkinsMapped : allSkinsMapped.filter((s) => s.isUnlocked);

        const cardsHtml = visibleSkins.map((sk) => `
            <div style="background:${sk.isSelected ? 'rgba(56,189,248,0.14)' : '#0b1222'};border:2px solid ${sk.isSelected ? '#38bdf8' : (sk.isUnlocked ? 'rgba(56,189,248,0.28)' : 'rgba(100,116,139,0.28)')};border-radius:14px;padding:14px 10px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;gap:10px;position:relative;min-height:148px;">
                ${sk.isSelected ? `<span style="position:absolute;top:8px;right:8px;background:#38bdf8;color:#050811;font-family:Consolas,monospace;font-size:0.6rem;font-weight:900;padding:2px 7px;border-radius:999px;">ACTIVE</span>` : ''}
                ${!sk.isUnlocked ? `<img src="assets/ui/general_lock.png" alt="Locked" style="position:absolute;top:8px;left:8px;width:18px;height:18px;object-fit:contain;opacity:0.8;">` : ''}
                <div style="flex:1;display:flex;align-items:center;justify-content:center;width:100%;">
                    <img src="assets/skins/guardian/${sk.file}" alt="Skin #${sk.idx}" style="max-width:86px;max-height:86px;object-fit:contain;filter:${sk.isUnlocked ? 'drop-shadow(0 4px 10px rgba(0,0,0,0.85))' : 'grayscale(1) opacity(0.4)'};">
                </div>
                ${isAdminActive ? `<div style="font-family:Consolas,monospace;font-size:0.72rem;font-weight:900;color:${sk.isUnlocked ? '#38bdf8' : '#64748b'};">#${sk.idx} &bull; ${sk.file}</div>` : ''}
            </div>
        `).join('');

        return `<div onclick="if(event.target===this) window.toggleGuardianSkinsTab(false)" style="position:fixed;inset:0;z-index:9999;background:rgba(4,7,15,0.85);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:20px;">
            <div style="width:100%;max-width:820px;max-height:85vh;background:linear-gradient(180deg,#0f172a 0%,#090f1d 100%);border:2px solid #38bdf8;border-radius:18px;padding:20px 24px;box-shadow:0 24px 60px rgba(0,0,0,0.9),0 0 30px rgba(56,189,248,0.22);display:flex;flex-direction:column;gap:16px;position:relative;overflow:hidden;">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;border-bottom:1px solid rgba(148,163,184,0.16);padding-bottom:12px;flex-shrink:0;">
                    <div style="display:flex;align-items:center;gap:10px;">
                        <img src="assets/ui/skins_button.png" alt="" style="width:28px;height:28px;object-fit:contain;">
                        <h3 style="margin:0;color:#ffffff;font-size:1.25rem;font-weight:900;">Guardian Skins (${visibleSkins.length}/${GUARDIAN_SKIN_FILES.length})</h3>
                    </div>
                    <button type="button" onclick="window.toggleGuardianSkinsTab(false)" style="width:32px;height:32px;border-radius:8px;background:#131d33;border:1.5px solid rgba(56,189,248,0.45);color:#38bdf8;font-size:1.1rem;font-weight:900;cursor:pointer;display:flex;align-items:center;justify-content:center;line-height:1;">&#10005;</button>
                </div>
                <div style="flex:1;min-height:0;overflow-y:auto;padding-right:4px;display:grid;grid-template-columns:repeat(auto-fill,minmax(145px,1fr));gap:12px;">
                    ${cardsHtml}
                </div>
            </div>
        </div>`;
    };
    const guardiansBodyHtml = `<div style="display:flex;flex-direction:column;gap:18px;">
        <div style="background:rgba(11,18,34,0.88);border:1.5px solid rgba(56,189,248,0.25);border-radius:16px;padding:22px 24px;display:flex;flex-direction:column;align-items:center;gap:16px;">
            <div style="color:#94a3b8;font-size:0.74rem;font-weight:800;letter-spacing:1.1px;text-transform:uppercase;">Equipped Guardian Chips</div>
            <div style="display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:48px;">
                <div style="display:flex;flex-direction:column;gap:24px;">
                    ${slotCardsArr.at(0)}
                    ${slotCardsArr.at(2)}
                </div>
                ${centerDividerRectHtml}
                <div style="display:flex;flex-direction:column;gap:24px;">
                    ${slotCardsArr.at(1)}
                    ${slotCardsArr.at(3)}
                </div>
            </div>
        </div>
        <div style="background:rgba(11,18,34,0.88);border:1.5px solid rgba(56,189,248,0.25);border-radius:16px;padding:18px 24px;display:flex;flex-direction:column;align-items:center;gap:14px;width:fit-content;max-width:100%;align-self:center;box-sizing:border-box;">
            <div style="color:#94a3b8;font-size:0.74rem;font-weight:800;letter-spacing:1.1px;text-transform:uppercase;">All Guardian Chips</div>
            <div style="display:grid;grid-template-columns:repeat(4,auto);gap:18px;justify-content:center;align-items:center;">
                ${allChipTilesHtml}
            </div>
        </div>
    </div>`;

    const activeTab = window.__S7_TAB || 'bots';
    const unlockedChipsCount = gChips.filter((c) => c && c.unlocked).length;
    const activeGuardianModalHtml = window.__GUARDIAN_INSPECT_KEY
        ? renderGuardianChipModal(window.__GUARDIAN_INSPECT_KEY)
        : renderGuardianSkinsModal();

    return `<div style="width:100%;max-height:calc(100vh - 115px);box-sizing:border-box;background:linear-gradient(180deg,rgba(15,23,42,0.92),rgba(11,18,34,0.94));border:1px solid rgba(56,189,248,0.35);border-top:3px solid #38bdf8;border-radius:18px;padding:clamp(18px,2.4vw,26px);box-shadow:0 22px 55px rgba(0,0,0,0.65);display:flex;flex-direction:column;gap:14px;overflow:hidden;">
        ${activeGuardianModalHtml}
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;padding-bottom:12px;border-bottom:1px solid rgba(148,163,184,0.14);text-align:left;flex-shrink:0;">
            <div style="display:flex;align-items:center;gap:12px;">
                ${svgs?.SVG_TOWER || ''}
                <div>
                    <div style="color:#38bdf8;font-size:0.7rem;font-weight:800;letter-spacing:1.3px;text-transform:uppercase;">Tower Dashboard &bull;</div>
                    <h2 style="color:#ffffff;font-size:1.5rem;font-weight:900;margin:0;">Bots &amp; Guardians</h2>
                </div>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:8px;">
                <div style="background:#0f172a;border:1px solid rgba(56,189,248,0.35);border-radius:9px;padding:6px 12px;display:inline-flex;align-items:center;gap:8px;">
                    <img src="assets/currencies/medal_icon.png" alt="Medals" style="width:22px;height:22px;object-fit:contain;">
                    <div style="text-align:left;">
                        <div style="color:#94a3b8;font-size:0.58rem;font-weight:800;">MEDALS</div>
                        <div style="color:#38bdf8;font-size:0.9rem;font-weight:900;font-family:Consolas,monospace;">${fmtNumClean(medalsCurrent)}</div>
                    </div>
                </div>
                <div style="background:#0f172a;border:1px solid rgba(56,189,248,0.35);border-radius:9px;padding:6px 12px;display:inline-flex;align-items:center;gap:8px;">
                    <img src="assets/currencies/bit_icon.png" alt="Bits" style="width:22px;height:22px;object-fit:contain;">
                    <div style="text-align:left;">
                        <div style="color:#94a3b8;font-size:0.58rem;font-weight:800;">BITS</div>
                        <div style="color:#38bdf8;font-size:0.9rem;font-weight:900;font-family:Consolas,monospace;">${fmtNumClean(Number(r.Bits ?? r.bits ?? 0))}</div>
                    </div>
                </div>
                <div style="background:#0f172a;border:1px solid rgba(56,189,248,0.35);border-radius:9px;padding:6px 12px;display:inline-flex;align-items:center;gap:8px;">
                    <img src="assets/currencies/token_icon.png" alt="Tokens" style="width:22px;height:22px;object-fit:contain;">
                    <div style="text-align:left;">
                        <div style="color:#94a3b8;font-size:0.58rem;font-weight:800;">TOKENS</div>
                        <div style="color:#38bdf8;font-size:0.9rem;font-weight:900;font-family:Consolas,monospace;">${fmtNumClean(Number(r.Tokens ?? r.tokens ?? 0))}</div>
                    </div>
                </div>
            </div>
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;flex-shrink:0;">
            <button type="button" onclick="window.setSlot7SubTab('bots')" style="background:${activeTab === 'bots' ? 'rgba(56,189,248,0.2)' : '#0f172a'};border:1.5px solid ${activeTab === 'bots' ? '#38bdf8' : 'rgba(148,163,184,0.25)'};color:${activeTab === 'bots' ? '#ffffff' : '#94a3b8'};border-radius:9px;padding:7px 16px;font-size:0.8rem;font-weight:900;cursor:pointer;">Bots (${unlockedBotsCount}/${BOT_SPECS.length})</button>
            <button type="button" onclick="window.setSlot7SubTab('guardians')" style="background:${activeTab === 'guardians' ? 'rgba(56,189,248,0.2)' : '#0f172a'};border:1.5px solid ${activeTab === 'guardians' ? '#38bdf8' : 'rgba(148,163,184,0.25)'};color:${activeTab === 'guardians' ? '#ffffff' : '#94a3b8'};border-radius:9px;padding:7px 16px;font-size:0.8rem;font-weight:900;cursor:pointer;">Guardians (${unlockedChipsCount}/6)</button>
        </div>
        <div style="flex:1;min-height:0;overflow-y:auto;padding-right:6px;padding-bottom:32px;display:flex;flex-direction:column;">
            ${activeTab === 'bots' ? botsBodyHtml : guardiansBodyHtml}
        </div>
    </div>`;
};
