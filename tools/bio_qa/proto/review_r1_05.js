// review r1: lesson 05 — fixed points and pulse thresholds, recomputed independently (RK4 dt=0.001 as a cross-check of the widget's Euler dt=0.01)
var K=0.5;function f(x,b,n){return b*Math.pow(x,n)/(Math.pow(K,n)+Math.pow(x,n))-x;}
function roots(b,n){var r=[],p=1e-9,pv=f(p,b,n);for(var i=1;i<=200000;i++){var x=i*3/200000,v=f(x,b,n);if(pv*v<0)r.push(+x.toFixed(4));pv=v;}return r;}
console.log('b1 n4',roots(1,4),' b0.8 n4',roots(0.8,4),' b1 n1',roots(1,1),' b0.4 n1',roots(0.4,1));
function run(b,n,A,tau,dt){var x=0,t=0,pk=0;function g(x,t){return (t>=2&&t<2+tau?A:0)+f(x,b,n);}while(t<40-1e-12){var k1=g(x,t),k2=g(x+dt/2*k1,t+dt/2),k3=g(x+dt/2*k2,t+dt/2),k4=g(x+dt*k3,t+dt);x+=dt/6*(k1+2*k2+2*k3+k4);t+=dt;if(t<2+tau&&x>pk)pk=x;}return {x:x,pk:pk};}
function thr(tau){var a=0,c=5;if(run(1,4,5,tau,0.001).x<0.5)return Infinity;for(var k=0;k<30;k++){var m=(a+c)/2;if(run(1,4,m,tau,0.001).x>0.5)c=m;else a=m;}return c;}
[2,1,0.3,0.1].forEach(function(t){var h=thr(t);console.log('tau',t,'min A',h===Infinity?'>5':h.toFixed(3),' A*tau',h===Infinity?'-':(h*t).toFixed(2));});
console.log('peaks: A0.5 tau2',run(1,4,0.5,2,0.001).pk.toFixed(2),' A0.2',run(1,4,0.2,2,0.001).pk.toFixed(2),' tau0.3',run(1,4,0.5,0.3,0.001).pk.toFixed(2),' n1 b0.4',run(0.4,1,0.5,2,0.001).pk.toFixed(2));
