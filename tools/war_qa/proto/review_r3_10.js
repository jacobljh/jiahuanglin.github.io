// review r3, lesson 10: 04's clamped commitment algebra with Δ = p·d·(1−g), floor σ.
var p=.4,c=.1;
function civ(d,g,s,del){del=del||.9;var D=p*d*(1-g),W=(p-c)/(1-del),F=Math.max(s,Math.max(0,p-D-c)),V=1+del*F/(1-del);
 return {D:+D.toFixed(4),W:+W.toFixed(3),F:+F.toFixed(4),V:+V.toFixed(3),deal:V>=W-1e-12};}
var Ds=(1-.9)*(1-p+c)/.9,Fs=((p-c)-(1-.9))/.9;console.log('Δ*',Ds.toFixed(4),'F*',Fs.toFixed(4),'d*',(Ds/p).toFixed(3),'g needed d=1',(1-Ds/p).toFixed(3));
[[1,0,0],[.1,0,0],[1,.9,0],[1,0,.3],[1,.8,0],[.5,0,0],[.5,.62,0],[.5,.6,0],[1,0,.2],[1,0,.23]].forEach(a=>console.log(a.join(','),JSON.stringify(civ(a[0],a[1],a[2]))));
var D8=(1-.8)*(1-p+c)/.8;console.log('δ=.8 Δ*',D8.toFixed(4),'d*',(D8/p).toFixed(4),'g needed d=.5',(1-Ds/.2).toFixed(4));
