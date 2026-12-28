// Teste le formulaire : "e/public_html" (copie de b/dist), PHP dans "dlphp", "nom.php" qui fixe SERVER_NAME, boîte mail factice.
import {spawn} from 'child_process';import net from 'net';import fs from 'fs';
const D=process.cwd().replaceAll('\\','/'),w=ms=>new Promise(r=>setTimeout(r,ms)),kids=[],run=(f,a,o={})=>{const k=spawn(f,a,{stdio:'ignore',...o});kids.push(k);return k};
const mails=[],from=[];const smtp=net.createServer(s=>{let d=false,b='';s.on('error',()=>{});s.write('220 t\r\n');s.on('data',x=>{b+=x;for(;;){if(d){const i=b.indexOf('\r\n.\r\n');if(i<0)return;mails.push(b.slice(0,i));b=b.slice(i+5);d=false;s.write('250 ok\r\n');continue}const i=b.indexOf('\r\n');if(i<0)return;const l=b.slice(0,i);b=b.slice(i+2);if(/^MAIL/i.test(l))from.push(l);if(/^DATA/i.test(l)){d=true;s.write('354 go\r\n')}else if(/^QUIT/i.test(l)){s.end('221 b\r\n');return}else s.write('250 ok\r\n')}})}).listen(2525,'127.0.0.1');
const php=()=>run(D+'/dlphp/php.exe',['-n','-d','extension_dir='+D+'/dlphp/ext','-d','extension=pdo_sqlite','-d','extension=mbstring','-d','extension=openssl','-d','SMTP=127.0.0.1','-d','smtp_port=2525','-d','log_errors=1','-d','error_log='+D+'/php.log','-d','auto_prepend_file='+D+'/nom.php','-S','localhost:8099','-t','e/public_html']);
try{
php();await w(1000);
const B='http://localhost:8099',ok={nom:'Aïcha Koné',email:'aicha@exemple.com',organisation:'',objet:'Création d’un site',message:'Bonjour, j’ai un projet à vous présenter.\nMerci !'};
const post=async(n,b,h={'Content-Type':'application/json'})=>{const r=await fetch(B+'/contact.php',{method:'POST',headers:h,body:JSON.stringify(b)});console.log(n,r.status,await r.text(),'mails',mails.length)};
await post('text/plain',ok,{'Content-Type':'text/plain'});await post('piege',{...ok,site_web:'x'});await post('email faux',{...ok,email:'a@b'});
run('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--remote-debugging-port=9378','--user-data-dir='+D+'/prof2','--no-first-run','about:blank']);
let t;for(let i=0;i<50&&!t;i++){await w(200);try{t=(await(await fetch('http://127.0.0.1:9378/json')).json()).find(x=>x.type==='page')}catch{}}
const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const p={};ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id)p[m.id](m.result)};
const c=(method,params={})=>new Promise(r=>{p[++id]=r;ws.send(JSON.stringify({id,method,params}))}),ev=async x=>(await c('Runtime.evaluate',{expression:x,returnByValue:true})).result.value;
await c('Page.navigate',{url:B+'/'});await w(4000);await ev('localStorage.clear()');
for(const [k,v] of Object.entries({nom:ok.nom,email:ok.email,objet:ok.objet,message:ok.message})){await ev(`document.getElementById('${k}').focus()`);await c('Input.insertText',{text:v})}
await ev(`document.querySelector('#contact form button').click()`);await w(2500);
console.log('navigateur :',await ev(`document.querySelector('#contact [role=status],#contact [role=alert]')?.innerText`));
console.log(from[0]);console.log(Buffer.from(mails[0]??'','utf8').toString());
await post('injection',{...ok,objet:"x\r\nBcc: pirate@exemple.com",nom:"a'); DROP TABLE messages;--"});console.log('Bcc ?',/^Bcc:/mi.test(mails.at(-1)));
for(let i=3;i<=6;i++)await post('envoi '+i,ok);
console.log('dossier',fs.readdirSync('e/messages-recus'),fs.readFileSync('e/messages-recus/messages.txt','utf8').split('=====').length>>1,'messages dans le texte');
smtp.close();fs.rmSync('e/messages-recus/messages.sqlite');await post('mail en panne',ok);
}catch(e){console.log(e)}finally{kids.forEach(k=>k.kill());process.exit()}
