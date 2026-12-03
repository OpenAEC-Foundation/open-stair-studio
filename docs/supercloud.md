# Open Stair Studio in de SuperCloud

## In de werkplek (browser)

`vite build --base ./` levert een bundel die onder `/werkplek/app/stair/` in de SuperCloud-werkplek draait, in een
iframe met `sandbox="allow-scripts allow-modals"` (een opaque origin). Twee dingen houden daar rekening mee:

- De pictogrammen van de Blueprint (`public/blueprint/frame.svg`) laadt `src/icon-sprite.js` één keer in het document;
  een `<use>` naar een ander bestand blokkeert de browser in zo'n iframe.
- Het logo en andere bestanden uit `public/` gebruiken `import.meta.env.BASE_URL`, nooit een pad vanaf `/`.

Het 3D-model werkt met WebGL2 als WebGPU er niet is. Opslaan en openen gaan voorlopig via downloads en het concept in de
browser; een koppeling met Storage (het hostcontract van de Blueprint) volgt.

## Als API (zonder venster)

`api/stair-api.mjs` is de rekenkern van de app (dezelfde Rust/WASM-kern en hetzelfde JavaScript-model) als bewerkingen
voor andere programma's. `npm run build:api` bundelt hem in `dist-api/`: één ES-module voor Node 20+ met de WASM-bestanden
ernaast (de trapkern, web-ifc en manifold-3d), zonder `node_modules`.

```bash
node dist-api/stair-api.mjs --list
echo '{"operation":"check","input":{"stair":{"floorHeight":2700,"going":230}}}' | node dist-api/stair-api.mjs
```

| Bewerking | Wat |
|---|---|
| `families` | De traptypes |
| `profiles` | De regelprofielen (Bbl) |
| `derive` | Optredes, aantredes, optrede, hellingshoek, looplengte, vrije breedte |
| `check` | De toets aan het regelprofiel en de geometrie, met de engineering (zoals Controleren in de app) |
| `estimate` | De indicatieve begroting van een houten trap |
| `ifc` | Het IFC4-model (base64) |

De invoer is een heel project (`project`, zoals een `.oss.json`) of wijzigingen op het startproject (`stair`,
`regulatory`, `engineering`, `estimate`). Elke invoer gaat door `readProject`, net als een geopend bestand. Het antwoord is
één JSON-object: `{"ok": true, "result": …}` of `{"ok": false, "error": {"code", "message"}}`. De SuperCloud roept hem aan
vanuit de app `open_stair` op een klantsite. Tests: `npm run verify:api`.
