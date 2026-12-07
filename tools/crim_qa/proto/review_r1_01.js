// review_r1_01.js — reviewer R1 recomputation of lesson 01 prose + self-check numbers.
function Phi(x){var t=1/(1+0.2316419*Math.abs(x)),d=0.3989423*Math.exp(-x*x/2);var p=d*t*(0.3193815+t*(-0.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));return x>0?1-p:p;}
function PhiInv(p){var lo=-10,hi=10;for(var i=0;i<100;i++){var m=(lo+hi)/2;if(Phi(m)<p)lo=m;else hi=m;}return (lo+hi)/2;}
function cell(pi,d,c,k){var H=1-Phi(c-d),F=1-Phi(c);var tp=1000*pi*H,fp=1000*(1-pi)*F,fn=1000*pi*(1-H);return {H:H,F:F,tp:tp,fp:fp,ppv:tp/(tp+fp),per:fp/tp,cost:k*fp+fn};}
function cstar(pi,d,k){return Math.log((1-pi)/pi*k)/d+d/2;}
var f=function(o){return JSON.stringify(o,function(k,v){return typeof v==='number'?+v.toPrecision(4):v;});};
console.log('AUC(1.5)',Phi(1.5/Math.SQRT2).toFixed(3),' d(0.86)',(Math.SQRT2*PhiInv(.86)).toFixed(3),' d(54% acc)',(2*PhiInv(.54)).toFixed(3));
console.log('甲 pi.5',f(cell(.5,1.5,.75,1)));
console.log('乙 pi.01',f(cell(.01,1.5,.75,1)),' LR',( (1-Phi(.75-1.5))/(1-Phi(.75)) ).toFixed(2));
console.log('casscells: 1 true /(1+999*.05)=',(1/(1+999*.05)).toFixed(3));
console.log('c*(.01,1.5,1)',cstar(.01,1.5,1).toFixed(3),f(cell(.01,1.5,3.80,1)));
console.log('c*(.5,1.5,10)',cstar(.5,1.5,10).toFixed(3),f(cell(.5,1.5,2.30,10)));
console.log('d3 c1.5 pi.01',f(cell(.01,3,1.5,1)));
console.log('-- self-check');
console.log('Q1 pi.1 c.75',f(cell(.1,1.5,.75,1)),' alarms',(cell(.1,1.5,.75,1).tp+cell(.1,1.5,.75,1).fp).toFixed(1));
console.log('Q2 c*(.01,3,1)',cstar(.01,3,1).toFixed(3),' @3.05',f(cell(.01,3,3.05,1)),' @c*',f(cell(.01,3,cstar(.01,3,1),1)));
console.log('Q3 c*(.2,1.5,10)',cstar(.2,1.5,10).toFixed(3),' beta',(4*10));
