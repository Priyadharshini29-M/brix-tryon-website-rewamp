import { createServer } from 'node:http'
import { spawn } from 'node:child_process'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const output = join(root, 'public/assets/img/motion/solutions-hero.webm')
const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const port = 9237
const images = [
  'brix-try-on-crop-top.webp',
  'brix-try-on-partywear.webp',
  'brix-try-on-jumpsuit.webp',
  'brix-try-on-sharara.webp',
]
const imageData = await Promise.all(images.map(async (file) => `data:image/webp;base64,${(await readFile(join(root, 'public/assets/img/examples', file))).toString('base64')}`))
const html = `<!doctype html><meta charset="utf-8"><canvas id="c" width="1280" height="720"></canvas><script>
const c=document.querySelector('#c'),x=c.getContext('2d'),W=c.width,H=c.height;
const src=${JSON.stringify(imageData)}, imgs=src.map(s=>{const i=new Image();i.src=s;return i});
const round=(x,y,w,h,r,fill,stroke)=>{x.beginPath();x.roundRect(x,y,w,h,r);if(fill){x.fillStyle=fill;x.fill()}if(stroke){x.strokeStyle=stroke;x.lineWidth=1;x.stroke()}};
const label=(s,xp,yp,size=14,color='#222',weight=500)=>{x.fillStyle=color;x.font=weight+' '+size+'px Arial';x.fillText(s,xp,yp)};
const crop=(im,dx,dy,dw,dh,r=12)=>{x.save();x.beginPath();x.roundRect(dx,dy,dw,dh,r);x.clip();if(im.complete&&im.naturalWidth){const ir=im.naturalWidth/im.naturalHeight,dr=dw/dh;let sx=0,sy=0,sw=im.naturalWidth,sh=im.naturalHeight;if(ir>dr){sw=sh*dr;sx=(im.naturalWidth-sw)/2}else{sh=sw/dr;sy=(im.naturalHeight-sh)*.12}x.drawImage(im,sx,sy,sw,sh,dx,dy,dw,dh)}x.restore()};
function draw(t){const p=t*Math.PI*2, bob=Math.sin(p), side=Math.cos(p);
 const bg=x.createLinearGradient(0,0,1100,720);bg.addColorStop(0,'#121212');bg.addColorStop(.52,'#303030');bg.addColorStop(1,'#111');x.fillStyle=bg;x.fillRect(0,0,W,H);
 const glow=x.createRadialGradient(645,345,20,645,345,620);glow.addColorStop(0,'rgba(255,255,255,.16)');glow.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=glow;x.fillRect(0,0,W,H);
 x.save();x.translate(640,445);x.scale(1,.22);x.beginPath();x.ellipse(0,0,470,300,0,0,Math.PI*2);x.strokeStyle='rgba(255,255,255,.16)';x.lineWidth=1;x.stroke();x.restore();
 // Flow line links the try-on, captured lead, and follow-up card.
 x.beginPath();x.moveTo(180,365);x.bezierCurveTo(390,210,850,520,1100,340);x.strokeStyle='rgba(255,255,255,.28)';x.setLineDash([3,10]);x.lineWidth=2;x.stroke();x.setLineDash([]);
 for(let k=0;k<3;k++){const q=(t+k/3)%1,xx=180+920*q,yy=365-120*Math.sin(Math.PI*q)+45*Math.sin(p+q*3);x.beginPath();x.arc(xx,yy,4+(1+Math.sin(p+k))*1.5,0,Math.PI*2);x.fillStyle='#f5f5f5';x.fill()}
 // Central phone: product discovery remains the visual anchor.
 x.save();x.translate(640,368+bob*7);x.rotate(-.045+side*.012);x.shadowColor='rgba(0,0,0,.65)';x.shadowBlur=45;x.shadowOffsetY=26;round(-168,-298,336,596,30,'#777');round(-163,-293,326,586,27,'#080808','#aaa');x.shadowColor='transparent';round(-151,-280,302,560,23,'#f0f0f0');
 round(-46,-270,92,19,11,'#070707');label('9:41',-132,-248,10,'#444',700);label('BRIX  /  DISCOVER',-130,-224,12,'#111',700);label('Find your next look',-130,-202,10,'#666');
 const tags=['New in','Clothing','Essentials'];let tx=-130;for(const a of tags){round(tx,-187,a==='New in'?52:78,28,14,'#fff','#d1d1d1');label(a,tx+10,-169,9,'#333');tx+=a==='New in'?60:87}
 const cardW=126,cardH=190, cols=[-132,6],rows=[-151,51];let n=0;for(const yy of rows)for(const xx of cols){round(xx,yy,cardW,cardH,12,'#fff','#dedede');crop(imgs[n%4],xx+4,yy+4,cardW-8,cardH-44,9);label(['Crop Top & Jeans','Party Wear','Jumpsuit','Sharara'][n],xx+8,yy+cardH-23,9,'#222',700);label('SEE YOUR FIT  ↗',xx+8,yy+cardH-9,7,'#777');n++}
 x.strokeStyle='#999';x.beginPath();x.moveTo(-135,266);x.lineTo(135,266);x.stroke();label('⌂       ◉       ♡       ◌',-60,282,13,'#333');round(-38,282,76,4,3,'#111');x.restore();
 // Shopper's own saved try-on photo card.
 x.save();x.translate(286+side*10,375-bob*13);x.rotate(-.11+side*.018);x.shadowColor='rgba(0,0,0,.5)';x.shadowBlur=28;x.shadowOffsetY=18;round(-100,-152,200,304,20,'#fff');x.shadowColor='transparent';crop(imgs[0],-94,-146,188,224,15);round(-94,84,188,61,0,'#f7f7f7');label('SAVED TRY-ON',-80,105,9,'#777',700);label('Crop Top & Jeans',-80,126,14,'#171717',700);label('SIZE M  ·  LOOK READY',-80,143,8,'#666');x.restore();
 // A lead snapshot glides into the journey from the left.
 x.save();x.translate(294+side*13,151+bob*9);x.rotate(-.035);x.shadowColor='rgba(0,0,0,.42)';x.shadowBlur=24;x.shadowOffsetY=14;round(-125,-52,250,104,16,'#f0f0f0','#fff');x.shadowColor='transparent';round(-109,-34,37,37,11,'#151515');label('B',-97,-9,19,'#fff',700);label('LEAD CAPTURED',-60,-23,9,'#777',700);label('Sam R.  ·  confirmed',-60,1,14,'#171717',700);label('Try-on saved to Shopify',-60,22,10,'#666');round(72,-37,34,64,9,'#ddd');crop(imgs[0],75,-34,28,58,7);x.restore();
 // Automated follow-up appears on the other side; image stays in full color.
 x.save();x.translate(1014+side*9,385+bob*12);x.rotate(.07-side*.018);x.shadowColor='rgba(0,0,0,.5)';x.shadowBlur=30;x.shadowOffsetY=18;round(-139,-112,278,224,20,'#f5f5f5','#fff');x.shadowColor='transparent';round(-121,-94,25,25,8,'#111');label('B',-113,-76,13,'#fff',700);label('BRIX TRY-ON',-88,-78,10,'#222',700);label('AUTOMATED MESSAGE',46,-77,8,'#777');x.strokeStyle='#ddd';x.beginPath();x.moveTo(-121,-58);x.lineTo(120,-58);x.stroke();crop(imgs[0],-120,-43,75,102,10);label('YOUR SAVED LOOK',-32,-20,8,'#777',700);label('Your try-on is ready.',-32,3,13,'#111',700);label('Take another look at',-32,24,10,'#555');label('your saved outfit.',-32,39,10,'#555');round(-32,61,140,34,18,'#111');label('View your look  ↗',-15,83,10,'#fff',700);label('SENT AUTOMATICALLY  ·  30 MIN LATER',-119,109,8,'#777',700);x.restore();
 // Connected-tool status pill.
 x.save();x.translate(888+side*12,151-bob*9);x.rotate(-.055);x.shadowColor='rgba(0,0,0,.35)';x.shadowBlur=20;x.shadowOffsetY=12;round(-96,-34,192,68,18,'#dedede','#fff');x.shadowColor='transparent';round(-81,-19,37,37,11,'#151515');label('↗',-72,6,20,'#fff',700);label('INTEGRATIONS',-33,-7,8,'#777',700);label('Lead synced',-33,13,14,'#111',700);label('Klaviyo  ·  WhatsApp',-33,27,8,'#555');x.restore();
}
const canvasStream=c.captureStream(30), chunks=[];
const mime=MediaRecorder.isTypeSupported('video/webm;codecs=vp9')?'video/webm;codecs=vp9':'video/webm;codecs=vp8';
const rec=new MediaRecorder(canvasStream,{mimeType:mime,videoBitsPerSecond:5000000});rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
rec.onstop=async()=>{const b=new Blob(chunks,{type:'video/webm'}),a=new Uint8Array(await b.arrayBuffer());let s='';for(let i=0;i<a.length;i+=0x8000)s+=String.fromCharCode(...a.subarray(i,i+0x8000));window.videoResult=btoa(s);window.videoDone=true};
rec.start(250);const start=performance.now(),duration=8000;function frame(now){draw(((now-start)%duration)/duration);if(now-start<duration)requestAnimationFrame(frame);else rec.stop()}requestAnimationFrame(frame);
</script>`

