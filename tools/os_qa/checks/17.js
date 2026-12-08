// checks/17.js — every number lesson 17 quotes. Run: node tools/os_qa/checks/17.js
const OSL = require('../../../all_lessons/operating_systems/os_lab.js');

// ---- 1. a toy guest kernel on M-16 ----
// It keeps a count in memory and, like a kernel, masks interrupts around each update; at the end it drives the device.
const GUEST = 'li r0, 0\nli r1, 30\nloop: addi r0, 1\ncli\nst r0, [0]\nsti\naddi r1, -1\njnz r1, loop\nout r0\nhalt';
const code = OSL.asm(GUEST).code;
// (a) on the bare machine it owns everything: count instructions and the privileged ones
const bare = OSL.run({ procs: [{ name: 'guest', code }], mode: 'bare', maxTicks: 1000 });
let steps = 0, priv = 0; const PRIV = ['cli', 'sti', 'out'];
bare.trace.forEach(e => { if (e.kind === 'exec') { steps++; if (PRIV.includes(e.op)) priv++; } });
console.log('bare: ticks', bare.ticks, '| instructions', steps, '| privileged', priv, '(cli', bare.trace.filter(e => e.op === 'cli').length, 'sti', bare.trace.filter(e => e.op === 'sti').length, 'out', bare.trace.filter(e => e.op === 'out').length, ') =', (100 * priv / steps).toFixed(1) + '% | output', JSON.stringify(bare.out.map(o => o.v)), '| mem[0]', bare.mem[0]);
// (b) deprivileged: the same code in user mode under protected M-16 (no hypervisor yet)
const dep = OSL.run({ procs: [{ name: 'guest', code, base: 0, bound: 64 }], mode: 'protected', quantum: 8, maxTicks: 1000 });
const k = dep.trace.find(e => e.kind === 'kill');
const userBefore = dep.procs[0].executed; // the trapping cli is in the trace but did not execute (reviewer fix: was 4, counting it)
console.log('deprivileged: killed at tick', k && k.t, 'reason "' + (k && k.why) + '" | guest instructions executed before the trap', userBefore, '| output', JSON.stringify(dep.out.map(o => o.v)));
// (c) trap-and-emulate, modelled inline: each privileged instruction traps and costs T ticks of hypervisor work
function emulate(T) {
  let vIF = 1, t = 0, out = [], exits = 0;            // the hypervisor's copy of the guest's interrupt flag and device
  bare.trace.forEach(e => {
    if (e.kind !== 'exec') return;
    t += 1;
    if (e.op === 'cli') { vIF = 0; t += T; exits++; }
    else if (e.op === 'sti') { vIF = 1; t += T; exits++; }
    else if (e.op === 'out') { out.push(bare.out[0].v); t += T; exits++; }
  });
  return { t, exits, out, slowdown: t / steps, vIF };
}
for (const T of [10, 100, 1000]) { const E = emulate(T); console.log('emulated, trap cost', T, 'ticks (illustrative): total', E.t, 'ticks, exits', E.exits, ', slowdown', E.slowdown.toFixed(2) + 'x, virtual output', JSON.stringify(E.out)); }

// ---- 2. the trap-and-emulate model 1 + s*T ----
for (const s of [1e-4, 1e-3, 1e-2]) console.log('sensitive fraction', s, '| T 100 ->', (1 + s * 100).toFixed(2) + 'x | T 1000 ->', (1 + s * 1000).toFixed(2) + 'x');
console.log('widget default s 1e-3, T 1000 ->', (1 + 1e-3 * 1000).toFixed(2) + 'x');

// ---- 3. nested paging: the 2D walk ----
const walk = (n, m) => m ? n * m + n + m : n;
for (const [n, m] of [[4, 0], [4, 4], [5, 5], [4, 3], [3, 3], [2, 2], [1, 1]]) console.log('guest', n, 'host', m, '-> references per TLB miss', walk(n, m), m ? '(' + (walk(n, m) / n).toFixed(2) + 'x native ' + n + ')' : '');
console.log('grid cells (n+1)(m+1)-1 for 4,4:', 5 * 5 - 1);
for (const h of [0.95, 0.99, 0.999]) console.log('TLB hit', h, '| refs per access native', (1 + (1 - h) * 4).toFixed(3), '| nested 4+4', (1 + (1 - h) * 24).toFixed(3), '| nested with 2 MiB host pages (4+3)', (1 + (1 - h) * walk(4, 3)).toFixed(3), '| 2 MiB both (3+3)', (1 + (1 - h) * walk(3, 3)).toFixed(3));
console.log('extra refs per access at 99%: native', ((1 - 0.99) * 4).toFixed(2), 'nested', ((1 - 0.99) * 24).toFixed(2), '-> ratio', (0.24 / 0.04).toFixed(0));

// ---- 4. containers: namespace count ----
const NS = ['cgroup', 'ipc', 'network', 'mount', 'pid', 'time', 'user', 'uts'];
console.log('namespace types:', NS.length);
// timing
let t0 = process.hrtime.bigint(); for (let i = 0; i < 1000; i++) { emulate(1 + i); walk(1 + i % 5, i % 6); }
console.log('1000 widget updates:', (Number(process.hrtime.bigint() - t0) / 1e6).toFixed(1), 'ms');
