// SPDX-License-Identifier: MIT
// Valley map (must match the real terraces), minimap, labels, toasts.
window.RW = window.RW || {};
RW.drawMap = function(cv,state,big){
  var ctx=cv.getContext('2d'), W=cv.width, H=cv.height;
  ctx.fillStyle='#33502e'; ctx.fillRect(0,0,W,H);
  var sx=function(x){return (x+270)/540*W;}, sz=function(z){return (z+95)/190*H;};
  // river + road
  ctx.strokeStyle='#2e8fb8'; ctx.lineWidth=big?13:6; ctx.beginPath();
  ctx.moveTo(0,sz(88)); ctx.bezierCurveTo(W*0.3,sz(80),W*0.65,sz(94),W,sz(86)); ctx.stroke();
  ctx.strokeStyle='#c9a86a'; ctx.lineWidth=big?7:3; ctx.beginPath();
  ctx.moveTo(0,sz(56)); ctx.lineTo(W,sz(56)); ctx.stroke();
  if(big){ ctx.fillStyle='#ffe9bd'; ctx.font='bold 15px Georgia';
    ctx.fillText('SAIL-CART ROAD — departs on the hour · fare 2 chimes',W*0.30,sz(56)-10); }
  // districts as terrace steps coloured by moisture
  RW.DISTRICTS.forEach(function(d,di){
    var plots=RW.PLOTS.filter(function(p){return p.district===di;});
    var avg=plots.reduce(function(s,p){return s+p.moisture;},0)/plots.length;
    for(var s=0;s<3;s++){
      ctx.fillStyle=avg>0.6?['#4e8c3a','#5da244','#69b84a'][s]
        :avg>0.3?['#8a9a42','#a8b84a','#bcbc55'][s]:['#b59a62','#c9a85a','#d8bc7a'][s];
      var w=(86-s*10)/540*W, h=(86-s*12)/190*H;
      ctx.fillRect(sx(d.x)-w/2,sz(d.z)-h/2,w,h);
    }
    ctx.strokeStyle='#e8d8b8'; ctx.lineWidth=1.5;
    ctx.strokeRect(sx(d.x)-(86/540*W)/2,sz(d.z)-(86/190*H)/2,86/540*W,86/190*H);
    if(big){
      ctx.fillStyle='#fff3d6'; ctx.font='bold 16.5px Georgia'; ctx.textAlign='center';
      ctx.fillText(d.name.replace(' Heights','').replace('The ','').toUpperCase(),sx(d.x),sz(d.z)-4);
      ctx.font='15px Georgia'; ctx.fillStyle=avg>0.6?'#c9f0b8':avg>0.3?'#ffe9a8':'#ffb09a';
      ctx.fillText((avg>0.6?'GREEN':avg>0.3?'THIRSTY':'CRACKED')+' · '+d.crop,sx(d.x),sz(d.z)+17);
      ctx.textAlign='left';
    }
  });
  // landmarks
  ctx.fillStyle='#f0b83a';
  RW.LANDMARKS.forEach(function(L){ ctx.beginPath();
    ctx.arc(sx(L.x),sz(L.z),big?4:2,0,7); ctx.fill(); });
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
    ctx.fillText('MEET MAREN 16:40',sx(lm.x)-58,sz(lm.z)-52); }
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
    if(order.indexOf(i)>2||state.inside||v.z>1||v.x<-1.05||v.x>1.05||v.y<-1.05||v.y>1.05||dist>1500){ el.style.display='none'; return; }
    el.style.display='block';
    el.style.left=((v.x*0.5+0.5)*innerWidth)+'px';
    var topPx=(-v.y*0.5+0.5)*innerHeight; if(topPx<122){el.style.display='none';return;}
    el.style.top=topPx+'px';
    el.innerHTML=L.name+' <small>'+dist.toLocaleString()+' m</small>';
    el.style.opacity=dist<260?1:dist<700?0.92:0.55;
    el.style.fontSize=dist<300?'16px':'13.5px';
  });
};
