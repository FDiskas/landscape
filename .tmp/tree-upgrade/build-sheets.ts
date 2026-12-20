import { spawn } from "bun";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const baseDir = ".tmp/tree-upgrade/base-renders";
const newDir = ".tmp/tree-upgrade/new-renders";
const proofDir = ".tmp/tree-upgrade/proof";
mkdirSync(proofDir, { recursive: true });

const OVERVIEW_ROWS = [
  { id: "user-forest-solid", label: "user-forest (solid)" },
  { id: "user-forest-volume", label: "user-forest (volume)" },
  { id: "veg-edge-solid", label: "veg-edge (solid)" },
  { id: "veg-edge-volume", label: "veg-edge (volume)" },
  { id: "meadows-shore-solid", label: "meadows-shore (solid)" },
  { id: "fjord-wall-solid", label: "fjord-wall (solid)" },
  { id: "backlit-woods-solid", label: "backlit-woods (solid)" },
  { id: "backlit-woods-volume", label: "backlit-woods (volume)" },
  { id: "aerial-check-solid", label: "aerial-check (solid)" },
  { id: "biome-arid-solid", label: "biome-arid (solid)" },
  { id: "landing-solid", label: "landing (solid)" },
  { id: "alpine-solid", label: "alpine (solid)" },
  { id: "dolomites-solid", label: "dolomites (solid)" },
  { id: "highlands-solid", label: "highlands (solid)" },
] as const;

// 1:1 400x400 px crops from 1600x900 renders
const CLOSEUP_CROPS = [
  { id: "veg-edge-solid", label: "1a. Conifer tips & sky holes (solid)", x: 1120, y: 210, w: 400, h: 400 },
  { id: "veg-edge-volume", label: "1b. Conifer tips & sky holes (volume)", x: 1120, y: 210, w: 400, h: 400 },
  { id: "backlit-woods-volume", label: "1c. Backlit spruce crown (volume)", x: 1120, y: 220, w: 400, h: 400 },
  { id: "veg-edge-solid", label: "2a. Broadleaf underside & limbs (solid)", x: 0, y: 340, w: 400, h: 400 },
  { id: "user-forest-solid", label: "2b. Broadleaf canopy detail (solid)", x: 820, y: 460, w: 400, h: 400 },
  { id: "user-forest-volume", label: "2c. Broadleaf canopy detail (volume)", x: 820, y: 460, w: 400, h: 400 },
  { id: "veg-edge-solid", label: "3a. Trunk bark & root flare (solid)", x: 20, y: 480, w: 400, h: 400 },
  { id: "user-forest-solid", label: "3b. Forest floor understory (solid)", x: 240, y: 490, w: 400, h: 400 },
  { id: "user-forest-solid", label: "4a. Distant forested ridge (solid)", x: 840, y: 120, w: 400, h: 400 },
  { id: "alpine-solid", label: "4b. Distant alpine wooded slope (solid)", x: 100, y: 380, w: 400, h: 400 },
] as const;

async function waitForPort(p: number): Promise<void> {
  for (let i = 0; i < 80; i++) {
    try {
      if ((await fetch(`http://127.0.0.1:${p}/json/version`)).ok) return;
    } catch {}
    await Bun.sleep(100);
  }
  throw new Error("Chrome CDP never came up");
}

const httpPort = 18910 + Math.floor(Math.random() * 200);
const server = spawn(["python3", "-m", "http.server", String(httpPort), "--directory", ".tmp/tree-upgrade", "--bind", "127.0.0.1"], {
  stdout: "pipe",
  stderr: "pipe",
});

const cdpPort = 24500 + Math.floor(Math.random() * 2000);
const userDataDir = mkdtempSync(join(tmpdir(), "chrome-sheet-"));
const chrome = spawn([
  CHROME,
  "--headless=new",
  `--remote-debugging-port=${cdpPort}`,
  `--user-data-dir=${userDataDir}`,
  "--no-first-run",
  "--no-default-browser-check",
  "about:blank",
], { stdout: "pipe", stderr: "pipe" });

