// review r2: lesson 08 self-check + G×E theory vs widget sample
console.log('Q1', 4/8, 4/5, 4/4.25);
console.log('Q2 shift', 5/5);
// theory for P = G + E + γGE, G~N(0,σG²), E~N(μ,σE²): h2 = σG²(1+γμ)² / [σG²((1+γμ)²+γ²σE²)+σE²]
function h2(sg,se,g,mu){var a=sg*sg*Math.pow(1+g*mu,2);return a/(sg*sg*(Math.pow(1+g*mu,2)+g*g*se*se)+se*se);}
console.log('theory h2 sG2 sE1 γ0', h2(2,1,0,0), 'sE2', h2(2,2,0,0), 'sE.5', h2(2,.5,0,0), 'sE.3', h2(2,.3,0,0));
console.log('theory γ.5 μ0', h2(2,1,.5,0), 'μ3', h2(2,1,.5,3), '(widget sample seed 99: 0.63 -> 0.90)');
console.log('dP/dG at E=∓1, γ=.5:', 1-0.5, 1+0.5);
