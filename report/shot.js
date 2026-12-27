// Screenshot helper: shoot([{ file, url, width, height, scale, wait, prepare, clip, grey }])
import { writeFileSync } from 'node:fs';
import { withPage } from './chrome.js';
export const shoot = (list) => Promise.all(list.map((s) => withPage(async ({ send, evaluate, until, go }) => {
  await send('Emulation.setDeviceMetricsOverride', { width: s.width, height: s.height, deviceScaleFactor: s.scale ?? 2, mobile: false });
  await go(s.url);
  if (s.wait) await until(s.wait);
  const out = await evaluate(`document.documentElement.style.scrollbarWidth='none';${s.grey ? "document.documentElement.style.filter='grayscale(1) contrast(1.15)';" : ''}${s.prepare ?? ''}`);
  await new Promise((r) => setTimeout(r, 700));
  const clip = s.clip ? await evaluate(`(()=>{const b=document.querySelector(${JSON.stringify(s.clip)}).getBoundingClientRect();return {x:b.x+scrollX,y:b.y+scrollY,width:b.width,height:b.height,scale:1}})()`) : { x: 0, y: 0, width: s.width, height: s.full ? await evaluate('document.documentElement.scrollHeight') : s.height, scale: 1 };
  const { data } = await send('Page.captureScreenshot', { format: 'png', clip, captureBeyondViewport: true });
  writeFileSync(s.file, Buffer.from(data, 'base64'));
  return out;
})));
