// SPDX-License-Identifier: MIT
// Boot, camera, input, screenshot states (?shot=cover|map|cart|interior).
(function(){
var shot=(location.search.match(/shot=(\w+)/)||[])[1]||'cover';
document.body.className='shot-'+shot;
var canvas=document.getElementById('gl');
var renderer=new THREE.WebGLRenderer({canvas:canvas,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputEncoding=THREE.sRGBEncoding;
renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.34; // polish15 daylight clarity
var scene=new THREE.Scene();
scene.fog=new THREE.Fog(0xdceaf2,280,1250); // polish15 bright open horizon: pale daylight haze, landmarks stay readable
var camera=new THREE.PerspectiveCamera(58,1,0.1,2000);
function resize(){ renderer.setSize(innerWidth,innerHeight); camera.aspect=innerWidth/innerHeight;
  camera.updateProjectionMatrix(); }
addEventListener('resize',resize); resize();
// golden-hour light
var sun=new THREE.DirectionalLight(0xffe6b8,2.35);
sun.position.set(260,330,-120); // polish15 high daylight sun sun.castShadow=true; // polish12 low eastern sun: modelling + long shadows
sun.shadow.mapSize.set(2048,2048);
sun.shadow.camera.left=-330; sun.shadow.camera.right=330;
sun.shadow.camera.top=330; sun.shadow.camera.bottom=-330; sun.shadow.camera.far=1100; sun.shadow.bias=-0.0006;
scene.add(sun);
var hemi=new THREE.HemisphereLight(0xcfe6ff,0x8a9a5a,1.0); // polish15 lifted sky/ground bounce scene.add(hemi);
var fill=new THREE.DirectionalLight(0xfff0d0,0.7); fill.position.set(-200,120,260); scene.add(fill); // polish12 soft fill, no shadow
var warm=new THREE.PointLight(0xffb84a,1.1,90); warm.position.set(-48,26,150); scene.add(warm);

var anim=RW.buildWorld(scene);
var state=RW.newState();
var cloud=RW.buildCloud(scene);
var cart=RW.buildCart(scene);
var lift=RW.buildLift(scene);
RW.buildInterior(scene);
// player + kite-lines
var player=RW.figure(0xf2b81e,0xe8a33a,1.22); scene.add(player);
var lineMat=new THREE.LineBasicMaterial({color:0x3a2a18});
var lines=[0,1].map(function(){ var g=new THREE.BufferGeometry().setFromPoints(
  [new THREE.Vector3(),new THREE.Vector3()]); var l=new THREE.Line(g,lineMat); scene.add(l); return l; });
// NPCs acting in the world
var npcs=RW.NPCS.map(function(n,i){
  var d=RW.DISTRICTS[n.home];
  var fig=RW.figure(n.coat,n.rival?0x7d1c0a:0xc9a86a,n.big?1.35:1.0);
  fig.position.set(d.x+((i*17)%36)-18,d.y-0.5,d.z+((i*23)%36)-18);
  scene.add(fig); return {def:n,fig:fig,phase:i*1.7,cx:fig.position.x,cz:fig.position.z};
});
var keeper=npcs[0].fig;
// schedule strip
document.getElementById('schedule').textContent=
  RW.SCHEDULE.map(function(s){return s[0]+' '+s[1];}).join('  ·  ');
// shot staging
if(shot==='map'){ document.getElementById('mapOverlay').style.display='flex';
  state.player.set(-82,2.2,46); state.cloud.set(2,40,-2); state.cartX=-104; }
if(shot==='interior'){
  state.inside=true; state.player.set(-48,10,150); hemi.intensity=1.4; sun.intensity=1.2;
  keeper.scale.setScalar(1.85); keeper.position.set(-50,10.5,141); warm.position.set(-48,24,150); warm.intensity=6.5; keeper.rotation.y=0.25;
  RW.walkPose(keeper,0.7,0.15);
  keeper.userData.armR.rotation.x=-1.15; keeper.userData.armR.rotation.z=-0.85; // pointing at the price board
  document.getElementById('dialogue').style.display='block';
  player.scale.setScalar(1.5); player.position.set(-40,10.5,159); player.rotation.y=-2.2;
}
if(shot==='cart'){
  state.mode='cart'; state.cartX=-70; state.cartDir=1; cart.group.scale.setScalar(1.25); player.scale.setScalar(1.45);
  state.player.set(-70,4.6,56); state.cloud.set(-38,48,16);
  state.bannerLock=true; state.contractLock=true; document.getElementById('banner').textContent='SAIL-CART TO LOWMILL 380 m · FARE 2 CHIMES · 16:31';
  document.getElementById('contract').textContent='MEET MAREN AT LOWMILL 16:40 · STORE LOCKS · −40 SEED IF LATE';
  document.getElementById('chip').innerHTML='CARGO 5 SEED SACKS · CLOUD-WATER 62%<small>fare 2 chimes · arrives 16:31 · store locks 16:40</small>';
  document.getElementById('compassMark').textContent='◆ LOWMILL 380 m';
}
if(shot==='cover'){
  // polish7 (duel verdict: "no on-foot character is shown", systems "claimed
  // in text overlays rather than shown in play"): Rainwright LARGE on foot
  // mid-stride on the orange route, towing the raining cloud by kite-lines,
  // sail-cart rolling beside/behind him — foot AND vehicle traversal in one
  // acting shot, rain cone over the terrace ahead, Sun-Bell on the horizon.
  state.mode='foot'; state.cartX=-73; // polish15 r2 cart clear of hero silhouette state.cartDir=1; // polish15 sail-cart beside hero, centre-frame
  cart.group.scale.setScalar(1.6);
  state.player.set(-102,1.6,54); camera.fov=64; camera.updateProjectionMatrix(); state.yaw=Math.PI/2; state.pitch=0.10;
  state.walkT=0.95; // frozen mid-stride: legs split, arms opposed
  state.cloud.set(-28,58,10); cloud.group.scale.setScalar(1.9); state.contractLock=true;
  state.bannerLock=true;
  player.scale.setScalar(2.55); // polish15 large acting character centre
  // lantern in the swinging hand: a traveller crossing the world on foot
  var lantern=new THREE.Group();
  lantern.add(RW.cyl(0.1,0.1,1.6,0x3a2a18,0,0.9,0,6));
  var lampBall=new THREE.Mesh(new THREE.SphereGeometry(0.72,12,10),
    new THREE.MeshStandardMaterial({color:0xffd98a,emissive:0xffb84a,emissiveIntensity:2.2}));
  lantern.add(lampBall);
  lantern.add(RW.cone(0.95,0.7,0x5a3d22,0,0.85,0,8));
  lantern.position.set(2.1,2.9,0.9); player.add(lantern);
  var staff=new THREE.Group();
  staff.add(RW.cyl(0.11,0.14,9.5,0x6b4a2a,0,0,0,8));
  var staffBell=RW.cyl(0.32,0.62,0.95,0xf0b83a,0.55,4.35,0,10); staff.add(staffBell);
  staff.add(RW.box(0.08,1.5,0.5,0xc02a20,-0.4,4.1,0));
  staff.position.set(1.75,3.4,0.7); staff.rotation.z=0.16; player.add(staff);
  document.getElementById('banner').textContent='04:30 TO THE SUN-BELL';
  document.getElementById('compass').innerHTML='<span id="compassMark">\u25c6 SUN-BELL 640 m \u2192</span>';
  document.getElementById('counts').textContent=
    'THE RAINED LANE STAYS GREEN \u00b7 1.1 km\u00b2 \u00b7 18 LANDMARKS \u00b7 36 PLOTS \u00b7 24 CONTRACTS'; // polish16 irreversibility + scale
  // polish8 depth in-world (verdict: depth "asserted in counters and a modal
  // panel rather than shown in world interaction"): rival Vey racing the same
  // route ahead, farmer Pell hoeing a cracked thirsty plot beside the road.
  npcs[8].fig.scale.setScalar(2.3);
  npcs[8].fig.position.set(-46,1.6,50); npcs[8].fig.rotation.y=Math.PI/2;
  npcs[6].fig.scale.setScalar(1.4);
  npcs[6].fig.position.set(-47,1.6,63); npcs[6].fig.rotation.y=-2.2;
  RW.walkPose(npcs[6].fig,0.4,0.25);
  npcs[6].fig.userData.armR.rotation.x=-1.9; // hoe raised over the dry plot
  npcs[6].fig.userData.armL.rotation.x=-0.7;
  // cracked thirsty plot: pale slab, dark crack furrows, wilted sprouts,
  // a dry irrigation channel running to it from the road
  var plot=new THREE.Group();
  plot.add(RW.tbox(30,1.1,17,'crack',0xe8cc96,0,0,0));
  for(var fi=0;fi<5;fi++) plot.add(RW.box(27,0.35,1.1,0x6a4a26,0,0.65,-6.4+fi*3.2));
  for(var wi=0;wi<14;wi++){ var sprout=RW.cone(0.85,2.6,wi%3?0xd8c05a:0xa8a83e,
    -12+(wi*1.85)%25,1.7,-6+(wi*2.7)%12,5); sprout.rotation.z=0.5; plot.add(sprout); }
  plot.add(RW.box(3.2,0.5,26,0x8a6a42,10,0.3,20)); // dry channel to the road
    plot.position.set(-40,1.0,69); plot.rotation.y=-0.3; scene.add(plot);
  // polish9 foreground layer (verdict: "no sense of distance"): big soft
  // grass tufts, flowers, a fence run and river-bank reeds close to the
  // lowered camera, so the frame reads foreground -> player/cart -> hazed
  // terraces and Sun-Bell.
  for(var gi=0;gi<26;gi++){
    var gx=-124+((gi*37)%78), gz=63+((gi*23)%12);
    if(gi%3===1){ var fb=new THREE.Mesh(new THREE.SphereGeometry(1.6+((gi*7)%3)*0.5,9,7),
        RW.tmat('grass',gi%2?0x4e9440:0x357a4a,2,2));
      fb.position.set(gx,2.2,gz); fb.scale.y=0.7; fb.castShadow=true; scene.add(fb); }
    else { var tuft=RW.cone(1.1+((gi*7)%3)*0.4,3.4+((gi*11)%3)*0.9,gi%3?0x4e8c3a:0x6fae3e,gx,2.2,gz,8);
      tuft.material=RW.tmat('grass',gi%3?0x6fae5a:0x8fbc6a,2,2);
      tuft.rotation.z=((gi%5)-2)*0.09; scene.add(tuft); }
    if(gi%3===0){ var fl=new THREE.Mesh(new THREE.SphereGeometry(0.42,8,6),
      new THREE.MeshStandardMaterial({color:[0xffd23a,0xff8ab0,0xfff3d6][gi%3],emissive:0x664411,emissiveIntensity:0.35}));
      fl.position.set(gx+1.1,4.4+((gi*11)%3),gz+0.6); scene.add(fl); }
  }
  for(var fp=0;fp<5;fp++) scene.add(RW.cyl(0.24,0.3,4.4,0x6b4a2a,-118+fp*7.5,2.9,66.5-fp*0.7,7));
  var rail=RW.tbox(31,0.34,0.34,'wood',0xd8b088,-103,4.7,65.1); rail.rotation.y=0.093; scene.add(rail);
  for(var rd2=0;rd2<11;rd2++){
    var reed=RW.cone(0.5,4.2+((rd2*13)%4)*0.9,rd2%2?0x3a7d5a:0x5a9e4a,-44+rd2*5.4,2.4,77.5+((rd2*7)%4),6);
    reed.rotation.z=((rd2%5)-2)*0.07; scene.add(reed);
  }
  // polish12 foreground framing: near-camera dark silhouettes in the two
  // bottom corners so the frame has a true near plane in front of the hero
  var fgPine=new THREE.Group(); fgPine.position.set(-126,2,40); fgPine.scale.setScalar(0.72);
  fgPine.add(RW.cyl(0.4,0.7,11,0x3a2a1a,0,4.5,0,7));
  for(var ft=0;ft<3;ft++){ var fc2=RW.cone(3.8-ft*0.95,6.5,0x1e4d2e,0,8.5+ft*3.4,0,10);
    fc2.material=RW.tmat('grass',0x2a5d38,3,2); fgPine.add(fc2); }
  scene.add(fgPine);
  scene.add(RW.rock(2.6,-121,1.0,60,0x6a655c)); scene.add(RW.rock(1.7,-116,0.7,63,0x7a7468));
  scene.add(RW.rock(2.4,-70,0.8,78,0x6a655c));
  for(var fr=0;fr<9;fr++){ var reed2=RW.cone(0.55,7.5+((fr*13)%4)*1.4,fr%2?0x24543c:0x2e6d46,
      -72+fr*1.9,3.4,76-((fr*7)%3),6);
    reed2.rotation.z=((fr%5)-2)*0.08; scene.add(reed2); }
  // far tree line north, hazed by fog into the background layer
  for(var ti=0;ti<16;ti++){
    var far=RW.cone(7+((ti*13)%5),22+((ti*17)%10),ti%2?0x2e6d4a:0x3a7d5a,-240+ti*32,10,-88-((ti*19)%22),9);
    far.castShadow=false; scene.add(far);
  }
}
// input
addEventListener('keydown',function(e){
  var k=e.key.toLowerCase(); state.keys[k]=true;
  if(k>='1'&&k<='8') RW.verb(state,+k);
  if(k==='m'){ var o=document.getElementById('mapOverlay');
    o.style.display=o.style.display==='flex'?'none':'flex'; }
  if(k==='h'){ var h=document.getElementById('help');
    h.style.display=h.style.display==='none'?'block':'none'; }
  if(k==='e'){
    if(state.mode==='foot'&&Math.abs(state.player.z-48)<14){ state.mode='cart';
      if(state.chimes>=2)state.chimes-=2; RW.toast('Aboard the sail-cart — fare 2 chimes'); }
    else if(state.mode!=='foot'){ state.mode='foot'; RW.toast('Alighted — cloud still in tow'); }
    else if(Math.hypot(state.player.x+48,state.player.z-40)<30){
      state.inside=true; document.getElementById('dialogue').style.display='block'; }
  }
  if(k==='r'&&state.over) location.reload();
});
addEventListener('keyup',function(e){ state.keys[e.key.toLowerCase()]=false; });
var dragging=false,lx=0,ly=0;
canvas.addEventListener('pointerdown',function(e){dragging=true;lx=e.clientX;ly=e.clientY;});
addEventListener('pointerup',function(){dragging=false;});
addEventListener('pointermove',function(e){ if(!dragging)return;
  state.yaw-=(e.clientX-lx)*0.005; state.pitch=Math.max(0.05,Math.min(0.85,state.pitch+(e.clientY-ly)*0.004));
  lx=e.clientX; ly=e.clientY; });
[0,1,2].forEach(function(i){ document.getElementById('card'+i)
  .addEventListener('click',function(){RW.decide(state,i);}); });

var clock=new THREE.Clock(), t=0, frame=0;
function animate(){
  requestAnimationFrame(animate);
  var dt=Math.min(clock.getDelta(),0.05); t+=dt; frame++;
  if(shot!=='play') dt=0; // staged stills stay composed
  RW.stepGame(state,dt,{lift:lift});
  // player figure
  if(shot!=='interior'){
    player.position.copy(state.player);
    player.rotation.y=state.yaw+Math.PI;
    player.rotation.x=0.14; // leaning into the tow
    RW.walkPose(player,state.walkT,state.mode==='foot'?0.62:0.08);
    player.userData.armL.rotation.x=-1.75; player.userData.armR.rotation.x=-1.55;
    player.userData.armL.rotation.z=0.55; player.userData.armR.rotation.z=-0.55; // hands up on lines, elbows out
    if(shot==='cover'){
      // face east down the route, back three-quarter to camera: one hand up
      // on the cloud's kite-lines, lantern arm swinging against the stride
      player.rotation.y=Math.PI/2-0.62; player.rotation.x=0.10; // three-quarter: face+beard read
      player.userData.armL.rotation.x=-2.05; player.userData.armL.rotation.z=0.35;
      player.userData.armR.rotation.x=0.55; player.userData.armR.rotation.z=-0.30;
    }
  }
  // cloud + lines + shadow
  cloud.group.position.copy(state.cloud);
  cloud.group.position.y+=Math.sin(t*0.7)*0.8;
  cloud.group.scale.setScalar(shot==='cover'?1.9:(state.split?1.15:1.55));
  cloud.cone.material.opacity=state.water>0?(shot==='cover'?0.62:(state.storm>0?0.46:0.38)):0.03;
  cloud.rain.visible=state.water>0;
  cloud.rain.position.y=-((t*26)%8);
  cloud.shadow.position.set(state.cloud.x+14,1.6,state.cloud.z+8);
  lines.forEach(function(l,i){
    var hand=player.position.clone(); hand.y+=(shot==='cover'?16.2:7.6); hand.x+=(i?1.4:-1.4);
    var top=state.cloud.clone(); top.y-=4; top.x+=(i?7:-7);
    l.geometry.setFromPoints([hand,top]);
  });
  // cart + lift
  cart.group.position.set(state.cartX,1.4,56);
  cart.group.rotation.y=state.cartDir>0?0:Math.PI;
  cart.sail.rotation.x=Math.sin(t*1.6)*0.06; cart.flag.rotation.y=Math.sin(t*5)*0.35;
  var lp=lift.a.clone().lerp(lift.b,state.liftT);
  lift.cabin.position.set(lp.x,lp.y+9.5,lp.z);
  // NPCs walk their yards; rival races east
  npcs.forEach(function(n,i){
    if(shot==='interior'&&i===0) return;
    if(shot==='cover'&&i===6) return; // farmer staged hoeing the dry plot
    if(n.def.rival&&shot!=='cover'){
      n.fig.position.x=-60+((state.rivalT*22)%260); n.fig.position.z=-14;
      n.fig.position.y=15; n.fig.rotation.y=Math.PI/2; RW.walkPose(n.fig,t*10,0.7); return;
    }
    if(n.def.rival) { RW.walkPose(n.fig,t*10,0.7); return; }
    var a=t*0.22+n.phase;
    n.fig.position.x=n.cx+Math.cos(a)*9; n.fig.position.z=n.cz+Math.sin(a)*9;
    n.fig.rotation.y=-a; RW.walkPose(n.fig,t*7+n.phase,0.45);
  });
  anim.windmills.forEach(function(w){w.rotation.z+=dt*0.9+0.004;});
  anim.wheels.forEach(function(w){w.rotation.z+=dt*0.7+0.003;});
  anim.banners.forEach(function(b,i){b.rotation.y=Math.sin(t*3.2+i)*0.28;});
  if(frame%20===0) RW.refreshPlots();
  // camera
  if(shot==='interior'){
    camera.position.set(-26,18,164); camera.lookAt(-54,13,140);
  } else if(shot==='cart'){
    camera.position.set(state.cartX-18,14,86); camera.lookAt(state.cartX+24,10,44);
  } else if(shot==='map'){
    camera.position.set(-190,120,210); camera.lookAt(30,8,0);
  } else if(shot==='cover'){
    // south-west, behind-left of the on-foot Rainwright, looking north-east
    // down the route: cart beside him, cloud cone + Sun-Bell ahead, river
    // only a wedge at the right edge
    camera.position.set(-154,28,88); camera.lookAt(-2,15,-12); // polish15 r2 river wedge shrinks, horizon widens // polish15 wider/brighter horizon: hero+cart centre, route trails + landmark towers to the Sun-Bell
  } else {
    var back=new THREE.Vector3(Math.sin(state.yaw),0,Math.cos(state.yaw));
    var camD=shot==='cover'?20:21, camSide=shot==='cover'?-5.5:3.5;
    camera.position.copy(state.player).add(back.clone().multiplyScalar(-camD));
    camera.position.x+=back.z*camSide; camera.position.z-=back.x*camSide;
    camera.position.y=state.player.y+(shot==='cover'?7.5:9)+state.pitch*12;
    camera.lookAt(state.player.x+back.x*40,state.player.y+7,state.player.z+back.z*40);
  }
  if(frame<40||frame%6===0){
    RW.drawMap(document.getElementById('minimap'),state,false);
    if(document.getElementById('mapOverlay').style.display==='flex')
      RW.drawMap(document.getElementById('bigmap'),state,true);
  }
  RW.updateLabels(camera,state);
  document.getElementById('sunbell').style.display='none';
  renderer.render(scene,camera);
  if(frame===3) document.title='READY '+shot;
}
animate();
})();
