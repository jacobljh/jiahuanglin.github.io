// review r3: lesson 11 — check self-test numbers and the "几百 / 上万 / 几百万" data-need claim
function run(L,t1,t2,sd){var s=sd>>>0;function r(){s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;}
 var root=new Uint8Array(L),i;for(i=0;i<L;i++)root[i]=Math.floor(r()*4);
 function ev(src,t){var P=1-Math.exp(-4*t/3),o=new Uint8Array(L),j;for(j=0;j<L;j++)o[j]=r()<P?Math.floor(r()*4):src[j];return o;}
 var X=ev(root,t2),Y=ev(root,t2),S=[ev(X,t1),ev(X,t1),ev(Y,t1),ev(Y,t1)];var best=null,bv=2,a,b,k,v;
 for(a=0;a<4;a++)for(b=a+1;b<4;b++){k=0;for(i=0;i<L;i++)if(S[a][i]!==S[b][i])k++;v=k/L;if(v<bv-1e-12){bv=v;best=a+''+b;}}
 return best==='01'||best==='23';}
const jcD=p=>-0.75*Math.log(1-4*p/3), jcP=d=>0.75*(1-Math.exp(-4*d/3));
console.log('Q1 d=',jcD(0.6).toFixed(3),'t(My)=',(jcD(0.6)/0.02).toFixed(1),'naive',0.6/0.02);
console.log('Q2 fast p=',jcP(40),'slow p=',jcP(0.4).toFixed(4));
console.log('slope at .2',1/(1-4*.2/3),'at .7',1/(1-4*.7/3));
const t1s=[0.1,1,2], Ls={0.1:[200,500,1000],1:[5000,10000,50000],2:[100000,1000000,4000000]};
for(const t1 of t1s){for(const L of Ls[t1]){const n=L>=1e6?20:100;let ok=0;for(let k=1;k<=n;k++)if(run(L,t1,0.05,1000+k*31+7))ok++;console.log('t1',t1,'L',L,'ok',ok+'/'+n);}}
