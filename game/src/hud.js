// SPDX-License-Identifier: MIT
// Valley map (must match the real terraces), minimap, labels, toasts.
window.RW = window.RW || {};
RW.drawMap = function(cv,state,big){
  // Terrain chart of the actual valley (duel verdict: the old map read as a
  // "schematic of nodes rather than a map matching the world"): stepped
  // terraces in their real places, seed-plot grids, the river south, the
  // sail-cart road with the orange route to the Sun-Bell, mountain rim.
  var ctx=cv.getContext('2d'), W=cv.width, H=cv.height;
  var sx=function(x){return (x+270)/540*W;}, sz=function(z){return (z+95)/190*H;};
  var grad=ctx.createLinearGradient(0,0,0,H);
  grad.addColorStop(0,'#8fae5a'); grad.addColorStop(0.55,'#6f9e3e'); grad.addColorStop(1,'#a8a83e');
  ctx.fillStyle=grad; ctx.fillRect(0,0,W,H);
  // contour bands sweeping the valley floor
  ctx.strokeStyle='rgba(90,70,35,.28)'; ctx.lineWidth=big?2:1;
  for(var ci=0;ci<6;ci++){ ctx.beginPath();
    ctx.ellipse(W*0.5,H*1.25,W*(0.24+ci*0.13),H*(0.55+ci*0.17),0,Math.PI,Math.PI*2); ctx.stroke(); }
  // mountain rim north + east, purple with snow caps like the horizon
  function peak(px,py,pw,ph,col){
    ctx.fillStyle=col; ctx.beginPath();
    ctx.moveTo(px-pw/2,py); ctx.lineTo(px,py-ph); ctx.lineTo(px+pw/2,py); ctx.closePath(); ctx.fill();
    ctx.fillStyle='#f4f0e6'; ctx.beginPath();
    ctx.moveTo(px-pw*0.14,py-ph*0.72); ctx.lineTo(px,py-ph); ctx.lineTo(px+pw*0.14,py-ph*0.72);
    ctx.lineTo(px+pw*0.05,py-ph*0.62); ctx.lineTo(px-pw*0.05,py-ph*0.66); ctx.closePath(); ctx.fill();
  }
  var mi;
  for(mi=0;mi<9;mi++) peak(W*(0.04+mi*0.115),H*0.16,W*0.13,H*(0.15+((mi*37)%5)*0.018),mi%2?'#4663a8':'#64479e');
  for(mi=0;mi<3;mi++) peak(W*0.985,H*(0.34+mi*0.2),W*0.09,H*0.17,mi%2?'#64479e':'#4663a8');
  // river along the south edge, foam dashes, sandy banks
  ctx.strokeStyle='#c9a86a'; ctx.lineWidth=big?26:12; ctx.beginPath();
  ctx.moveTo(0,sz(88)); ctx.bezierCurveTo(W*0.3,sz(81),W*0.65,sz(94),W,sz(86)); ctx.stroke();
  ctx.strokeStyle='#0f7fc0'; ctx.lineWidth=big?19:9; ctx.beginPath();
  ctx.moveTo(0,sz(88)); ctx.bezierCurveTo(W*0.3,sz(81),W*0.65,sz(94),W,sz(86)); ctx.stroke();
  ctx.strokeStyle='rgba(223,244,255,.85)'; ctx.lineWidth=big?3:1.5; ctx.setLineDash([big?16:8,big?22:11]);
  ctx.beginPath(); ctx.moveTo(0,sz(86)); ctx.bezierCurveTo(W*0.3,sz(79),W*0.65,sz(92),W,sz(84)); ctx.stroke();
  ctx.setLineDash([]);
  if(big){ ctx.fillStyle='#dff4ff'; ctx.font='bold 19px Georgia';
    ctx.fillText('THE LOW RIVER',W*0.70,sz(88)+7); }
  // districts: the real stepped terraces, retaining walls, plot grids
  RW.DISTRICTS.forEach(function(d,di){
    var plots=RW.PLOTS.filter(function(p){return p.district===di;});
    var avg=plots.reduce(function(s,p){return s+p.moisture;},0)/plots.length;
    var cols=avg>0.6?['#4e8c4a','#5d9436','#74a83e','#86b83e']
      :avg>0.3?['#8c8c3a','#a8a83e','#bcb84a','#c8c05a']
      :['#9c7a3e','#b8863a','#c89a4a','#d8ac5e'];
    for(var st=0;st<4;st++){
      var tw=(86-st*7)/540*W, th=(64-st*7)/190*H;
      ctx.fillStyle=cols[st];
      ctx.fillRect(sx(d.x)-tw/2,sz(d.z)-th/2,tw,th);
      ctx.strokeStyle='rgba(70,50,25,.55)'; ctx.lineWidth=big?2:1;
      ctx.strokeRect(sx(d.x)-tw/2,sz(d.z)-th/2,tw,th);
    }
    // retaining wall on the south face
    ctx.fillStyle='#c4ab7e';
    ctx.fillRect(sx(d.x)-(86/540*W)/2,sz(d.z)+(64/190*H)/2-3,86/540*W,big?5:2.5);
    // polish9: seed plots as broad moisture field-bands, not a dot grid
    // (verdict: map "reads as an icon grid")
    plots.forEach(function(p){
      var pw=24/540*W, ph=24/190*H;
      ctx.fillStyle=p.moisture>0.6?'rgba(70,130,52,.75)':p.moisture>0.3?'rgba(168,152,62,.75)':'rgba(198,158,92,.85)';
      ctx.fillRect(sx(p.x)-pw/2,sz(p.z)-ph/2,pw,ph);
      ctx.fillStyle=p.moisture>0.6?'rgba(105,216,74,.5)':p.moisture>0.3?'rgba(200,216,74,.45)':'rgba(224,192,122,.55)';
      for(var r2=0;r2<3;r2++) ctx.fillRect(sx(p.x)-pw/2,sz(p.z)-ph/2+r2*ph/3,pw,ph/6);
    });
    // houses with red roofs + trees, where they stand in the world
    for(var hd=0;hd<(big?3:7);hd++){
      var hx=sx(d.x-34+((hd*23+di*11)%68)), hy=sz(d.z-30+((hd*31+di*7)%58));
      ctx.fillStyle=d.wall==null?'#f2dfc0':'#f6e7c8';
      ctx.fillRect(hx-(big?8:2.5),hy-(big?6:2),big?16:5,big?12:4);
      ctx.fillStyle='#b5522f'; ctx.beginPath();
      ctx.moveTo(hx-(big?11:3.5),hy-(big?6:2)); ctx.lineTo(hx,hy-(big?16:5));
      ctx.lineTo(hx+(big?11:3.5),hy-(big?6:2)); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle='#2e7d32';
    for(var tr=0;tr<(big?4:6);tr++){ var tx=sx(d.x-40+((tr*29+di*13)%80)), ty=sz(d.z-38+((tr*41+di*5)%76));
      ctx.beginPath(); ctx.moveTo(tx-(big?8:2.5),ty); ctx.lineTo(tx,ty-(big?20:6));
      ctx.lineTo(tx+(big?8:2.5),ty); ctx.closePath(); ctx.fill(); }
    if(big){
      var nm=d.name.replace(' Heights','').replace('The ','').toUpperCase();
      ctx.font='bold 22px Georgia'; ctx.textAlign='center';
      var nw=ctx.measureText(nm).width+22;
      ctx.font='bold 15.5px Georgia';
      nw=Math.max(nw,ctx.measureText((avg>0.6?'GREEN':avg>0.3?'THIRSTY':'CRACKED')+' · '+d.crop).width+22);
      ctx.font='bold 22px Georgia';
      ctx.fillStyle='rgba(38,26,14,.80)';
      ctx.fillRect(sx(d.x)-nw/2,sz(d.z)-32,nw,58);
      ctx.strokeStyle='#f0b83a'; ctx.lineWidth=1.5;
      ctx.strokeRect(sx(d.x)-nw/2,sz(d.z)-32,nw,58);
      ctx.fillStyle='#fff3d6'; ctx.fillText(nm,sx(d.x),sz(d.z)-6);
      ctx.font='bold 15.5px Georgia';
      ctx.fillStyle=avg>0.6?'#8fe05a':avg>0.3?'#ffe9a8':'#ff9a7a';
      ctx.fillText((avg>0.6?'GREEN':avg>0.3?'THIRSTY':'CRACKED')+' · '+d.crop,sx(d.x),sz(d.z)+17);
      ctx.textAlign='left';
    }
  });
  // sail-cart road + the orange route ribbon over it to the Sun-Bell
  ctx.strokeStyle='#c9a86a'; ctx.lineWidth=big?11:5; ctx.beginPath();
  ctx.moveTo(0,sz(56)); ctx.lineTo(sx(150),sz(56));
  ctx.quadraticCurveTo(sx(185),sz(40),sx(206),sz(-8)); ctx.stroke();
  // polish16: the same three priced routes as the terrain ribbons + fork
  [['#2fae4e',0],['#e86a12',1],['#1493b8',2]].forEach(function(rc){
    ctx.strokeStyle=rc[0]; ctx.lineWidth=big?7:3.5; ctx.beginPath();
    RW.ROUTES[rc[1]].pts.forEach(function(p,pi2){
      if(pi2===0) ctx.moveTo(sx(p[0]),sz(p[1])); else ctx.lineTo(sx(p[0]),sz(p[1])); });
    ctx.stroke(); });
  ctx.fillStyle='#ffd23a';
  for(var ri=0;ri<=8;ri++){ var rt=ri/8;
    ctx.beginPath(); ctx.arc(sx(-120+rt*300),sz(56)-((rt>0.82)?(rt-0.82)*160:0),big?3.6:2,0,7); ctx.fill(); }
  if(big){ ctx.fillStyle='#5a3d22'; ctx.font='bold 17px Georgia';
    ctx.fillText('SAIL-CART ROAD · fare 2 chimes',W*0.30,sz(56)+24);
    ctx.fillStyle='#1d7a34'; ctx.fillText('1 GREEN LANE 6 MIN · SAVES 210 m · STAYS GREEN',W*0.34,sz(20));
    ctx.fillStyle='#7d2c08'; ctx.fillText('2 RIDGE TOW 9 MIN · SAVES 310 m',W*0.52,sz(56)-14);
    ctx.fillStyle='#0b6a8a'; ctx.fillText('3 CANAL CART 3 MIN · SAVES NOTHING',W*0.40,sz(84)); }
  // the Sun-Bell arch at Sunstep's east edge
  var bx=sx(214), by=sz(-18);
  ctx.strokeStyle='#8c4a2a'; ctx.lineWidth=big?6:3; ctx.beginPath();
  ctx.moveTo(bx-(big?16:8),by+(big?26:13)); ctx.lineTo(bx-(big?16:8),by-(big?26:13));
  ctx.lineTo(bx+(big?16:8),by-(big?26:13)); ctx.lineTo(bx+(big?16:8),by+(big?26:13)); ctx.stroke();
  ctx.fillStyle='#f0b83a'; ctx.beginPath();
  ctx.moveTo(bx-(big?9:4.5),by+(big?8:4)); ctx.lineTo(bx,by-(big?16:8));
  ctx.lineTo(bx+(big?9:4.5),by+(big?8:4)); ctx.closePath(); ctx.fill();
  if(big){ ctx.fillStyle='#7d1c0a'; ctx.font='bold 19px Georgia'; ctx.textAlign='center';
    ctx.fillText('SUN-BELL',bx,by+76); ctx.textAlign='left'; }
  // landmarks as gold stars
  if(big){ ctx.fillStyle='rgba(255,210,58,.9)';
    RW.LANDMARKS.forEach(function(L){ ctx.beginPath(); ctx.arc(sx(L.x),sz(L.z),3.4,0,7); ctx.fill(); });
  } else { ctx.fillStyle='#ffd23a'; ctx.font='bold 10px Georgia';
    RW.LANDMARKS.forEach(function(L){ ctx.fillText('★',sx(L.x)-6,sz(L.z)+6); }); }
  // the one cloud, raining on the terrace below it
  var cx=sx(state.cloud.x), cy=sz(state.cloud.z);
  ctx.fillStyle='rgba(80,170,230,.40)'; ctx.beginPath();
  ctx.arc(cx,cy,big?40:16,0,7); ctx.fill();
  ctx.strokeStyle='rgba(160,220,255,.9)'; ctx.lineWidth=big?2.5:1.2;
  for(var rd=-3;rd<=3;rd++){ ctx.beginPath();
    ctx.moveTo(cx+rd*(big?10:4),cy+(big?10:4)); ctx.lineTo(cx+rd*(big?12:5)-3,cy+(big?30:12)); ctx.stroke(); }
  ctx.fillStyle='#ffffff';
  [[0,0,20],[16,3,14],[-16,3,15],[7,-7,13],[-8,-7,12]].forEach(function(p){
    ctx.beginPath(); ctx.ellipse(cx+p[0]*(big?1:0.45),cy+p[1]*(big?1:0.45),
      p[2]*(big?1:0.45),p[2]*0.58*(big?1:0.45),0,0,7); ctx.fill(); });
  // sail-cart on the road: hull + striped sail
  var kx=sx(state.cartX), ky=sz(56);
  ctx.fillStyle='#8a5a2b'; ctx.fillRect(kx-(big?13:6),ky-(big?3:1.5),big?26:12,big?7:3.5);
  ctx.fillStyle='#f6ead0'; ctx.beginPath();
  ctx.moveTo(kx,ky-(big?30:14)); ctx.lineTo(kx,ky-(big?4:2)); ctx.lineTo(kx+(big?15:7),ky-(big?4:2));
  ctx.closePath(); ctx.fill();
  ctx.fillStyle='#d8543a'; ctx.fillRect(kx,ky-(big?30:14),big?8:4,big?6:3);
  // Rainwright: yellow arrow on the route, facing east
  var px=sx(state.player.x), py=sz(state.player.z);
  ctx.fillStyle='#f2b81e'; ctx.strokeStyle='#7d1c0a'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.moveTo(px+(big?14:7),py); ctx.lineTo(px-(big?9:4.5),py-(big?9:4.5));
  ctx.lineTo(px-(big?4:2),py); ctx.lineTo(px-(big?9:4.5),py+(big?9:4.5));
  ctx.closePath(); ctx.fill(); ctx.stroke();
  if(big){ ctx.fillStyle='#7d1c0a'; ctx.font='bold 17px Georgia';
    ctx.fillText('YOU — ON FOOT',px-124,py+6); }
  // meet marker, north arrow, scale bar, wind
  var lm=RW.DISTRICTS[2];
  ctx.fillStyle='#ff5a3a'; ctx.font='bold '+(big?26:15)+'px Georgia';
  ctx.fillText('★',sx(lm.x)-8,sz(lm.z)-34);
  if(big){ ctx.font='bold 17px Georgia'; ctx.fillStyle='#7d1c0a';
    ctx.fillText('MEET MAREN 16:40',sx(lm.x)-158,sz(lm.z)-82); }
  if(big){
    ctx.fillStyle='#274a2e'; ctx.font='bold 20px Georgia';
    ctx.fillText('N ↑',W-52,30);
    ctx.fillStyle='#274a2e'; ctx.fillRect(24,H-26,200/2.42/540*W,6);
    ctx.fillStyle='#fff3d6'; ctx.fillRect(24+100/2.42/540*W,H-26,100/2.42/540*W,6);
    ctx.fillStyle='#274a2e'; ctx.font='bold 14px Georgia';
    ctx.fillText('0        100 m        200 m',24,H-32);
    ctx.strokeStyle='#1c5a8c'; ctx.lineWidth=4; ctx.beginPath();
    ctx.moveTo(W-150,52); ctx.lineTo(W-70,52); ctx.lineTo(W-84,43);
    ctx.moveTo(W-70,52); ctx.lineTo(W-84,61); ctx.stroke();
    ctx.fillStyle='#1c5a8c'; ctx.font='bold 14.5px Georgia';
    ctx.fillText('WIND TURNS 16:20',W-196,76);
  }
};
RW.toast = function(msg){
  var t=document.getElementById('toast'); t.textContent=msg; t.style.opacity=1;
  clearTimeout(RW._toastT); RW._toastT=setTimeout(function(){t.style.opacity=0;},2600);
};
RW.updateLabels = function(camera,state){
  var box=document.getElementById('labels');
  if(!RW._labelEls){
    RW._labelEls=RW.LANDMARKS.map(function(L){
      var el=document.createElement('div'); el.className='label'; box.appendChild(el); return el;
    });
  }
  var v=new THREE.Vector3();
  var order=RW.LANDMARKS.map(function(L,i){return i;}).sort(function(a,b){
    return Math.hypot(RW.LANDMARKS[a].x-state.player.x,RW.LANDMARKS[a].z-state.player.z)-
           Math.hypot(RW.LANDMARKS[b].x-state.player.x,RW.LANDMARKS[b].z-state.player.z);});
  RW.LANDMARKS.forEach(function(L,i){
    var el=RW._labelEls[i];
    var dist=Math.round(Math.hypot(L.x-state.player.x,L.z-state.player.z)*2.42);
    v.set(L.x,L.y+21,L.z).project(camera);
    if(order.indexOf(i)>2||state.inside||v.z>1||v.x<-0.80||v.x>0.92||v.y<-1.05||v.y>1.05||dist>1500){ el.style.display='none'; return; }
    el.style.display='block';
    el.style.left=((v.x*0.5+0.5)*innerWidth)+'px';
    var topPx=(-v.y*0.5+0.5)*innerHeight-(order.indexOf(i)%2)*24; // polish15 stagger label rows if(topPx<84){el.style.display='none';return;}
    el.style.top=topPx+'px';
    el.innerHTML=L.name+' <small>'+dist.toLocaleString()+' m</small>';
    el.style.opacity=dist<260?1:dist<700?0.92:0.55;
    el.style.fontSize=dist<300?'15px':'13px';
  });
};
