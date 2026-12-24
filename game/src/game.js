// SPDX-License-Identifier: MIT
// Game state: tow the one cloud, priced decision, contracts, clock, verbs.
window.RW = window.RW || {};
RW.newState = function(){
  return {
    player:new THREE.Vector3(-128,18,20), yaw:-1.35, pitch:0.30,
    cloud:new THREE.Vector3(-150,58,-6), cloudVel:new THREE.Vector3(),
    chimes:14, water:62, bell:270, clockMin:16*60+12, // 16:12, bell 17:00
    mode:'foot', anchored:false, split:false, storm:0, drizzle:false,
    cartX:-96, cartDir:1, liftT:0.32, rivalT:0, contract:7, seedSaved:18, seedLost:0,
    keys:{}, walkT:0, over:false, inside:false,
  };
};
RW.verb = function(state,n){
  var names=RW.VERBS.map(function(v){return v[0];});
  if(n===5||n===3||n===7){ var cost=[0,0,3,0,6,0,10,0][n-1];
    if(state.chimes<cost){ RW.toast('Not enough chimes — '+names[n-1]+' costs '+cost); return; }
    state.chimes-=cost; }
  if(n===1){ state.anchored=false; RW.toast('TOWING — the cloud follows your kite-lines'); }
  if(n===2){ state.anchored=true; RW.toast('ANCHORED — cloud holds over this terrace'); }
  if(n===3){ state.split=!state.split; RW.toast(state.split?'SPLIT — half the cloud shades the market':'Cloud rejoined'); }
  if(n===4){ state.anchored=false; state.cloudVel.x+=14; RW.toast('RELEASED — wind takes her east'); }
  if(n===5){ state.cloudVel.x+=46; state.cloudVel.z-=8; RW.toast('GUST! −6 chimes — cloud holds together'); }
  if(n===6){ RW.toast('SHADE — market stalls cool under the cloud'); }
  if(n===7){ state.storm=8; RW.toast('STORM — −10 chimes, every plot below drinks'); }
  if(n===8){ state.drizzle=!state.drizzle; RW.toast(state.drizzle?'DRIZZLE — gentle, saves cloud-water':'Full rain'); }
};
RW.decide = function(state,i){
  document.querySelectorAll('#cards .card').forEach(function(c,j){c.classList.toggle('sel',i===j);});
  state.route=i; // polish16: the fork IS the route choice, priced in min + m
  if(i===0){ state.anchored=false; state.greenLane=true;
    RW.toast('GREEN LANE — 6 min, saves 210 m a trip; rained lane stays green forever'); }
  if(i===1){ state.anchored=false; state.greenLane=false;
    RW.toast('RIDGE TOW — 9 min, saves 310 m; ridge wind may tear her, −40 seed'); }
  if(i===2){ state.anchored=true; state.greenLane=false;
    if(state.chimes>=2) state.chimes-=2;
    RW.toast('CANAL CART — 3 min, saves nothing; cloud left behind, plots dry'); }
};
RW.stepGame = function(state,dt,refs){
  if(state.over) return;
  state.bell-=dt; state.clockMin+=dt*0.178; // 270s to the bell
  if(state.bell<=0){ state.over=true;
    var cracked=RW.PLOTS.filter(function(p){return p.moisture<=0.3;});
    state.seedLost=cracked.reduce(function(s,p){return s+p.seed;},0);
    RW.toast('THE SUN-BELL — '+state.seedLost+' seed lost, '+
      RW.PLOTS.filter(function(p){return p.moisture>0.6;}).length+'/36 plots green. Press R.');
    document.getElementById('banner').textContent='THE SUN-BELL HAS RUNG — '+state.seedLost+' SEED LOST';
  }
  // movement
  var sp=(state.keys['shift']?30:17)*dt, fwd=new THREE.Vector3(Math.sin(state.yaw),0,Math.cos(state.yaw));
  var right=new THREE.Vector3(fwd.z,0,-fwd.x), mv=new THREE.Vector3();
  if(state.mode==='foot'&&!state.inside){
    if(state.keys['w'])mv.add(fwd); if(state.keys['s'])mv.sub(fwd);
    if(state.keys['a'])mv.add(right); if(state.keys['d'])mv.sub(right);
    if(mv.lengthSq()>0){ mv.normalize().multiplyScalar(sp); state.player.add(mv); state.walkT+=dt*9; }
    state.player.x=Math.max(-255,Math.min(255,state.player.x));
    state.player.z=Math.max(-70,Math.min(66,state.player.z));
    // terrace height from nearest district
    var best=1e9,bd=RW.DISTRICTS[1];
    RW.DISTRICTS.forEach(function(d){var q=Math.hypot(d.x-state.player.x,d.z-state.player.z);
      if(q<best){best=q;bd=d;}});
    state.player.y+=(bd.y-0.5-state.player.y)*Math.min(1,dt*3);
  }
  if(state.mode==='cart'){
    state.player.set(state.cartX,4.6,56);
  }
  if(state.mode==='lift'){
    var p=refs.lift.a.clone().lerp(refs.lift.b,state.liftT);
    state.player.set(p.x,p.y+19.5,p.z);
  }
  // cart timetable: runs the road, stops at stations
  state.cartX+=state.cartDir*dt*13;
  if(state.cartX>240)state.cartDir=-1; if(state.cartX<-240)state.cartDir=1;
  state.liftT+=dt*0.022; if(state.liftT>1)state.liftT=0;
  // cloud physics: tow target above-left of player, wind drift
  var wind = state.clockMin>16*60+20 ? 7 : 3.2;
  if(!state.anchored){
    var target=new THREE.Vector3(state.player.x-16,state.player.y+42,state.player.z-22);
    state.cloudVel.lerp(target.clone().sub(state.cloud).multiplyScalar(0.55),Math.min(1,dt*1.4));
  } else {
    state.cloudVel.lerp(new THREE.Vector3(wind*0.25,0,0),Math.min(1,dt));
  }
  state.cloud.add(state.cloudVel.clone().multiplyScalar(dt));
  state.cloud.y+=( (state.player.y+42)-state.cloud.y)*Math.min(1,dt*0.8);
  // rain feeds plots, sun dries them
  var rate=(state.storm>0?0.09:state.drizzle?0.02:0.045)*dt;
  if(state.storm>0)state.storm-=dt;
  RW.PLOTS.forEach(function(p){
    var d=Math.hypot(p.x-state.cloud.x,p.z-state.cloud.z);
    if(d<30&&state.water>0) p.moisture=Math.min(1,p.moisture+rate*(1-d/34));
    else if(state.greenLane&&p.district<=3) p.moisture=Math.max(0.62,p.moisture-dt*0.0002); // rained lane never dries back
    else p.moisture=Math.max(0.04,p.moisture-dt*0.0016);
  });
  state.water=Math.max(0,state.water-dt*(state.drizzle?0.10:0.22));
  // contract 7 completes when Sunstep greens
  var sun=RW.PLOTS.filter(function(p){return p.district===4;});
  if(state.contract===7&&sun.every(function(p){return p.moisture>0.45;})){
    state.contract=8; state.chimes+=30;
    RW.toast('CONTRACT 7/24 DONE — Sunstep drinks! +30 chimes');
  }
  // rival races toward driest district
  state.rivalT+=dt*0.05;
  // HUD text
  var mm=Math.max(0,Math.floor(state.bell/60)), ss=Math.max(0,Math.floor(state.bell%60));
  if(!state.over&&!state.bannerLock) document.getElementById('banner').textContent=
    (mm<10?'0':'')+mm+':'+(ss<10?'0':'')+ss+' TO THE SUN-BELL — SUNSTEP LOSES 40 SEED';
  document.getElementById('chip').innerHTML= state.mode==='cart'
    ? 'CARGO 5 SEED SACKS · CLOUD-WATER '+Math.round(state.water)+'%'+
      '<small>fare 2 chimes · arrives 16:31 · store locks 16:40</small>'
    : 'CLOUD-WATER '+Math.round(state.water)+'% · CHIMES '+state.chimes+' · CONTRACT '+state.contract+'/24'+
      '<small>Rain for Sunstep 640 m · pays 30 chimes · meet Maren 16:40</small>';
  var c=RW.CONTRACTS[state.contract-1]; if(state.contractLock) c=null; if(c){
  document.getElementById('contract').textContent='CONTRACT '+state.contract+'/24 · '+c.title+
    ' · '+Math.round(Math.hypot(RW.DISTRICTS[c.district].x-state.player.x,
      RW.DISTRICTS[c.district].z-state.player.z)*2.42)+' m · pays '+c.pay+' chimes'; }
};
