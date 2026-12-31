// w14: 每年第一次来到门口的人 = N×p；每人前后来 2×(1+e) 周（e = 十次里破例几次），每周来一次；稳态每周 S = N p/52 × 2(1+e)
const f=(N,p,e)=>{const Y=N*p,a=Y/52,L=2*(1+e),S=a*L;return{Y,L,S:S.toFixed(2),P:(1-Math.exp(-S/7)).toFixed(3)}};
for(const [N,p,e] of [[1e7,1e-5,0],[1e7,1e-5,1],[1e7,1e-5,5],[1e7,1e-6,0],[1e5,1e-5,0],[1e8,1e-5,0],[2e7,1e-5,0]])console.log(N,p,e,f(N,p,e));
// fade from e=5 steady state to new e
for(const e of [0,1,3]){const a=1e7*1e-5/52;let s=a*12;const o=[];for(let t=0;t<=26;t++){o.push(s.toFixed(1));s=a+s*(1-1/(2*(1+e)))}console.log('fade',e,o.join(' '))}
