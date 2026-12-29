# Odkrywajki — install on the tablet

This folder is the game as an installable web app (works offline after the first visit).

## Put it online (free, GitHub Pages)
1. Create a new public repository on GitHub, e.g. `Odkrywajki`.
2. Upload all files from this folder (index.html, mapa.js, trucki.js, manifest.json, sw.js, the icons, the mapy folder) to the repository root.
3. Repository → Settings → Pages → Source: "Deploy from a branch", branch `main`, folder `/ (root)` → Save.
4. After a minute the game is at `https://<your-github-name>.github.io/Odkrywajki/`.

## Install on the Kiano tablet
1. Open the link in **Chrome**.
2. Wait a few seconds, then Chrome menu (⋮) → **Install app** (or **Add to home screen**).
3. The "Odkrywajki" icon appears on the home screen. It opens full screen and works without internet.
4. Voice: Settings → (System / General management) → Languages & input → **Text-to-speech** → engine "Speech Services by Google", language **Polish**; install the Polish voice data if offered.

## Updating
Replace `index.html` in the repository with the new version and change `VERSION` in `sw.js` (e.g. `odkrywcy-v2`).
The tablet picks up the update the next time the game is opened with internet (it shows the new version on the following start).

Progress (coins, colours, stickers) is stored on the tablet and survives updates.

## Przygody (campaign data and photos)
The Przygody GM guide keeps the campaign (heroes, map, diary) in localStorage and photos in IndexedDB, both on the tablet only.
Use Przygody → Album → "Zapisz kopię" now and then to save one backup file with everything, and "Wczytaj kopię" to restore it or move it to another device.

## Monster trucks
`trucki.js` is the whole game: `TRACK` (ramps, cars, mud, balloons, in metres), `truckWorld()` (physics, also runs in Node: `require('./trucki.js')`), the words, the workshop parts (`TRUCK_SHOP`) and the drawing. `index.html` only calls `initTrucks()`.
Engines give distance, springs give height, wheels crush the tower of cars; the three missions depend on that, so check it after changing the track or the parts.

## Printable maps
`mapa.js` holds one picture per place, `mapy/kartki.js` draws the land. `node mapy/build.js` makes the printable `mapy/*.pdf` and `mapy/mapa-tlo.jpg` (the map picture in the game) from them and from PLACES in `index.html`.
The big map is one continuous fantasy map cut into A4 pages, described in `mapy/kartki.js`. Terrain depends only on its position, so neighbouring pages always match, also ones added later. No place may touch a page edge; the build stops if one does.
After changing any of these, rebuild with `node mapy/build.js` (needs Playwright with Chromium and internet for the font).

`mapy/wnetrza.js` draws the close-up locations (castle grounds, throne room, library, wizard's tower, dungeon, troll's cave) and holds their Polish game master notes. They are printed as `mapy/lokacje.pdf`; `node mapy/build.js lokacje` rebuilds only that file. To add a location, add a drawing and an entry in LOK there. Its place in LOK is the number shown on the doors.

## Printable hero sheet
`druk/karta-bohatera.html` is a two-page A4 print: a hero sheet for the child and a rules summary for the game master. If the dice rules in `index.html` change, change them here too.
