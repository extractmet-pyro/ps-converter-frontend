# ps-converter-frontend

Operator desk for the Peirce–Smith converter digital twin: 22 screens, a scaled Three.js converter, a plant flowsheet and live charts. Plain HTML, CSS and JavaScript modules, built with Vite. All physics comes from the backend.

```bash
npm ci
cp .env.example .env.local     # VITE_API_BASE_URL, no secrets
npm run dev                    # http://localhost:5173
npm test
npm run build && npm run preview   # http://localhost:4173
```

Browser tests need the backend on port 8000: `npx playwright install chromium && npm run test:e2e`. To use an installed Chrome instead, set `CHROME_PATH`.

`src/three` 3D model · `src/views` one file per screen · `src/components` charts, tables, sections · `src/api` REST and WebSocket · `src/state` stores · `src/styles` tokens and layout

Hosting on Render or GitHub Pages: see `render.yaml`, `.github/workflows/pages.yml` and the deployment guide.
