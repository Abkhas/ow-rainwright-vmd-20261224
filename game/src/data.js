// SPDX-License-Identifier: MIT
// RAINWRIGHT audited counts: 6 districts, 18 landmarks, 36 seed plots,
// 24 contracts, 9 named NPCs, 3 travel modes, 8 cloud verbs.
window.RW = window.RW || {};
RW.DISTRICTS = [
  { name:'Bellspire Heights', x:-215, y:26, z:-18, crop:'barley',  roof:0xb5522f, wall:0xf2dfc0, state:'green' },
  { name:'Mill Terrace',      x:-132, y:18, z:6,   crop:'wheat',   roof:0x9c4a2d, wall:0xf6e7c8, state:'green' },
  { name:'Lowmill',           x:-48,  y:10, z:22,  crop:'beans',   roof:0x7a5a34, wall:0xeed9ae, state:'green' },
  { name:'Goatfall',          x:38,   y:14, z:-24, crop:'millet',  roof:0xa86a35, wall:0xf0ddba, state:'thirsty' },
  { name:'Sunstep',           x:132,  y:20, z:10,  crop:'sorghum', roof:0xc05a30, wall:0xf4e2bc, state:'cracked' },
  { name:'The Dry Steps',     x:218,  y:30, z:-14, crop:'sesame',  roof:0x8c4a2a, wall:0xe8d2a8, state:'thirsty' },
];
RW.LANDMARKS = [
  ['Great Bell Spire',0],['Kite Mast of Bells',0],['Cliff Shrine',0],
  ['Mill Terrace Windmill',1],['Aqueduct Arch',1],['Old Waterwheel',1],
  ['Seed-Store of Lowmill',2],['Sail-Cart Station',2],['Rope-Lift Foot',2],
  ['Goatfall Falls',3],['Shepherds Cairn',3],['Windmill Row',3],
  ['Sunstep Sun-Dial',4],['Cracked Cistern',4],['Ridge Kite Mast',4],
  ['Dry Steps Stair',5],['Salt Shrine',5],['Far Bell Tower',5],
].map(function(a,i){ var d=RW.DISTRICTS[a[1]];
  return { name:a[0], district:a[1], x:d.x+((i%3)-1)*26, z:d.z+((i%3)-1)*18-24, y:d.y }; });
RW.PLOTS = [];
RW.DISTRICTS.forEach(function(d,di){
  for (var i=0;i<6;i++){
    var st = d.state;
    if (di===3 && i>3) st='cracked'; if (di===1 && i===5) st='thirsty';
    if (di===4 && i===0) st='thirsty';
    RW.PLOTS.push({ district:di, x:d.x-30+(i%3)*30, z:d.z-16+Math.floor(i/3)*30,
      y:d.y, moisture: st==='green'?0.85:st==='thirsty'?0.42:0.12, state:st, seed:7+((di*6+i)%5) });
  }
});
RW.NPCS = [
  { name:'Maren the Seed-Keeper', role:'seed-keeper', home:2, coat:0x2e7d6b, big:true },
  { name:'Tomas of the Mill', role:'miller', home:1, coat:0x8a5a2b },
  { name:'Ilsa Windreader', role:'windreader', home:0, coat:0x4a6fa5 },
  { name:'Bram Cartmaster', role:'cartmaster', home:2, coat:0x6b4a8a },
  { name:'Sefa Goatherd', role:'goatherd', home:3, coat:0x7d9b3a },
  { name:'Odo Sluicewright', role:'sluicewright', home:3, coat:0x3a7d8c },
  { name:'Pell Sunstep', role:'farmer', home:4, coat:0xc07a2d },
  { name:'Runa Dry-Steps', role:'farmer', home:5, coat:0xa54a4a },
  { name:'Vey the Drought-Wright', role:'rival', home:4, coat:0xc02a20, rival:true },
];
var VERBS=['rain a plot before it cracks','deliver seed','escort a farmer','repair a sluice','race the drought-wright','shade a market'];
RW.CONTRACTS = [];
for (var c=0;c<24;c++){
  var di=c%6;
  RW.CONTRACTS.push({ n:c+1, kind:VERBS[c%6], district:di,
    title:VERBS[c%6].replace(/^./,function(s){return s.toUpperCase();})+' — '+RW.DISTRICTS[di].name,
    pay:12+((c*7)%24), done:c<6 });
}
RW.CONTRACTS[6].title='Rain for Sunstep'; RW.CONTRACTS[6].pay=30; RW.CONTRACTS[6].district=4;
RW.VERBS = [
  ['Tow','free'],['Anchor','free'],['Split','3 chimes'],['Release','free'],
  ['Gust','6 chimes'],['Shade','free'],['Storm','10 chimes'],['Drizzle','free'],
];
// polish16: three priced roads to Sunstep, drawn on terrain + map alike.
// Choosing one is the loop: minutes + metres saved + a permanent state change.
RW.ROUTES = [
 { name:'GREEN LANE', mins:6, saves:210, pts:[[-160,64],[-118,60],[-82,46],[-40,34],[10,26],[66,18],[124,10],[172,-2],[206,-14]] },
 { name:'RIDGE TOW',  mins:9, saves:310, pts:[[-150,56],[-60,56],[30,56],[110,52],[160,32],[206,-14]] },
 { name:'CANAL CART', mins:3, saves:0,   pts:[[-150,66],[-60,76],[40,78],[130,74],[182,44],[206,-14]] },
];
RW.SCHEDULE = [
  ['15:40','Wind front from the west'],['16:00','Sail-cart departs Lowmill'],
  ['16:20','Wind turns — ridge gust'],['16:40','Seed-keeper locks the store'],
  ['17:00','THE SUN-BELL'],
];
