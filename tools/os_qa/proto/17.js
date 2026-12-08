// proto/17.js — lesson 17: trap-and-emulate overhead, nested (2D) page walks, and what a container shares.
// Trap-and-emulate: fraction s of guest instructions are sensitive and trap; each trap costs T instructions of hypervisor work.
for (const s of [1e-4, 1e-3, 1e-2]) for (const T of [100, 1000]) console.log('sensitive fraction', s, 'trap cost', T, '-> slowdown', (1 + s * T).toFixed(2) + 'x');
// 2D walk: guest n levels, host m levels: n*m + n + m references (Bhargava et al., ASPLOS 2008)
for (const [n, m] of [[4, 4], [5, 5], [4, 0], [2, 2]]) console.log('guest', n, 'host', m, '-> references per TLB miss', m ? n * m + n + m : n);
// average memory references per access with TLB hit rate h: 1 + (1-h)*walk
for (const h of [0.99, 0.999]) console.log('TLB hit', h, 'native', (1 + (1 - h) * 4).toFixed(3), 'nested', (1 + (1 - h) * 24).toFixed(3));
// toy: run the lesson-02 kernel as a guest: count its privileged instructions that would trap
const OSL = require('../../../all_lessons/operating_systems/os_lab.js');
const guestKernel = 'li r0, 0\nli r1, 30\nloop: addi r0, 1\ncli\nst r0, [0]\nsti\naddi r1, -1\njnz r1, loop\nout r0\nhalt';
const g = OSL.asm(guestKernel).code; let priv = 0, steps = 0;
const R = OSL.run({ procs: [{ code: g }], mode: 'bare', maxTicks: 1000 });
R.trace.forEach(e => { if (e.kind === 'exec') { steps++; if (['cli', 'sti', 'out'].includes(e.op)) priv++; } });
console.log('toy guest kernel: instructions', steps, 'privileged (would trap)', priv, '->', (100 * priv / steps).toFixed(1) + '%');
