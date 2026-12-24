// Draws every scene frame by frame and packs it into a looping GIF plus a still for reduced motion.
//   node studio/build.mjs            all scenes
//   node studio/build.mjs hero race  only these
// Needs playwright (Chromium) and ffmpeg.
import { createRequire } from 'node:module';
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { scenes, css, helpers } from './scenes.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = path.dirname(fileURLToPath(import.meta.url)), out = path.join(here, '..', 'assets');
const font = w => `@font-face{font-family:Baloo;font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(path.join(here, `fonts/baloo-chettan-2-latin-${w}-normal.woff2`)).toString('base64')})}`;
const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(scenes);
const browser = await chromium.launch();

async function draw(name) {
  const s = scenes[name], dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gif-'));
  const page = await browser.newPage({ viewport:{ width:s.w, height:s.h } });
  await page.setContent(`<!doctype html><style>${font(600)}${font(800)}${css}body{background:${s.bg};width:${s.w}px;height:${s.h}px}</style>${s.html}<script>${helpers}
    const L=${s.len};
    // Each idle motion is stretched a little so that a whole number of cycles fits the loop: no jump at the seam.
    const anims=document.getAnimations({subtree:true}).map(a=>{a.pause();const c=a.effect.getComputedTiming(),d=c.duration*(c.direction.startsWith('alternate')?2:1);return{a,d,n:Math.max(1,Math.round(L*1000/d)),delay:c.delay}});
    window.frame=t=>{for(const m of anims)m.a.currentTime=m.delay+m.d*50+(t/L)*m.n*m.d;${s.at}}</script>`);
  await page.evaluate(() => document.fonts.ready);
  const shot = async (t, f) => { await page.evaluate(t => window.frame(t), t); await page.screenshot({ path:f }); };
  const n = Math.round(s.len * s.fps);
  for (let i = 0; i < n; i++) await shot(i / s.fps, path.join(dir, `${String(i).padStart(4, '0')}.png`));
  await shot(s.still, path.join(out, `${name}.png`));
  await page.close();
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(s.fps), '-i', path.join(dir, '%04d.png'), '-filter_complex',
    '[0:v]split[a][b];[a]palettegen=max_colors=64:stats_mode=full[p];[b][p]paletteuse=dither=none:diff_mode=rectangle', '-loop', '0', path.join(out, `${name}.gif`)]);
  fs.rmSync(dir, { recursive:true });
  console.log(name, n, 'frames', Math.round(fs.statSync(path.join(out, `${name}.gif`)).size / 1024), 'KB');
}
await Promise.all(names.map(draw));
await browser.close();
