# TowerManager — GitHub Pages & PWA Deployment

## Wat zit er in dit pakket?
1. **`manifest.webmanifest` & `sw.js`** — Maakt van TowerManager een installeerbare Progressive Web App (PWA) met offline ondersteuning, zonder Electron (0 MB download).
2. **`game-database.json` & `js/remote-db.js`** — Centrale live database voor nieuwe Relics (`#321` t/m `#335` en toekomstige updates) + automatische update-banner met *"Nu updaten"* / *"Later"*.
3. **`js/consent-sync.js`** — Eerste-opstart toestemmings-popup voor het opslaan van gefilterde Tower-playerdata in Supabase (zonder account- of e-mailgegevens).
4. **`.gitignore`** — Houdt `node_modules/` en Electron-resten buiten je GitHub-repository.

## Installatie in jouw `TowerManager/` map (3 stappen)
1. **Verwijder Electron-resten** uit je `TowerManager/` map: `package.json`, `package-lock.json`, `preload.js` (en `node_modules/` als die er staat).
2. **Kopieer alle bestanden uit dit pakket** naar je `TowerManager/` hoofdmap:
   - `manifest.webmanifest`
   - `sw.js`
   - `game-database.json`
   - `.gitignore`
   - `js/remote-db.js`
   - `js/consent-sync.js`
3. **Voeg in `index.html`** deze 3 regels toe:
   - In `<head>`:
     `<link rel="manifest" href="manifest.webmanifest">`
   - Vlak vóór `<script src="app.js"></script>`:
     `<script src="js/remote-db.js"></script>`
     `<script src="js/consent-sync.js"></script>`
   - Onderaan vóór `</body>` (om de PWA te registreren):
     `<script>if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});</script>`