const server = createServer((req, res) => {
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' })
  res.end(html)
})
await new Promise((resolveListen) => server.listen(0, '127.0.0.1', resolveListen))
const pagePort = server.address().port
const profile = join(tmpdir(), `brix-video-chrome-${Date.now()}`)
const browser = spawn(chrome, [
  '--headless=new', '--disable-gpu', '--no-sandbox', '--mute-audio', '--no-first-run',
  `--user-data-dir=${profile}`, `--remote-debugging-port=${port}`, 'about:blank',
], { stdio: 'ignore', windowsHide: true })

async function waitForDevtools() {
  const deadline = Date.now() + 15000
  while (Date.now() < deadline) {
    try { const response = await fetch(`http://127.0.0.1:${port}/json/version`); if (response.ok) return } catch {}
    await new Promise((r) => setTimeout(r, 250))
  }
  throw new Error('Headless Chrome DevTools did not start')
}

try {
  await waitForDevtools()
  const targetResponse = await fetch(`http://127.0.0.1:${port}/json/new?http://127.0.0.1:${pagePort}/`, { method: 'PUT' })
  const target = await targetResponse.json()
  const socket = new WebSocket(target.webSocketDebuggerUrl)
  await new Promise((resolveOpen, reject) => { socket.onopen = resolveOpen; socket.onerror = reject })
  let nextId = 1
  const pending = new Map()
  socket.onmessage = (event) => {
    const message = JSON.parse(event.data)
    if (message.id && pending.has(message.id)) { pending.get(message.id)(message); pending.delete(message.id) }
  }
  const send = (method, params = {}) => new Promise((resolveMessage) => {
    const id = nextId++; pending.set(id, resolveMessage); socket.send(JSON.stringify({ id, method, params }))
  })
  await send('Page.enable')
  await send('Runtime.enable')
  await send('Page.navigate', { url: `http://127.0.0.1:${pagePort}/` })
  let base64 = ''
  const deadline = Date.now() + 30000
  while (Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, 500))
    const result = await send('Runtime.evaluate', { expression: 'window.videoDone ? window.videoResult : ""', returnByValue: true })
    base64 = result.result?.result?.value || ''
    if (base64) break
  }
  socket.close()
  if (!base64) throw new Error('Video render timed out')
  await mkdir(join(root, 'public/assets/img/motion'), { recursive: true })
  await writeFile(output, Buffer.from(base64, 'base64'))
  console.log(`Created ${output} (${(Buffer.byteLength(base64, 'base64') / 1024 / 1024).toFixed(1)} MB)`)
} finally {
  browser.kill()
  server.close()
}
