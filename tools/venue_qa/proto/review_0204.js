// Independent re-derivation for lessons 02 and 04 (reviewer). Seeds nothing, copies no lesson code.
const arcmin=(size,d)=>2*Math.atan(size/2/d)*180/Math.PI*60, R=Math.round;
console.log('angles 1.8 m (deg):',[3,60,140,190,42,8.5].map(d=>d+'m '+(arcmin(1.8,d)/60).toFixed(2)).join(' | '));
console.log('ball arcmin: 22cm@190',arcmin(.22,190).toFixed(2),'@150',arcmin(.22,150).toFixed(2),'@140',arcmin(.22,140).toFixed(2),'@202',arcmin(.22,202).toFixed(2),' 4arcmin reach: soccer',R(.22/Math.tan(4/60*Math.PI/180)),'bball',R(.24/Math.tan(4/60*Math.PI/180)),'puck',R(.0762/Math.tan(4/60*Math.PI/180)));
// rounded-rectangle area as bounding box minus corner cut-offs
const rr=(L,W,o)=>(L+2*o)*(W+2*o)-(4-Math.PI)*o*o, ring=(f,a,b)=>rr(...f,b)-rr(...f,a), per=(f,o)=>2*(f[0]+f[1])+2*Math.PI*o;
const soc=[105,68],bas=[28.65,15.24],ice=[60.96,25.91];
const seat=ring(soc,7,49)/41000; console.log('ring area',R(ring(soc,7,49)),'m2/seat',seat.toFixed(4));
// farthest distances by brute force over boundary points
function far(f,b){let m=0,c=0;for(let i=0;i<=20000;i++){const t=i/20000*Math.PI/2,x=f[0]/2+b*Math.cos(t),y=f[1]/2+b*Math.sin(t);m=Math.max(m,Math.hypot(x+f[0]/2,y+f[1]/2));c=Math.max(c,Math.hypot(x,y));}return [m.toFixed(1),c.toFixed(1)];}
function share(f,a,b,lim){ // polar/strip integration, 4 symmetric quadrants
  let tot=0,o=0;const n=400,H=(x,y,w)=>{tot+=w;if(Math.hypot(x+f[0]/2,y+f[1]/2)>lim)o+=w;};
  for(let i=0;i<n;i++){const d=a+(i+.5)*(b-a)/n,dd=(b-a)/n;for(let j=0;j<n;j++){const u=(j+.5)/n;H(u*f[0]/2,f[1]/2+d,dd*f[0]/2/n);H(f[0]/2+d,u*f[1]/2,dd*f[1]/2/n);const t=u*Math.PI/2;H(f[0]/2+d*Math.cos(t),f[1]/2+d*Math.sin(t),dd*d*Math.PI/2/n);}}
  return (100*o/tot).toFixed(1)+'%';}
for(const [n,f,a,b,k] of [['juve',soc,7,49,1],['80k',soc,7,77.1,1],['bas18k',bas,2,43.6,24/22],['ice18k',ice,2,35.1,7.62/22],['PhilArena',bas,2,84,24/22],['selftest190',soc,7,65,1]])
 console.log(n,'seats',R(ring(f,a,b)/seat),'far/centre',far(f,b).join('/'),'inner8',(100*ring(f,a,a+8)/ring(f,a,b)).toFixed(1),'outer8',(100*ring(f,b-8,b)/ring(f,a,b)).toFixed(1),'perim',R(per(f,a)),R(per(f,b)),'>150eq',share(f,a,b,150*k),'>190eq',share(f,a,b,190*k));
console.log('juve pts',Math.hypot(117,52.5).toFixed(1),Math.hypot(154,34).toFixed(1),Math.hypot(154,68).toFixed(1),' first-row goal/corner',Math.hypot(112,68).toFixed(1));
{let lo=7,hi=90;for(let i=0;i<50;i++){const m=(lo+hi)/2;ring(soc,7,m)/seat<80000?lo=m:hi=m}console.log('b for 80k',lo.toFixed(2));lo=2;hi=90;for(let i=0;i<50;i++){const m=(lo+hi)/2;ring(bas,2,m)/seat<55000?lo=m:hi=m}console.log('b for 55k bas',lo.toFixed(2),far(bas,lo));}
console.log('floor areas',R(28.65*15.24),R(60.96*25.91),105*68,(60.96*25.91/28.65/15.24).toFixed(2),(105*68/28.65/15.24).toFixed(2),(105*68/60.96/25.91).toFixed(2));
console.log('screen',(8.2/1.8).toFixed(2),(76/(8.2/1.8)).toFixed(1));
// ---- 04: rink in a basketball bowl. Exact clearance geometry via sampling on a different grid (midpoint 0.2 m, rink = union of rectangles + corner discs)
const DEP=25.2,T=.8;
const inBox=(x,y,f,o)=>{const dx=Math.max(0,Math.abs(x)-f[0]/2),dy=Math.max(0,Math.abs(y)-f[1]/2);return Math.hypot(dx,dy)<o;};
const nearIce=(x,y,g,r=8.5)=>{const dx=Math.max(0,Math.abs(x)-(ice[0]/2-r)),dy=Math.max(0,Math.abs(y)-(ice[1]/2-r));return Math.hypot(dx,dy)<r+g;};
function lost(s,gb,gi,dep=DEP){let n=0,h=.2;for(let x=-60;x<60;x+=h)for(let y=-25;y<25;y+=h){const X=x+h/2,Y=y+h/2;if(inBox(X,Y,bas,gb)||!inBox(X,Y,bas,gb+dep))continue;if(nearIce(X+s,Y,gi))n++;}return R(n*h*h/seat);}
const rows=(s,gb=2,gi=1)=>[1,-1].map(k=>{const a=bas[0]/2+gb,f=Math.max(a,ice[0]/2+gi+k*s);return ((a+DEP-f)/T).toFixed(2)});
for(const s of [0,4,7.6,9]) console.log('04 shift',s,'lost',lost(s,2,1),'rows NW/SE',rows(s).join('/'));
console.log('04 sensitivity gi 0..3:',[0,.5,1,1.5,2,3].map(g=>g+':'+lost(0,2,g)).join(' '),' gb 1..4:',[1,2,3,4].map(g=>g+':'+lost(0,g,1)).join(' '));
console.log('lower bowl seats',R(ring(bas,2,2+DEP)/seat),'ice bowl->bball side',((ice[1]/2+1)-bas[1]/2).toFixed(2),'end',((ice[0]/2+1)-bas[0]/2).toFixed(2),'soc',((34+7)-bas[1]/2).toFixed(2),((52.5+7)-bas[0]/2).toFixed(2));
console.log('overhang',((60.96-28.65)/2).toFixed(2),((25.91-15.24)/2).toFixed(2),'loss%',(1937/17732*100).toFixed(1),(1200/20917*100).toFixed(1),(852/18997*100).toFixed(1),'41x1937',41*1937);
console.log('loss vs bowl depth (shift 7.6):',[25.2,30,35].map(d=>d+':'+lost(7.6,2,1,d)).join(' '));
