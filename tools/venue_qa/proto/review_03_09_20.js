// Independent re-derivation for lessons 03, 09, 20 (reviewer; does not reuse lesson code)
const f=(x,d=2)=>x.toFixed(d);
console.log('== 03');
// Green Guide: C = D(N+R)/(D+T) - R  ->  N = (R+C)(D+T)/D - R
function rake(C,D0,n,T=.8,R0=2){let D=D0,R=R0,out=[[D,R,0]];for(let i=2;i<=n;i++){const N=(R+C)*(D+T)/D-R;R+=N;D+=T;out.push([D,R,N]);}return out;}
for(const [C,D] of [[.06,4.9],[.09,4.9],[.12,4.9],[.06,20],[.06,8.5]]){const r=rake(C,D,60),L=r[59];
  const o=r.findIndex(q=>q[2]/.8>Math.tan(35*Math.PI/180));
  console.log('C',C,'D',D,'top',f(L[1]),'x',f(L[0],1),'riser2',f(r[1][2],3),'last',f(L[2],3),'deg',f(Math.atan(L[2]/.8)*180/Math.PI,1),'first row >35deg',o<0?'-':o+1,
   'sightline deg row2/20/40/60',[1,19,39,59].map(i=>f(Math.atan(r[i][1]/r[i][0])*180/Math.PI,1)).join('/'));}
{const r=rake(.06,4.9,60),a=r[0],b=r[59],s=(b[1]-a[1])/(b[0]-a[0]),k=a[1]-s*a[0];
 const c=[];for(let i=1;i<60;i++){const y=q=>k+s*q;const x1=r[i-1][0],x2=r[i][0];c.push(y(x2)*x1/x2-y(x1));}
 console.log('straight slope',f(s,4),'step cm',f(s*80,1),'intercept',f(k,3),'hits 0 at x',f(-k/s,2),'deg',f(Math.atan(s)*180/Math.PI,1),'C mm row2,10,11,12,20,40,60',[2,10,11,12,20,40,60].map(i=>f(c[i-2]*1000,1)).join(' '),'bad',c.filter(v=>v<.06-1e-9).length,'first bad',c.findIndex(v=>v<.06-1e-9)+2);
 const h=.4;console.log('stand up 0.4 m: C loss mm row2,10,20,60',[2,10,20,60].map(i=>f(h*.8/r[i-1][0]*1000,1)).join(' '));}
