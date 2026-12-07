// review r3: lesson 14 — widget numbers in prose + self-test
var need=M=>70*Math.pow(M,0.75), cnt=(npp,e,n,M)=>npp*Math.pow(e,n-1)/need(M);
console.log('n3 M50 e10/20/5',cnt(1e6,.1,3,50).toFixed(2),cnt(1e6,.2,3,50).toFixed(2),cnt(1e6,.05,3,50).toFixed(2),'n4',cnt(1e6,.1,4,50).toFixed(3));
console.log('M200 n3/n4',cnt(1e6,.1,3,200).toFixed(3),cnt(1e6,.1,4,200).toFixed(3),'land',(1/cnt(1e6,.1,4,200)).toFixed(2));
console.log('2^.75',Math.pow(2,.75).toFixed(3),'(1/4)^.25',Math.pow(.25,.25).toFixed(3),'4^.75',Math.pow(4,.75).toFixed(3));
console.log('Q1',Math.pow(10,2),'Q2',(cnt(1e6,.1,3,50)/Math.pow(2,.75)).toFixed(2),cnt(1e6,.1,3,100).toFixed(2));
console.log('L5',[.05,.1,.2].map(e=>(Math.pow(e,4)*100).toPrecision(2)+'%'),'BarOn',450/550,2/550,0.16/0.007);
