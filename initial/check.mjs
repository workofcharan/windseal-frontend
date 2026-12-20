import {spawn} from 'node:child_process'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const browser=spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',['--headless','--no-first-run','--disable-gpu','--user-data-dir='+resolve('.testedge2'),'--remote-debugging-port=9642','about:blank'],{windowsHide:true})
browser.stderr.on("data",d=>console.log(String(d).slice(0,120)))
try{
let tab
for(let i=0;i<40&&!tab;i++){await new Promise(r=>setTimeout(r,250));try{tab=(await (await fetch('http://127.0.0.1:9642/json')).json()).find(t=>t.type==='page')}catch{}}
let ws=new WebSocket(tab.webSocketDebuggerUrl),id=0
await new Promise(r=>ws.onopen=r)
function call(method,params={}){return new Promise(r=>{ws.onmessage=e=>{let m=JSON.parse(e.data);if(m.id===id)r(m.result)};ws.send(JSON.stringify({id:++id,method,params}))})}
async function run(expression){let v=await call('Runtime.evaluate',{expression,returnByValue:true});console.log(v.exceptionDetails?.exception.description||v.result.value)}
await call('Page.navigate',{url:pathToFileURL(resolve('index.html')).href})
await new Promise(r=>setTimeout(r,800))
for(let width of [1440,390]){
await call('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:false})
await run(`pages.map((n,i)=>{page=i;tab=0;render();let bad=[...document.querySelectorAll('[onclick],[onchange],[oninput],[onsubmit]')].filter(el=>[...el.attributes].some(a=>a.name.startsWith('on')&&!el[a.name]));return [n,document.body.scrollWidth,bad.length,$('section').innerText.length]})`)
}
await run(`[1,2,3,4,5,6,10].map(i=>{page=i;render();edit(i);document.querySelectorAll('dialog input').forEach(el=>{if(!el.value)el.value=el.type==='email'?'test@test.com':'Test'});$('dialog form').requestSubmit();return db[i][0][0]})`)
await call('Browser.close')
}finally{browser.kill()}

