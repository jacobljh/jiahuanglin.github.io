// layout probe: re-run the page's scripts in a vm with a recording 2D context at a given canvas width
const fs=require('fs'), vm=require('vm'), path=require('path');
/* layout_probe.js — geometric layout check for a lesson widget (no browser): re-runs the page scripts with a
 * recording 2D context at a given canvas width and reports drawing outside the canvas and overlapping text.
 *   node tools/vision_qa/engine_tests/layout_probe.js <page.html> <width> [en|zh] [JSON list of [id, value] to set]
 * Text width is estimated at 0.6 em per character, so it errs on the side of reporting overlaps. */
const file=process.argv[2], W=+process.argv[3]||640;
const html=fs.readFileSync(file,'utf8'), dir=path.dirname(file);
const els={}; const re=/<(input|select|canvas|span|div|button)\b([^>]*)>/g; let m;
while((m=re.exec(html))){const id=/id="([^"]+)"/.exec(m[2]); if(!id)continue; const v=/value="([^"]*)"/.exec(m[2]); let val=v?v[1]:'';
 if(m[1]==='select'){const sm=new RegExp('<select[^>]*id="'+id[1]+'"[^>]*>([\\s\\S]*?)</select>').exec(html); const sel=/<option value="([^"]*)" selected/.exec(sm[1])||/<option value="([^"]*)"/.exec(sm[1]); val=sel[1];}
 els[id[1]]={id:id[1],tag:m[1],value:val,checked:/checked/.test(m[2]),textContent:'',style:{},listeners:{},addEventListener(t,f){(this.listeners[t]=this.listeners[t]||[]).push(f);},classList:{contains:()=>false,add(){},remove(){},toggle(){}},getAttribute:()=>null};}
let ops=[], CSSH=0; const tx={a:1}; let font='10px';
function ctx(){ const st=[]; let tr=1; const c={ canvas:null, set font(f){font=f;}, get font(){return font;}, textAlign:'left', textBaseline:'alphabetic',
 setTransform(a){tr=a;}, save(){st.push([c.textAlign,c.textBaseline,font]);}, restore(){const s=st.pop(); if(s){c.textAlign=s[0];c.textBaseline=s[1];font=s[2];}},
 clearRect(){}, fillRect(x,y,w,h){ops.push(['rect',x,y,w,h]);}, strokeRect(x,y,w,h){ops.push(['rect',x,y,w,h]);},
 measureText(s){const px=parseFloat(font)||10; return {width:String(s).length*px*0.6};},
 fillText(s,x,y){const px=parseFloat(font)||10, w=String(s).length*px*0.6; let x0=c.textAlign==='center'?x-w/2:c.textAlign==='right'?x-w:x; let y0=c.textBaseline==='top'?y:c.textBaseline==='middle'?y-px/2:y-px*0.8; ops.push(['text',x0,y0,w,px,String(s)]);},
 drawImage(img,x,y,w,h){ops.push(['img',x,y,w,h]);}, createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)};}, putImageData(){},
 beginPath(){}, moveTo(x,y){ops.push(['pt',x,y]);}, lineTo(x,y){ops.push(['pt',x,y]);}, stroke(){}, fill(){}, arc(x,y){ops.push(['pt',x,y]);}, setLineDash(){}, closePath(){} };
 return new Proxy(c,{get:(t,k)=>k in t?t[k]:(()=>{}), set:(t,k,v)=>{t[k]=v;return true;}}); }
const cv=els[Object.keys(els).find(k=>/-canvas$/.test(k))]; const C=ctx();
Object.assign(cv,{clientWidth:W, width:0,height:0, getContext:()=>C, getBoundingClientRect:()=>({left:0,top:0})}); Object.defineProperty(cv,'clientHeight',{get(){return parseFloat(cv.style.height)||300;}});
const doc={getElementById:id=>els[id]||null, querySelector:()=>null, querySelectorAll:()=>[], createElement:()=>({getContext:()=>ctx(),width:0,height:0}), body:{classList:{contains:()=>process.argv[4]==='zh'}}};
const win={document:doc,devicePixelRatio:2,addEventListener(){},setTimeout:f=>f(),console};
win.window=win; const context=vm.createContext(win);
const sre=/<script\b([^>]*)>([\s\S]*?)<\/script>/g; let sm;
while((sm=sre.exec(html))){const src=/src="([^"]+)"/.exec(sm[1]); if(src&&/assets/.test(src[1]))continue; const code=src?fs.readFileSync(path.join(dir,src[1]),'utf8'):sm[2]; if(/cvLang/.test(code))continue; vm.runInContext(code,context);}
function check(tag){ const H=parseFloat(cv.style.height); let bad=[]; const texts=ops.filter(o=>o[0]==='text');
 ops.forEach(o=>{ if(o[0]==='pt'){ if(o[1]<-1||o[1]>W+1||o[2]<-1||o[2]>H+1) bad.push('pt out '+o.slice(1).map(v=>Math.round(v)).join(',')); return;}
   const [k,x,y,w,h]=o; if(x<-1||y<-1||x+w>W+1||y+h>H+1) bad.push(k+' out of bounds '+[x,y,w,h].map(v=>Math.round(v)).join(',')+(o[5]?' "'+o[5]+'"':'')); });
 for(let i=0;i<texts.length;i++)for(let j=i+1;j<texts.length;j++){const a=texts[i],b=texts[j]; if(a[1]<b[1]+b[3]&&b[1]<a[1]+a[3]&&a[2]<b[2]+b[4]&&b[2]<a[2]+a[4]) { if(!(/^\d+$/.test(a[5])&&/^\d+$/.test(b[5]))) bad.push('text overlap "'+a[5]+'"@'+a.slice(1,5).map(Math.round)+' / "'+b[5]+'"@'+b.slice(1,5).map(Math.round)); }}
 console.log(tag,'W',W,'H',H,'ops',ops.length, bad.length?'\n  '+[...new Set(bad)].slice(0,12).join('\n  '):'clean'); }
check('open');
const fire=(id,v)=>{const e=els[id]; if(typeof v==='boolean') e.checked=v; else e.value=String(v); ops=[]; (e.listeners.input||e.listeners.change||[]).forEach(f=>f({target:e}));};
for (const [id,v] of JSON.parse(process.argv[5]||'[]')) { fire(id,v); check(id+'='+v); }