try {
  await waitForPort(cdpPort);
  for (let i = 0; i < 40; i++) {
    try { if ((await fetch(`http://127.0.0.1:${httpPort}/`)).ok) break; } catch {}
    await Bun.sleep(100);
  }
  const targets = await (await fetch(`http://127.0.0.1:${cdpPort}/json/list`)).json() as Array<{ webSocketDebuggerUrl: string; type: string }>;
  const page = targets.find((t) => t.type === "page")!;
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise<void>((resolve, reject) => {
    ws.onopen = () => resolve();
    ws.onerror = (e) => reject(e);
  });
  let nextId = 1;
  const send = (method: string, params: Record<string, unknown> = {}) =>
    new Promise<any>((resolve, reject) => {
      const reqId = nextId++;
      const handler = (ev: MessageEvent) => {
        const msg = JSON.parse(String(ev.data));
        if (msg.id === reqId) {
          ws.removeEventListener("message", handler);
          if (msg.error) reject(new Error(JSON.stringify(msg.error)));
          else resolve(msg.result);
        }
      };
      ws.addEventListener("message", handler);
      ws.send(JSON.stringify({ id: reqId, method, params }));
    });

  await send("Page.enable");
  await send("Runtime.enable");
  await send("Page.navigate", { url: `http://127.0.0.1:${httpPort}/` });
  await Bun.sleep(200);

  // 1. Build sheet-overview.png (scaled 640x360 per side = 1320 wide)
  const overviewRes = await send("Runtime.evaluate", {
    awaitPromise: true,
    returnByValue: true,
    expression: `(async () => {
      const rows = ${JSON.stringify(OVERVIEW_ROWS)};
      const load = (src) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(src); im.src = src; });
      const cellW = 640, cellH = 360, pad = 12, labelH = 26, headerH = 38;
      const W = pad * 3 + cellW * 2;
      const H = headerH + rows.length * (labelH + cellH + pad) + pad;
      const c = document.createElement('canvas');
      c.width = W; c.height = H;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#111418';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#e6edf3';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText('BASELINE (Left)', pad, 26);
      ctx.fillText('CANDIDATE (Right)', pad * 2 + cellW, 26);
      let y = headerH;
      for (const row of rows) {
        const [imgA, imgB] = await Promise.all([
          load('/base-renders/' + row.id + '.png'),
          load('/new-renders/' + row.id + '.png'),
        ]);
        ctx.fillStyle = '#9db1c5';
        ctx.font = 'bold 16px monospace';
        ctx.fillText(row.label, pad, y + 18);
        y += labelH;
        ctx.drawImage(imgA, pad, y, cellW, cellH);
        ctx.drawImage(imgB, pad * 2 + cellW, y, cellW, cellH);
        y += cellH + pad;
      }
      return c.toDataURL('image/png').split(',')[1];
    })()`,
  });
  writeFileSync(join(proofDir, "sheet-overview.png"), Buffer.from(overviewRes.result.value, "base64"));
  console.log("Wrote sheet-overview.png");

  // 2. Build sheet-closeups.png (1:1 400x400 crops, Left = Baseline, Right = Candidate)
  const closeupRes = await send("Runtime.evaluate", {
    awaitPromise: true,
    returnByValue: true,
    expression: `(async () => {
      const crops = ${JSON.stringify(CLOSEUP_CROPS)};
      const load = (src) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(src); im.src = src; });
      const cellW = 400, cellH = 400, pad = 12, labelH = 26, headerH = 38;
      const W = pad * 3 + cellW * 2;
      const H = headerH + crops.length * (labelH + cellH + pad) + pad;
      const c = document.createElement('canvas');
      c.width = W; c.height = H;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#111418';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#e6edf3';
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText('BASELINE 1:1 (Left)', pad, 26);
      ctx.fillText('CANDIDATE 1:1 (Right)', pad * 2 + cellW, 26);
      let y = headerH;
      for (const crop of crops) {
        const [imgA, imgB] = await Promise.all([
          load('/base-renders/' + crop.id + '.png'),
          load('/new-renders/' + crop.id + '.png'),
        ]);
        ctx.fillStyle = '#9db1c5';
        ctx.font = 'bold 15px monospace';
        ctx.fillText(crop.label, pad, y + 18);
        y += labelH;
        ctx.drawImage(imgA, crop.x, crop.y, crop.w, crop.h, pad, y, cellW, cellH);
        ctx.drawImage(imgB, crop.x, crop.y, crop.w, crop.h, pad * 2 + cellW, y, cellW, cellH);
        y += cellH + pad;
      }
      return c.toDataURL('image/png').split(',')[1];
    })()`,
  });
  writeFileSync(join(proofDir, "sheet-closeups.png"), Buffer.from(closeupRes.result.value, "base64"));
  console.log("Wrote sheet-closeups.png");

  // 3. Water mask & NaN speck check across lake and arid views
  const auditRes = await send("Runtime.evaluate", {
    awaitPromise: true,
    returnByValue: true,
    expression: `(async () => {
      const load = (src) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(src); im.src = src; });
      const getPixels = (img) => {
        const c = document.createElement('canvas');
        c.width = img.width; c.height = img.height;
        const ctx = c.getContext('2d');
        ctx.drawImage(img, 0, 0);
        return ctx.getImageData(0, 0, img.width, img.height);
      };
      // Check water region (lower central lake band on landing & alpine) and NaN white-speck check on forest silhouettes
      const diffRegion = async (id, rx, ry, rw, rh) => {
        const [a, b] = await Promise.all([load('/base-renders/' + id + '.png'), load('/new-renders/' + id + '.png')]);
        const da = getPixels(a).data, db = getPixels(b).data;
        let sumAbs = 0, maxAbs = 0, count = 0;
        for (let y = ry; y < ry + rh; y++) {
          for (let x = rx; x < rx + rw; x++) {
            const idx = (y * a.width + x) * 4;
            for (let ch = 0; ch < 3; ch++) {
              const d = Math.abs(da[idx + ch] - db[idx + ch]);
              sumAbs += d;
              if (d > maxAbs) maxAbs = d;
              count++;
            }
          }
        }
        return { meanAbsDiff: Number((sumAbs / count).toFixed(3)), maxAbsDiff: maxAbs };
      };
      // Check for isolated pure-white (255,255,255) NaN specks inside dark foliage regions
      const checkSpecks = async (id) => {
        const img = await load('/new-renders/' + id + '.png');
        const d = getPixels(img).data;
        const w = img.width, h = img.height;
        let isolatedWhite = 0;
        for (let y = 1; y < h - 1; y++) {
          for (let x = 1; x < w - 1; x++) {
            const i = (y * w + x) * 4;
            if (d[i] >= 254 && d[i+1] >= 254 && d[i+2] >= 254) {
              // Check if surrounded by dark foliage pixels (< 100 luma)
              const l = (dx, dy) => {
                const j = ((y+dy)*w + (x+dx))*4;
                return (d[j] + d[j+1] + d[j+2]) / 3;
              };
              if (l(-1,0) < 90 && l(1,0) < 90 && l(0,-1) < 90 && l(0,1) < 90) isolatedWhite++;
            }
          }
        }
        return isolatedWhite;
      };
      return {
        landingWater: await diffRegion('landing-solid', 400, 620, 800, 220),
        alpineWater: await diffRegion('alpine-solid', 350, 620, 900, 220),
        aridFull: await diffRegion('biome-arid-solid', 0, 350, 1600, 550),
        specksUserForestSolid: await checkSpecks('user-forest-solid'),
        specksUserForestVolume: await checkSpecks('user-forest-volume'),
        specksVegEdgeSolid: await checkSpecks('veg-edge-solid'),
        specksVegEdgeVolume: await checkSpecks('veg-edge-volume'),
      };
    })()`,
  });
  console.log("PIXEL AUDIT:", JSON.stringify(auditRes.result.value, null, 2));
  writeFileSync(join(proofDir, "pixel-audit.json"), JSON.stringify(auditRes.result.value, null, 2));
  ws.close();
} finally {
  chrome.kill();
  server.kill();
  await Promise.allSettled([chrome.exited, server.exited]);
  rmSync(userDataDir, { recursive: true, force: true });
}
