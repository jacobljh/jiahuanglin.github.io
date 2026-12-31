// 18: 100 of money per period. k = songs x; odds of money for 在场 = 1 * k^th (w0=.5); v = extra seats by doubles; l = licence share
const g=(k,th,v,l)=>{const w=k**th/(1+k**th),song=(1-w)/.5*100/k,seat=w/.5*100/(1+v),live=w*100/(1+v),dbl=w*100*v/(1+v),own=(1-w)*100/k;return{share:w*100,song,seat,ratio:seat/song,live,dbl,own,mine:live+dbl*l+own}};
for(const a of [[1,0,0,0],[10,0,0,0],[10,.2,0,0],[10,-.2,0,0],[10,0,1,0],[10,0,1,1],[10,0,1,.5],[100,0,0,0]]){const r=g(...a);console.log(a.join('/'),Object.entries(r).map(([k,v])=>k+' '+v.toFixed(1)).join(' | '))}
