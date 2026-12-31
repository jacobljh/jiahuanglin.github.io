// Independent re-check of lesson 27 (reviewer; written before reading proto/w27.js)
var G=6.6743e-11,MS=1.98841e30,RS=6.957e8,AU=1.495979e11,RE=6.371e6,ME=5.972e24,MJ=1.898e27,RJ=7.1492e7,RJm=6.9911e7,D=86400,PC=3.0857e16,h=6.62607e-34,c=2.99792458e8,k=1.380649e-23,u=1.66054e-27,L=3.828e26,TS=5772;
function p(n,v){console.log(n,v);}
p('reflect J',Math.pow(RJ/(2*5.2*AU),2)); p('reflect E',Math.pow(RE/(2*AU),2));
var vJ=Math.sqrt(G*MS/(5.2*AU)); p('vJ, MS/MJ, K',[vJ,MS/MJ,vJ*MJ/MS,vJ*MJ/MS*3.6]); p('K earth',Math.sqrt(G*MS/AU)*ME/MS);
function orb(P,M){var T=P*D,a=Math.pow(G*M*MS*T*T/(4*Math.PI*Math.PI),1/3);return {a:a,v:2*Math.PI*a/T};}
var o=orb(4.2308,1),m=MS*55.77/o.v; p('51Peg a v m',[o.a/AU,o.v,m,m/MJ]);
p('depth J,E',[Math.pow(RJm/RS,2),Math.pow(RE/RS,2)]); p('dur E h',2*RS/29780/3600);
var N=Math.pow(5/8.4e-5,2),F=L/(4*Math.PI*Math.pow(1000*PC,2)),e=h*c/500e-9; p('N F e rate t',[N,F,e,F/e,N/(F/e),N/(F/e)/3600]);
p('prob E',[RS/AU,AU/RS,150000*RS/AU]);
[1,1.05,1.1,1.2].forEach(function(M){var q=orb(3.52,M),m=M*MS*84.3/q.v,R=1.35*RJ,rho=m/(4/3*Math.PI*R*R*R);p('HD M='+M,[m/MJ,m/MJ/Math.pow(1.35,3),rho/1000,q.a/AU]);});
p('R from 1.46% & 1.146',Math.sqrt(0.0146)*1.146*RS/RJ); p('R from 1.5%',Math.sqrt(0.015)*1.146*RS/RJ);
p('rho J eq, mean, E',[MJ/(4/3*Math.PI*Math.pow(RJ,3)),MJ/(4/3*Math.PI*Math.pow(RJm,3)),ME/(4/3*Math.PI*Math.pow(RE,3))]);
var q=orb(4.2,1),q1=orb(365.25,1); p('prob 4.2, ratio, n in 4 yr',[RS/q.a,q1.a/q.a,1461/4.2,1/(RS/q.a)]);
p('Teq E',[TS*Math.sqrt(RS/(2*AU))*Math.pow(0.7,.25)]);
var a2=0.1*0.25; p('red dwarf a,P,prob',[a2,365.25*Math.sqrt(Math.pow(a2,3)/0.1),0.1*RS/(a2*AU),Math.pow(RE/(0.1*RS),2)]);
var qq=orb(3.52,1),T=TS*Math.sqrt(1.146*RS/(2*qq.a)),g=G*0.63*MJ/Math.pow(1.35*RJ,2); p('HD T(A=0),g',[T,g]);
var H=k*1400/(2*1.00794*u*g); p('H HD km, ppm',[H/1000,2*1.35*RJ*H/Math.pow(1.146*RS,2)*1e6, Math.pow(1.146,1)]);
var He=k*255/(28.97*u*9.81); p('H E km, ppm',[He/1000,2*RE*He/RS/RS*1e6]);
p('selftest',[10/(RS/q.a),1/(RS/AU),8/8,2/8*5.51]);
