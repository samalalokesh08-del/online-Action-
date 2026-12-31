window.IPL_TEAMS = [
 {id:'csk',name:'Chennai Super Kings',short:'CSK',color:'#f7c948'}, {id:'mi',name:'Mumbai Indians',short:'MI',color:'#4da3ff'},
 {id:'rcb',name:'Royal Challengers Bengaluru',short:'RCB',color:'#ef4444'}, {id:'kkr',name:'Kolkata Knight Riders',short:'KKR',color:'#a78bfa'},
 {id:'srh',name:'Sunrisers Hyderabad',short:'SRH',color:'#fb923c'}, {id:'rr',name:'Rajasthan Royals',short:'RR',color:'#ec4899'},
 {id:'dc',name:'Delhi Capitals',short:'DC',color:'#60a5fa'}, {id:'pbks',name:'Punjab Kings',short:'PBKS',color:'#f87171'},
 {id:'gt',name:'Gujarat Titans',short:'GT',color:'#94a3b8'}, {id:'lsg',name:'Lucknow Super Giants',short:'LSG',color:'#22d3ee'}
];
// Auction pool intentionally contains batters, wicketkeeper-batters and batting all-rounders only.
// Portrait URLs are placeholders; replace with licensed image URLs before public release.
window.PLAYER_POOL = [
 ['Virat Kohli','Batter','Right-hand batter',2,95,98,96],['Rohit Sharma','Batter','Right-hand batter',2,96,94,94],['MS Dhoni','WK-Batter','Right-hand finisher',2,97,91,99],['Suryakumar Yadav','Batter','Right-hand 360° batter',2,96,98,95],
 ['Shubman Gill','Batter','Right-hand opener',2,88,96,91],['Yashasvi Jaiswal','Batter','Left-hand opener',2,93,94,90],['Rishabh Pant','WK-Batter','Left-hand attacking batter',2,96,91,94],['Sanju Samson','WK-Batter','Right-hand batter',2,93,94,91],
 ['KL Rahul','WK-Batter','Right-hand opener',2,88,95,90],['Rinku Singh','Batter','Left-hand finisher',1,96,91,98],['Travis Head','Batter','Left-hand opener',2,98,91,93],['Heinrich Klaasen','WK-Batter','Right-hand middle order',2,98,93,97],
 ['Andre Russell','Batting All-rounder','Right-hand power hitter',2,99,85,97],['Hardik Pandya','Batting All-rounder','Right-hand finisher',2,94,89,92],['Ravindra Jadeja','Batting All-rounder','Left-hand batter',2,86,90,91],['Sunil Narine','Batting All-rounder','Switch-hit capable',2,94,84,89],
 ['Nicholas Pooran','WK-Batter','Left-hand power hitter',2,99,91,96],['Shreyas Iyer','Batter','Right-hand middle order',2,88,93,90],['Ishan Kishan','WK-Batter','Left-hand opener',2,93,91,90],['David Miller','Batter','Left-hand finisher',2,95,92,96],
 ['Ruturaj Gaikwad','Batter','Right-hand opener',1,89,96,91],['Tilak Varma','Batter','Left-hand middle order',1,90,93,91],['Abhishek Sharma','Batter','Left-hand opener',1,97,90,93],['Prithvi Shaw','Batter','Right-hand opener',1,92,88,87],
 ['Devdutt Padikkal','Batter','Left-hand batter',1,84,91,85],['Jitesh Sharma','WK-Batter','Right-hand finisher',1,93,88,91],['Shahrukh Khan','Batter','Right-hand finisher',1,96,84,90],['Rajat Patidar','Batter','Right-hand middle order',1,91,92,90],
 ['Tim David','Batter','Right-hand power hitter',1,98,85,94],['Shimron Hetmyer','Batter','Left-hand finisher',1,96,88,93]
].map((p,i)=>({id:i+1,name:p[0],role:p[1],style:p[2],base:p[3],power:p[4],timing:p[5],finish:p[6],stars:Math.max(1,Math.min(5,Math.round((p[4]+p[5]+p[6])/60))),initials:p[0].split(' ').map(x=>x[0]).join('').slice(0,2)}));
