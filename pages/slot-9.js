window.TOWER_PAGES = window.TOWER_PAGES || {};

window.TOWER_PAGES[2] = function renderSlot2({ raw, fullData, fmt }) {
    return `
        <div style="padding:12px;">
            <div style="color:#38bdf8;font-size:0.75rem;font-weight:800;letter-spacing:1.4px;text-transform:uppercase;margin-bottom:6px;">Module Slot 2</div>
            <h2 style="color:#f8fafc;font-size:1.6rem;font-weight:900;margin-bottom:10px;">Placeholder 2</h2>
            <p style="color:#94a3b8;font-size:0.92rem;">Loaded from <code style="color:#7dd3fc;">pages/slot-2.js</code> &bull; Ready for your custom view.</p>
        </div>
    `;
};
