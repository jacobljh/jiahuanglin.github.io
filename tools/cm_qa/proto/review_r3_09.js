// review_r3_09.js — reviewer r3: independent n-gram surprisal check for 09 + self-check numbers.
var C=['我 在 咖啡 里 加 了 奶 和 糖','你 在 茶 里 加 了 奶 和 糖','阿明 在 咖啡 里 加 了 糖','我 在 粥 里 加 了 盐','我 在 汤 里 加 了 盐 和 葱','我 洗 了 衣服 和 袜子','我 买 了 鞋 和 袜子','我 在 抽屉 里 找 到 了 袜子','咖啡 里 加 了 奶','我 喝 了 咖啡','我 喝 了 茶','奶 和 糖 都 加 了','我 在 面 里 加 了 葱 和 盐','我 在 咖啡 里 加 了 奶'].map(function(s){return ('<s> '+s+' </s>').split(' ');});
function sc(k,a,end){var cnt={},ctx={},V=new Set();C.forEach(function(w){for(var i=1;i<w.length;i++){V.add(w[i]);var c=w.slice(Math.max(0,i-k),i).join(' ');cnt[c+'|'+w[i]]=(cnt[c+'|'+w[i]]||0)+1;ctx[c]=(ctx[c]||0)+1;}});
 var n=V.size+1,t=('<s> 我 在 咖啡 里 加 了 奶 和 '+end).split(' '),S=[];for(var i=1;i<t.length;i++){var c=t.slice(Math.max(0,i-k),i).join(' ');S.push(-Math.log2(((cnt[c+'|'+t[i]]||0)+a)/((ctx[c]||0)+a*n)));}
 var m=S.reduce(function(x,y){return x+y;},0)/S.length;return {last:S[S.length-1],mean:m,ppl:Math.pow(2,m)};}
[0,1,2].forEach(function(k){['糖','袜子','盐'].forEach(function(e){var r=sc(k,.1,e);console.log('k',k,e,r.last.toFixed(2),r.mean.toFixed(2),r.ppl.toFixed(2));});});
console.log('Q1',-Math.log2(1/8),-Math.log2(1/64),' Q3 log2(2.19)=',Math.log2(2.19).toFixed(3),' 175/1.3=',(175/1.3).toFixed(1));
