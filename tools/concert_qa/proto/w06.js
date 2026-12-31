// w06: main array at 0, delay tower at x m, listener d m behind it, tower delay T ms, tower trim g dB (vs main, both referred to 1 m)
const C=343,log=Math.log10;
function m(x,d,T,g){const gap=T-x/C*1000, L=20*log((x+d)/d)+g, add=10*log(1+10**(L/10)), first=Math.min((x+d)/C*1000,T+d/C*1000);return{gap,L,add,first,v:verdict(gap,L)}}
function verdict(gap,L){ if(L<-10)return'塔太轻，等于没开';
 if(gap<-50)return'两声：塔先，台后'; if(gap<0)return'一声，来自塔'; if(gap<1)return'一声，悬在台和塔之间';
 if(gap>100)return'两声：音乐也听得出'; if(gap>50)return'两声：说话先听出来'; if(L>10)return'一声，被塔抢走'; if(gap>30)return'快要分成两声'; return'一声，来自台上'}
const S=(...a)=>{const r=m(...a);console.log(a.join('/'),r.gap.toFixed(1)+'ms',r.L.toFixed(1)+'dB','+'+r.add.toFixed(1),r.first.toFixed(0)+'ms',r.v)};
S(50,10,0,-8);S(50,10,146,-8);S(50,10,161,-8);S(50,10,161,0);S(50,10,230,-8);S(50,5,161,-8);S(50,30,161,-8);S(50,30,161,0);S(70,10,161,-8);
console.log('dist dB re 10 m',[20,40,80,122,183].map(d=>d+':'+(20*log(d/10)).toFixed(1)).join(' '),'energy 18.1dB',10**1.806);
for(const [t,c] of [[10,337.4],[20,343.3],[30,349.1]])console.log(t+'C',[60.96,121.92,182.88,80].map(d=>(d/c*1000).toFixed(1)).join(' '));
console.log('air 8k 80m',.08*104,'183m',.183*104,'1k',.183*4.66,'one beat 120bpm m',.5*343);
console.log('hung 12m: front10',20*log(Math.hypot(80,10.8)/Math.hypot(10,10.8)));
