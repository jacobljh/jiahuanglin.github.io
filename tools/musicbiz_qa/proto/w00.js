// 00: value per play = fee/plays; UK 2021 split applied as 示意; plays needed for one wage
const S={平台:.32,唱片公司:.37,歌手:.16,词曲版权公司:.03,词曲作者:.12};
for(const [fee,n] of [[11.9,100],[11.9,300],[11.9,600],[11.9,1000],[11.9,1200],[15,600]]){const v=fee*100/n;
 console.log(fee,n,'每次',v.toFixed(2),'分',Object.entries(S).map(([k,s])=>k+(v*s).toFixed(2)).join(' '),'5000元需',(500000/(v*S.歌手)/1e4).toFixed(1)+'万次','每会员给歌手',(fee*S.歌手).toFixed(2));}
