const SV = require('../../../../all_lessons/synthetic_vision_new/street.js');
const C=SV.CAM,W=C.W,H=C.H,HW=W*H;
// contrast of the pedestrian region against a ring around it (euclidean RGB distance of mean colours, DN units 0..1)
function stats(pipe,n,seed0){
  const out=[]; const set=SV.makeSet(pipe,n,seed0,{ped:true,mode:'open'});
  for(const s of set){
    let pm=[0,0,0],pn=0, rm=[0,0,0],rn=0;
    // dilate mask by 3px
    const near=new Uint8Array(HW); for(let j=0;j<H;j++)for(let i=0;i<W;i++) if(s.cov[j*W+i]>0.5){ for(let dj=-3;dj<=3;dj++)for(let di=-3;di<=3;di++){const a=i+di,b=j+dj; if(a>=0&&a<W&&b>=0&&b<H) near[b*W+a]=1;} }
    for(let j=0;j<H;j++)for(let i=0;i<W;i++){ const q=j*W+i; if(s.cov[q]>0.5){ for(let c=0;c<3;c++) pm[c]+=s.x[c*HW+q]; pn++; } else if(near[q]){ for(let c=0;c<3;c++) rm[c]+=s.x[c*HW+q]; rn++; } }
    if(pn<3||rn<3) continue; let d=0; for(let c=0;c<3;c++){ const a=pm[c]/pn-rm[c]/rn; d+=a*a; } out.push(Math.sqrt(d));
  }
  out.sort((a,b)=>a-b); const q=p=>out[Math.floor(p*out.length)].toFixed(3);
  console.log(pipe.name,'n',out.length,'contrast quantiles 5%',q(0.05),'10%',q(0.10),'25%',q(0.25),'50%',q(0.5),'75%',q(0.75));
  const frac=t=>(out.filter(v=>v<t).length/out.length).toFixed(2); console.log('  frac < .04',frac(0.04),' <.08',frac(0.08),' <.15',frac(0.15));
}
stats(SV.REAL,800,1); stats(SV.SIM0,400,1);