for(const p of [[1.6,.8],[2.4,.8],[2,.75],[2,.85],[2,.9]]){const r=rake(.06,4.9,60,p[1],p[0]);console.log('sens R0,T',p,'top',f(r[59][1],1),'deg',f(Math.atan(r[59][2]/p[1])*180/Math.PI,1));}
console.log('34 m at 35deg rows',f(34/(.8*Math.tan(35*Math.PI/180)),1));
console.log('== 09');
const S=43184293,O=52280089,Tk=27197108,F=12034646,EC=46407761,M=54722184,A=7698411,I=21226391,P=12353074,n=157;
const tot=S+O+Tk+F,c=(tot-S-EC)/n,fx=M+A;
console.log({tot,evrev:tot-S,perEv:(tot-S)/n,costPer:EC/n,net:tot-S-EC,c,fx,day:fx/365,dayI:(fx+I)/365,fixI:fx+I,beNo:(fx+I)/c,beYes:(fx+I-S)/c,bePrin:(fx+I+P-S)/c,res0:n*c-fx-I,resS:n*c-fx-I+S,resP:n*c-fx-I+S-P,res292:292*c-fx-I,share:S/tot,NOI:tot-EC-fx,after:tot-EC-fx-I+1271420+513728,needPer:(fx+I)/n,ratio:(fx+I)/n/c,be20:(fx+I)/2e5});
console.log('types',12760000/55,1011000/25,-299000/44,(12760000/55)/(1011000/25),'debt share',511/934,'BB per show',125e6/91,'Allegiant avg',(1722823-80895)/39,'O2',2.9e6/239,'months',[14,12,8,9,18,13,15,21,15,11,8,13].reduce((a,b)=>a+b));
console.log('== 20');
const V={Sphere:[185.2,50,17600],O2:[163,138,20000],MSG:[126.3,65,21000],Kia:[63.2,36,17500],Coop:[62.5,50,23500],Cry:[23,13,19395]};
function norm(o){const k=Object.keys(o),m=k.map(q=>[o[q][0],o[q][0]/o[q][1],o[q][1],o[q][2]]);return Object.fromEntries(k.map((q,i)=>[q,m[i].map((x,j)=>{const col=m.map(r=>r[j]),lo=Math.min(...col);return (x-lo)/(Math.max(...col)-lo);})]));}
function rank(o,w,own={},e=0){const Z=norm(o),t=w.reduce((a,b)=>a+b,0)+e;return Object.keys(o).map(k=>[k,100*(Z[k].reduce((a,z,j)=>a+z*w[j],0)+e*((own[k]??5)/10))/t]).sort((a,b)=>b[1]-a[1]);}
const show=r=>r.map(q=>q[0]+' '+f(q[1],1)).join(', ');
const wo=(k,o=V)=>Object.fromEntries(Object.entries(o).filter(q=>q[0]!==k));
console.log('norm',JSON.stringify(norm(V),(k,v)=>typeof v==='number'?+v.toFixed(3):v));
for(const w of [[25,25,25,25],[20,10,50,20],[15,15,20,50],[25,25,25,60]])console.log(w.join('/'),show(rank(V,w)));
for(const k of ['Cry','Sphere','Kia','Coop'])console.log('equal, drop',k,show(rank(wo(k),[1,1,1,1])));
console.log('norm dropCry',JSON.stringify(norm(wo('Cry')),(k,v)=>typeof v==='number'?+v.toFixed(3):v));
for(const s of [5,6,7])console.log('popular MSG',s,show(rank(V,[30,0,0,0],{MSG:s},70)));
for(const s of [8,9,10])console.log('popular Sphere8 MSG',s,show(rank(V,[30,0,0,0],{MSG:s,Sphere:8},70)));
function simplex(o,m){const win={},worst={},cnt={};let N=0;for(const k in o){win[k]=0;worst[k]=0;cnt[k]=Array(7).fill(0);}
 const Z=norm(o),K=Object.keys(o);for(let a=0;a<=m;a++)for(let b=0;b<=m-a;b++)for(let d=0;d<=m-a-b;d++){const w=[a,b,d,m-a-b-d],s=K.map(k=>Z[k].reduce((q,z,j)=>q+z*w[j],0)/m),mx=Math.max(...s),t=s.filter(x=>mx-x<1e-9).length;N++;
 K.forEach((k,i)=>{if(mx-s[i]<1e-9)win[k]+=1/t;const r=1+s.filter(x=>x>s[i]+1e-9).length;cnt[k][r]++;worst[k]=Math.max(worst[k],r);});}
 return {N,win:Object.fromEntries(K.map(k=>[k,f(100*win[k]/N,1)+'% ('+win[k]+')'])),worst,cnt};}
console.log(JSON.stringify(simplex(V,20)));console.log('fine grid',JSON.stringify(simplex(V,60).win));console.log('dropCry',JSON.stringify(simplex(wo('Cry'),20).win));
const V2={...V,Sphere:[185.2,50,20000]},V3={...V,Coop:[62.5,50,20500]};
console.log('Sphere 20000:',show(rank(V2,[1,1,1,1])),'| dropCry',show(rank(wo('Cry',V2),[1,1,1,1])),JSON.stringify(simplex(V2,20).win));
console.log('Coop 20500:',show(rank(V3,[1,1,1,1])),'| cap50',show(rank(V3,[15,15,20,50])),JSON.stringify(simplex(V3,20).win));
