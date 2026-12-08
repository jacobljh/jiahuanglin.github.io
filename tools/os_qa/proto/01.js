const OSL=require('../../../all_lessons/operating_systems/os_lab.js');
function progA(){ return `li r1, 10
li r0, 0
st r0, [64]
loop: ld r0, [64]
add r0, r1
st r0, [64]
addi r1, -1
sys 0
jnz r1, loop
ld r0, [64]
st r0, [66]
out r0
halt`; }
function progB(L, greedy){ return `li r3, 10
round: li r0, 9
li r2, 48
li r1, ${L}
fill: st r0, [r2]
addi r2, 1
addi r1, -1
jnz r1, fill
${greedy? 'spin: jmp spin' : 'sys 0'}
addi r3, -1
jnz r3, round
halt`; }
for (const g of [false,true]) for (const L of [4,8,16,17,18,20,24,32]) {
  const R=OSL.run({procs:[{name:'A',src:progA(),base:64,bound:64},{name:'B',src:progB(L,g),base:0,bound:64}],mode:'bare',owners:true,maxTicks:2000});
  const intoA=new Set(R.stats.writes.filter(w=>w.pid===1&&w.own===0).map(w=>w.pa)).size;
  console.log(g?'greedy':'polite','L',L,'A result',R.mem[66],'out',R.out.map(o=>o.v).join(','),'A state',R.procs[0].state,'A exec',R.procs[0].executed,'B exec',R.procs[1].executed,'bytes of A hit',intoA,'ticks',R.ticks);
}
