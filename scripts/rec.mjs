// Shared parts of the video scripts (video.mjs: desktop 1440×900, video-phone.mjs: phone 1080×1920):
// a visible pointer, tap rings and captions added to the page in Pintail's own colours, frames taken
// from Chromium (CDP screencast), and ffmpeg for an H.264 MP4 and a poster frame.
// ffmpeg comes from the FFMPEG environment variable, or the PATH.
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const FFMPEG = process.env.FFMPEG ?? 'ffmpeg';

/** Serves dist/ on a port unless BASE is set; returns the base address and a stop function. */
export async function serve(port) {
  if (process.env.BASE) return { base: process.env.BASE, stop: () => {} };
  const p = spawn(process.execPath, [join(HERE, 'serve.mjs'), String(port)], { stdio: 'ignore' });
  await new Promise((r) => setTimeout(r, 600));
  return { base: `http://localhost:${port}`, stop: () => p.kill() };
}

/** Added to the page (addInitScript). phone: tap rings instead of a pointer, captions larger. */
export function overlay(phone) {
  const init = () => {
    const st = document.createElement('style');
    const cap = phone
      ? 'left:12px;right:12px;bottom:18px;padding:12px 14px;font:600 16px/1.4 "SchibstedGrotesk_600SemiBold",system-ui,sans-serif'
      : 'left:50%;bottom:28px;transform:translateX(-50%);max-width:880px;padding:14px 20px;font:600 19px/1.4 "SchibstedGrotesk_600SemiBold",system-ui,sans-serif';
    st.textContent = `
      #__cur{position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none;transform:translate(-80px,-80px)}
      #__cur svg{display:block;filter:drop-shadow(0 1px 2px rgba(0,0,0,.35))}
      .__rip{position:fixed;width:${phone ? 46 : 38}px;height:${phone ? 46 : 38}px;margin:-${phone ? 23 : 19}px 0 0 -${phone ? 23 : 19}px;border-radius:50%;border:3px solid #A8124A;background:rgba(168,18,74,.16);z-index:2147483646;pointer-events:none;animation:__rip .6s ease-out forwards}
      @keyframes __rip{from{transform:scale(.35);opacity:1}to{transform:scale(1.3);opacity:0}}
      #__cap{position:fixed;${cap};pointer-events:none;z-index:2147483645;border-radius:14px;background:#4A0A21;color:#FFF1EC;box-shadow:0 12px 30px rgba(42,17,25,.32);opacity:0;transition:opacity .3s;text-align:left}
      #__cap.top{bottom:auto;top:18px}
      #__cap.on{opacity:1}
      #__cap b{display:inline-grid;place-items:center;width:${phone ? 24 : 26}px;height:${phone ? 24 : 26}px;margin-right:10px;border-radius:50%;background:#F7D6DE;color:#4A0A21;font-size:${phone ? 14 : 15}px;vertical-align:1px}`;
    document.head.appendChild(st);
    const ripple = (x, y) => {
      const r = document.createElement('div');
      r.className = '__rip';
      r.style.left = x + 'px';
      r.style.top = y + 'px';
      document.documentElement.appendChild(r);
      setTimeout(() => r.remove(), 700);
    };
    if (!phone) {
      const cur = document.createElement('div');
      cur.id = '__cur';
      cur.innerHTML = '<svg width="26" height="26" viewBox="0 0 24 24"><path d="M4.5 2.5v16.8l4.4-4 3 6.4 3-1.4-3-6.3h6.1z" fill="#2A1119" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';
      document.documentElement.appendChild(cur);
      addEventListener('mousemove', (e) => (cur.style.transform = `translate(${e.clientX - 5}px,${e.clientY - 3}px)`), true);
      addEventListener('mousedown', (e) => ripple(e.clientX, e.clientY), true);
    }
    window.__tap = ripple;
    const box = document.createElement('div');
    box.id = '__cap';
    document.documentElement.appendChild(box);
    // pos 'top': the caption moves up so it does not cover a sheet or button at the bottom
    window.__cap = (step, text, pos) => {
      box.classList.remove('on');
      setTimeout(() => {
        box.classList.toggle('top', pos === 'top');
        box.innerHTML = text ? (step ? `<b>${step}</b>` : '') + text : '';
        if (text) box.classList.add('on');
      }, 180);
    };
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
}

/** Starts taking frames; stop() returns the frames and the end time. */
export async function record(ctx, page, dir, { maxWidth, maxHeight }) {
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const frames = [];
  const cdp = await ctx.newCDPSession(page);
  cdp.on('Page.screencastFrame', async ({ data, metadata, sessionId }) => {
    const f = `f${String(frames.length).padStart(5, '0')}.jpg`;
    writeFileSync(join(dir, f), Buffer.from(data, 'base64'));
    frames.push({ f, t: metadata.timestamp });
    try {
      await cdp.send('Page.screencastFrameAck', { sessionId });
    } catch {
      // recording has stopped
    }
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth, maxHeight, everyNthFrame: 1 });
  return {
    async stop() {
      await cdp.send('Page.stopScreencast');
      return { frames, tEnd: Date.now() / 1000 };
    },
  };
}

/** Frames to MP4 at their real timing (each frame stays until the next), plus a poster frame. */
export function encode({ frames, tEnd }, dir, { mp4, jpg, w, h, posterAt = 1.2 }) {
  if (!frames.length) throw new Error('no frames were taken');
  const lines = ['ffconcat version 1.0'];
  for (let i = 0; i < frames.length; i++) {
    const next = i + 1 < frames.length ? frames[i + 1].t : Math.max(frames[i].t + 0.5, Math.min(tEnd, frames[i].t + 3));
    lines.push(`file '${frames[i].f}'`, `duration ${Math.max(0.001, next - frames[i].t).toFixed(4)}`);
  }
  lines.push(`file '${frames.at(-1).f}'`);
  writeFileSync(join(dir, 'list.txt'), lines.join('\n') + '\n');
  const run = (args) => {
    const r = spawnSync(FFMPEG, args, { cwd: dir, encoding: 'utf8' });
    if (r.status !== 0) throw new Error(r.error ? String(r.error) : r.stderr.slice(-800));
  };
  run(['-y', '-hide_banner', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', 'list.txt', '-vf', `fps=30,scale=${w}:${h}:flags=lanczos,format=yuv420p`, '-c:v', 'libx264', '-preset', 'slow', '-crf', '21', '-movflags', '+faststart', mp4]);
  run(['-y', '-hide_banner', '-loglevel', 'error', '-ss', String(posterAt), '-i', mp4, '-frames:v', '1', '-q:v', '3', jpg]);
  return (tEnd - frames[0].t).toFixed(1);
}
