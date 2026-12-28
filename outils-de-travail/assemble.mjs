import fs from 'fs';
const d='b/sortie/';let h=fs.readFileSync(d+'index.html','utf8');
const js=fs.readFileSync(d+h.match(/src="\/(.*?\.js)"/)[1],'utf8').replace(/<\/script/gi,'<\\/script');
const css=fs.readFileSync(d+h.match(/href="\/(.*?\.css)"/)[1],'utf8');
h=h.replace(/\s*<script type="module".*?<\/script>/,'').replace(/<link rel="stylesheet".*?>/,()=>`<style>${css}</style>`).replace('</body>',()=>`<script type="module">${js}</script>\n</body>`);
fs.writeFileSync('apercu.html',h);
