// w16: where one yuan ends (示意), built on the finished lessons' own formulas. node tools/musicbiz_qa/proto/w16.js
// 00: platform 32 / recording side 53 (label 37, singer 16) / publisher 3 / writers 12.  07: singer 85% (distribution) or 20% (record deal) of the recording side.
// 11: 12,000 seats x 600 yuan, 85% net, guarantee 450, other fixed 100 (万).  13: recording and song get the same (most favoured nations).
const side = { avg: 16/53, label: 0.2, dist: 0.85, self: 1 };
const play = (d, n) => ({ singer: 53*side[d], other: 53*(1 - side[d]), eachWriter: 12/n });
const loan = (d, n) => ({ singer: 50*side[d], other: 50*(1 - side[d]), publisher: 50*3/15, writers: 50*12/15, each: 40/n });
const night = x => { const g = 12000*600*x/1e4; return { fee: 15, artist: 450/g*100, cost: 100/g*100, promoter: (0.85*g - 550)/g*100 }; };
for (const d of Object.keys(side)) console.log(d, play(d, 4), loan(d, 4));
for (const x of [0.6, 0.75, 0.88, 0.9, 1]) { const r = night(x); console.log(x, r, 'sum', r.fee + r.artist + r.cost + r.promoter); }
console.log('self n=1', play('self', 1), loan('self', 1), 'dist n=5', play('dist', 5));
