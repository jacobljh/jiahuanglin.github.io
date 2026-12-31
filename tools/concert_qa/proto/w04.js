// w04 hall. Seating = ellipse 110 x 80 m centred at x=25 (x: -30..80), seats on a 1 m grid, uniform; end stage occupies x -18..0, |y|<=12.
// end: seats with x<0 not sold (behind the stage). Runway from x=0 to L, 3 m wide + 1.5 m aisle each side, artist at its tip. Centre: stage 18x18 around x=25, 24x24 m unsold, all round sold.
function hall(mode,L){const cx=25,ax=mode==='end'?L:cx;let n=0,beh=0,near=0,d=[],far=0;for(let x=-29.5;x<80;x++)for(let y=-39.5;y<40;y++){if(((x-cx)/55)**2+(y/40)**2>1)continue;
 if(mode==='end'){if(x<0)continue;if(x<3)continue;if(L>0&&x<L+1.5&&Math.abs(y)<3)continue}else if(Math.abs(x-cx)<12&&Math.abs(y)<12)continue;
 const r=Math.hypot(x-ax,y);n++;d.push(r);if(r<=30)near++;if(mode==='end'&&L>0?x<ax:0)beh++;if(r>far)far=r}
 d.sort((a,b)=>a-b);return{n,med:d[n>>1].toFixed(1),near:(100*near/n).toFixed(1),beh:(100*beh/n).toFixed(1),far:far.toFixed(1)}}
module.exports={hall};
if(require.main===module){const b=hall('end',0);for(const [m,L] of [['end',0],['end',10],['end',15],['end',20],['end',30],['centre',0]]){const h=hall(m,L);const last=m==='end'?80-L:55;console.log(m,L,JSON.stringify(h),'last',last,'cm',(1.7/last*60).toFixed(2),'seats vs base',(100*(h.n/b.n-1)).toFixed(1))}}
