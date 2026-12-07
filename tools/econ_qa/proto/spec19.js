function shares(L,r,T){ var h=0,sp=0,po=0; for(var i=0;i<=100;i++){ var s=0.2+0.4*i/100; if(s>=(r+1/T)*L)h++; else if(s>=r*L)sp++; else po++; } return [h,sp,po]; }
var L0=2.5,a=0.05,r0=0.03,T=20;
[0,5,10,15,20].forEach(function(t){ var L=L0*Math.pow(1+a,t); console.log('t',t,'L',L.toFixed(2),'r3%',shares(L,r0,T).join('/'),' r7%',shares(L,0.07,T).join('/'), ' r5%', shares(L,0.05,T).join('/')); });
