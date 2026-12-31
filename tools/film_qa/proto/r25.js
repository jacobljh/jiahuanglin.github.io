// r25.js — hand check of the critical path, written independently of the page. minutes: recorded = makeup 420, take 8.5, no lights on 1917; rest estimates.
const T=(a,l,c,s,t,cl,mk,ld,w)=>Math.max(Math.max(a+l+Math.max(c,s),mk-ld,0)+w,cl)+t;
const show=(n,...v)=>{const [a,l,c,s,t,cl,mk,ld,w]=v,b=T(...v);console.log(n,'total',b,'makeup/2 saves',b-T(a,l,c,s,t,cl,mk/2,ld,w),'all prep/2 saves',b-T(a/2,l/2,c/2,s/2,t,cl,mk/2,ld,w/2));};
show('1917 sunny',10,0,20,6,8.5,180,20,0,30);show('1917 grey',10,0,20,6,8.5,0,20,0,30);
show('Elephant all wait',10,25,10,6,12,0,420,0,8);show('Elephant real',10,25,10,6,12,0,420,420,8);show('Elephant makeup 30',10,25,10,6,12,0,30,0,8);
show('Whiplash',0,0,3.4,2,4,0,0,0,1);show('1917 sunny, prep x2',20,0,40,12,8.5,180,40,0,60);
console.log('14h/100',14*60/100,'12h/65',720/65,'1000 min in h',1000/60,'2/13',2/13,'5:00-22:00 + 2h',19);
