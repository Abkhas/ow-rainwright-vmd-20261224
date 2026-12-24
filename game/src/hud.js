// SPDX-License-Identifier: MIT
// Valley map (must match the real terraces), minimap, labels, toasts.
window.RW = window.RW || {};
RW.drawMap = function(cv,state,big){
  var ctx=cv.getContext('2d'), W=cv.width, H=cv.height;
  var grad=ctx.createLinearGradient(0,0,0,H);
  grad.addColorStop(0,'#274a2e'); grad.addColorStop(0.7,'#3d6636'); grad.addColorStop(1,'#7a8c3e');
  ctx.fillStyle=grad; ctx.fillRect(0,0,W,H);
  // contour hills behind districts
  ctx.strokeStyle='rgba(232,216,184,.20)'; ctx.lineWidth=big?2:1;
  for(var ci=0;ci<7;ci++){ ctx.beginPath();
    ctx.ellipse(W*(0.12+ci*0.13),H*0.34,W*0.10,H*0.30,0.3,0,7); ctx.stroke(); }
  var sx=function(x){return (x+270)/540*W;}, sz=function(z){return (z+95)/190*H;};
  // river + road
  ctx.strokeStyle='#2e8fb8'; ctx.lineWidth=big?13:6; ctx.beginPath();
  ctx.moveTo(0,sz(88)); ctx.bezierCurveTo(W*0.3,sz(80),W*0.65,sz(94),W,sz(86)); ctx.stroke();
  ctx.strokeStyle='#c9a86a'; ctx.lineWidth=big?7:3; ctx.beginPath();
  ctx.moveTo(0,sz(56)); ctx.lineTo(W,sz(56)); ctx.stroke();
  if(big){ ctx.fillStyle='#ffe9bd'; ctx.font='bold 15px Georgia';
    ctx.fillText('SAIL-CART ROAD · fare 2 chimes',W*0.62,sz(56)-10); }
  // districts as terrace steps coloured by moisture
  RW.DISTRICTS.forEach(function(d,di){
    var plots=RW.PLOTS.filter(function(p){return p.district===di;});
    var avg=plots.reduce(function(s,p){return s+p.moisture;},0)/plots.length;
    // irregular terrace blob following the valley, not a rectangle card
    for(var s=0;s<3;s++){
      ctx.fillStyle=avg>0.6?['#3e7d2e','#4e9c38','#5fb83e'][s]
        :avg>0.3?['#7d8c34','#9cb03e','#b8bc4a'][s]:['#a8843e','#c09c4a','#d8b45e'][s];
      var rw=(46-s*7)/540*W, rh=(40-s*6)/190*H;
      ctx.beginPath();
      for(var k=0;k<=10;k++){ var a=k/10*Math.PI*2;
        var wob=1+0.16*Math.sin(a*3+di*1.7+s)+0.10*Math.cos(a*5+di);
        var px=sx(d.x)+Math.cos(a)*rw*wob, py=sz(d.z)+Math.sin(a)*rh*wob;
        if(k===0)ctx.moveTo(px,py); else ctx.lineTo(px,py); }
      ctx.closePath(); ctx.fill();
      if(s===0){ ctx.strokeStyle='rgba(255,243,214,.65)'; ctx.lineWidth=big?2:1; ctx.stroke(); }
    }
    // house cluster dots
    ctx.fillStyle='#b5522f';
    for(var hd=0;hd<7;hd++){ ctx.beginPath();
      ctx.arc(sx(d.x-30+((hd*23+di*11)%60)),sz(d.z-22+((hd*31+di*7)%44)),big?3.4:1.8,0,7); ctx.fill(); }
    if(big){
      ctx.fillStyle='#fff3d6'; ctx.font='bold 19px Georgia'; ctx.textAlign='center';
      ctx.fillText(d.name.replace(' Heights','').replace('The ','').toUpperCase(),sx(d.x),sz(d.z)-4);
      ctx.font='bold 16px Georgia'; ctx.fillStyle=avg>0.6?'#c9f0b8':avg>0.3?'#ffe9a8':'#ffb09a';
      ctx.fillText((avg>0.6?'GREEN':avg>0.3?'THIRSTY':'CRACKED')+' · '+d.crop,sx(d.x),sz(d.z)+17);
      ctx.textAlign='left';
    }
  });
  // landmarks
  ctx.fillStyle='#f0b83a';
  RW.LANDMARKS.forEach(function(L){ ctx.beginPath();
    ctx.arc(sx(L.x),sz(L.z),big?4:2,0,7); ctx.fill(); });
  // tracked route: player -> Sunstep star (thick gold dashed)
  ctx.strokeStyle='#ffd23a'; ctx.lineWidth=big?6:5; ctx.setLineDash([big?14:7,big?9:5]);
  ctx.beginPath(); ctx.moveTo(sx(state.player.x),sz(state.player.z));
  ctx.quadraticCurveTo(sx(20),sz(-34),sx(RW.DISTRICTS[4].x),sz(RW.DISTRICTS[4].z)); ctx.stroke();
  ctx.setLineDash([]);
  if(big){ ctx.fillStyle='#ffd23a'; ctx.font='bold 17px Georgia';
    ctx.fillText('ROUTE TO SUNSTEP 640 m',sx(-34),sz(-54)); }
  // cloud + rain disc
  ctx.fillStyle='rgba(127,196,232,.45)'; ctx.beginPath();
  ctx.arc(sx(state.cloud.x),sz(state.cloud.z),big?34:13,0,7); ctx.fill();
  ctx.fillStyle='#fff'; ctx.beginPath();
  ctx.ellipse(sx(state.cloud.x),sz(state.cloud.z),big?20:8,big?11:5,0,0,7); ctx.fill();
  // wind arrow
  ctx.strokeStyle='#bfe4ff'; ctx.lineWidth=big?5:2.5; ctx.beginPath();
  var wx=W-70, wy=34; ctx.moveTo(wx-34,wy); ctx.lineTo(wx+26,wy);
  ctx.lineTo(wx+14,wy-9); ctx.moveTo(wx+26,wy); ctx.lineTo(wx+14,wy+9); ctx.stroke();
  if(big){ ctx.fillStyle='#bfe4ff'; ctx.font='bold 16px Georgia';
    ctx.fillText('WIND TURNS 16:20',wx-96,wy+30); }
  // cart + player + meet marker
  ctx.fillStyle='#f6ead0'; ctx.fillRect(sx(state.cartX)-6,sz(56)-6,12,12);
  ctx.fillStyle='#ffd23a'; ctx.beginPath();
  ctx.arc(sx(state.player.x),sz(state.player.z),big?7:4,0,7); ctx.fill();
  ctx.strokeStyle='#7d1c0a'; ctx.lineWidth=2; ctx.stroke();
  var lm=RW.DISTRICTS[2];
  ctx.fillStyle='#ff5a3a'; ctx.font='bold '+(big?26:15)+'px Georgia';
  ctx.fillText('★',sx(lm.x)-8,sz(lm.z)-30);
  if(big){ ctx.font='bold 16px Georgia'; ctx.fillStyle='#ffb09a';
    ctx.fillText('MEET MAREN 16:40',sx(lm.x)-118,sz(lm.z)-58); }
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
    if(order.indexOf(i)>0||state.inside||v.z>1||v.x<-1.05||v.x>1.05||v.y<-1.05||v.y>1.05||dist>1500){ el.style.display='none'; return; }
    el.style.display='block';
    el.style.left=((v.x*0.5+0.5)*innerWidth)+'px';
    var topPx=(-v.y*0.5+0.5)*innerHeight; if(topPx<196){el.style.display='none';return;}
    el.style.top=topPx+'px';
    el.innerHTML=L.name+' <small>'+dist.toLocaleString()+' m</small>';
    el.style.opacity=dist<260?1:dist<700?0.92:0.55;
    el.style.fontSize=dist<300?'16px':'13.5px';
  });
};
