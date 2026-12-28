import {spawn} from 'child_process';import fs from 'fs';
const dir=process.cwd().replaceAll('\\','/');
const ch=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--remote-debugging-port=9377','--user-data-dir='+dir+'/prof','--no-first-run','about:blank'],{stdio:'ignore'});
const w=ms=>new Promise(r=>setTimeout(r,ms));let t;
for(let i=0;i<50&&!t;i++){await w(200);try{t=(await(await fetch('http://127.0.0.1:9377/json')).json()).find(x=>x.type==='page')}catch{}}
const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const p={};
ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id)p[m.id](m.result);else if(m.method==='Runtime.exceptionThrown')console.log('ERREUR',m.params.exceptionDetails.text)};
const c=(method,params={})=>new Promise(r=>{p[++id]=r;ws.send(JSON.stringify({id,method,params}))});
const ev=async x=>(await c('Runtime.evaluate',{expression:x,returnByValue:true})).result.value;
const shot=async n=>fs.writeFileSync(n,Buffer.from((await c('Page.captureScreenshot',{format:'png'})).data,'base64'));
const click=async(x,y)=>{for(const type of['mousePressed','mouseReleased'])await c('Input.dispatchMouseEvent',{type,x,y,button:'left',clickCount:1})};
await c('Page.enable');await c('Runtime.enable');
for(const [n,W,H] of [['pc',1440,810],['mobile',390,844]]){
 await c('Emulation.setDeviceMetricsOverride',{width:W,height:H,deviceScaleFactor:1,mobile:W<500});
 await c('Page.navigate',{url:'file:///'+dir+'/apercu.html'});await w(2500);
 const X=`document.querySelector('.bandeau-piste').getBoundingClientRect().x`;const a=await ev(X);await w(1000);
 console.log(n,'defile',a,await ev(X),'debord',await ev('document.documentElement.scrollWidth-innerWidth'));
 const vis=`getComputedStyle(document.querySelector('.scene-menu')).display`;
 console.log(' ferme',await ev(vis));
 const b=await ev(`(()=>{const r=document.querySelector('.scene-points button').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`);
 await click(...b);await w(300);console.log(' ouvert',await ev(vis));;
 await click(W/2,H/2);await w(300);await shot(n+'.png');console.log(' clic dehors',await ev(vis));
 await click(...b);await w(200);await c('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape'});await w(200);console.log(' echap',await ev(vis));
 await ev('document.querySelectorAll(".scene-liste button")[4].click()');await w(1600);await shot(n+'2.png');console.log(' ordre',await ev('[...document.querySelectorAll(".scene-liste .intitule")].map(x=>x.innerText).join()'));
 await click(...b);await w(200);const l=await ev(`(()=>{const r=document.querySelectorAll('.scene-menu a')[1].getBoundingClientRect();return [r.x+20,r.y+20]})()`);await click(...l);await w(1200);console.log(' lien contact, defilement page',await ev('scrollY'),await ev(vis));
}
ws.close();ch.kill();
