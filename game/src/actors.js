// SPDX-License-Identifier: MIT
// Acting figures: Rainwright, living cloud, NPCs, sail-cart, rope-lift, interior.
window.RW = window.RW || {};
RW.figure = function(coat,hat,scale){
  // polish10 hero modelling: face, beard, flared coat with trim/buttons,
  // tapered limbs, boots, hands, strap+satchel, two scarf tails.
  var g=new THREE.Group(); var s=scale||1;
  var skin=0xe8b088, dark=0x3a2a1c;
  function limb(r1,r2,len,c){
    var m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,len,9),RW.mat(c));
    m.geometry.translate(0,-len/2,0); m.castShadow=true; return m;
  }
  var legL=limb(0.34,0.26,2.6,0x4a3a2a), legR=limb(0.34,0.26,2.6,0x4a3a2a);
  legL.position.set(-0.45,2.6,0); legR.position.set(0.45,2.6,0);
  [legL,legR].forEach(function(leg){
    var boot=RW.box(0.52,0.42,1.05,0x2e2014,0,-2.42,0.24); leg.add(boot);
    var cuff=RW.cyl(0.34,0.38,0.4,0x6b4a2a,0,-2.05,0,9); leg.add(cuff);
    g.add(leg);
  });
  // flared coat skirt + torso + collar
  var coatMat=RW.tmat('plaster',coat,2,2); // woven-cloth speckle, not flat colour
  var skirt=new THREE.Mesh(new THREE.CylinderGeometry(1.02,1.62,1.7,12),coatMat);
  skirt.position.y=3.15; skirt.castShadow=true; g.add(skirt);
  var hem=new THREE.Mesh(new THREE.TorusGeometry(1.58,0.11,7,18),RW.mat(0xc02a20));
  hem.rotation.x=Math.PI/2; hem.position.y=2.38; g.add(hem);
  var body=new THREE.Mesh(new THREE.CylinderGeometry(0.92,1.05,2.6,12),coatMat);
  body.position.y=5.1; body.castShadow=true; g.add(body);
  var chest=RW.box(0.34,2.3,0.14,0xc02a20,0,5.15,0.98); g.add(chest); // coat placket
  for(var bi=0;bi<3;bi++){ var btn=new THREE.Mesh(new THREE.SphereGeometry(0.13,8,6),
    new THREE.MeshStandardMaterial({color:0xf0b83a,emissive:0x8a5a10,emissiveIntensity:0.5}));
    btn.position.set(0,5.85-bi*0.72,1.08); g.add(btn); }
  var belt=RW.cyl(1.08,1.12,0.52,0x5a3d22,0,4.05,0,12); g.add(belt);
  g.add(RW.box(0.55,0.4,0.16,0xf0b83a,0,4.05,1.1)); // buckle
  var collar=new THREE.Mesh(new THREE.TorusGeometry(0.72,0.24,8,14),RW.mat(0xc02a20));
  collar.rotation.x=Math.PI/2-0.25; collar.position.y=6.42; g.add(collar);
  var armL=limb(0.4,0.28,2.9,coat), armR=limb(0.4,0.28,2.9,coat);
  armL.material=coatMat; armR.material=coatMat;
  armL.position.set(-1.18,6.05,0); armR.position.set(1.18,6.05,0);
  [armL,armR].forEach(function(arm){
    var cuff2=RW.cyl(0.34,0.38,0.45,0xc02a20,0,-2.55,0,9); arm.add(cuff2);
    var hand=new THREE.Mesh(new THREE.SphereGeometry(0.34,10,8),RW.mat(skin));
    hand.position.y=-3.05; hand.castShadow=true; arm.add(hand);
    g.add(arm);
  });
  // head with a face: eyes, nose, beard, hair
  var head=new THREE.Mesh(new THREE.SphereGeometry(0.8,16,13),RW.mat(skin));
  head.position.y=7.15; head.castShadow=true; g.add(head);
  [-0.3,0.3].forEach(function(ex){
    var eye=new THREE.Mesh(new THREE.SphereGeometry(0.1,8,6),RW.mat(dark));
    eye.position.set(ex,7.28,0.74); g.add(eye);
    var brow=RW.box(0.3,0.09,0.08,0x5a3d22,ex,7.5,0.75); g.add(brow);
  });
  var nose=new THREE.Mesh(new THREE.ConeGeometry(0.16,0.42,8),RW.mat(0xd89a6c));
  nose.rotation.x=Math.PI/2; nose.position.set(0,7.08,0.85); g.add(nose);
  var beard=new THREE.Mesh(new THREE.SphereGeometry(0.62,12,9),RW.mat(0x6b4423));
  beard.scale.set(1,1.25,0.78); beard.position.set(0,6.62,0.34); beard.castShadow=true; g.add(beard);
  [-0.72,0.72].forEach(function(hx){
    var hair=RW.box(0.3,1.15,0.7,0x6b4423,hx,7.0,-0.08); g.add(hair); });
  var brim=RW.cyl(1.55,1.6,0.16,hat,0,7.72,0,16); g.add(brim);
  g.add(RW.cyl(0.86,0.98,0.95,hat,0,8.2,0,14));
  g.add(RW.cyl(1.0,1.02,0.3,0xc02a20,0,7.92,0,14)); // hat band
  var feather=RW.box(0.1,1.15,0.34,0x2e9db8,0.95,8.35,-0.2);
  feather.rotation.z=-0.4; g.add(feather);
  // diagonal strap + seed satchel with flap
  var strap=RW.box(0.3,3.1,0.1,0x5a3d22,0,5.2,1.02); strap.rotation.z=0.62; g.add(strap);
  g.add(RW.tbox(1.25,1.6,0.55,'wood',0xc8a878,-1.15,3.9,0.55));
  g.add(RW.box(1.3,0.55,0.6,0x8a5a2b,-1.15,4.62,0.55));
  // two scarf tails streaming behind
  [[0.75,-0.32],[0.25,0.18]].forEach(function(sc,i){
    var tail=RW.box(0.46,2.5-i*0.5,0.16,0xc02a20,sc[0],5.35,-1.15);
    tail.rotation.x=0.62; tail.rotation.z=sc[1]; g.add(tail); });
  var pack=RW.tbox(1.7,2.3,0.75,'wood',0xd8b088,0,5.0,-1.18); g.add(pack);
  g.add(RW.box(1.78,0.6,0.8,0x8a5a2b,0,6.05,-1.18)); // pack flap
  var emblem=new THREE.Mesh(new THREE.CylinderGeometry(0.52,0.52,0.14,16),
    new THREE.MeshStandardMaterial({color:0xf0b83a,emissive:0x9a6a10,emissiveIntensity:0.65}));
  emblem.rotation.x=Math.PI/2; emblem.position.set(0,5.05,-1.6); g.add(emblem);
  var coil=new THREE.Mesh(new THREE.TorusGeometry(0.55,0.17,8,16),RW.mat(0xc9a86a));
  coil.position.set(0.95,4.1,-1.15); coil.rotation.y=0.5; g.add(coil);
  var roll=RW.cyl(0.42,0.42,1.9,0x2e9db8,0,6.55,-1.2,10);
  roll.rotation.z=Math.PI/2; g.add(roll); // bedroll on top of the pack
  g.scale.setScalar(s);
  g.userData={legL:legL,legR:legR,armL:armL,armR:armR,body:body};
  return g;
};
RW.walkPose = function(fig,t,amp){
  var u=fig.userData, a=amp==null?0.55:amp;
  u.legL.rotation.x=Math.sin(t)*a; u.legR.rotation.x=-Math.sin(t)*a;
  u.armL.rotation.x=-Math.sin(t)*a*0.8; u.armR.rotation.x=Math.sin(t)*a*0.8;
};
RW.buildCloud = function(scene){
  var g=new THREE.Group();
  var puffs=[[0,0,0,9],[8,1,2,7],[-8,0.5,-1,7.5],[4,3,-4,6],[-4,3.4,4,6.5],[12,-0.5,-3,5],[-13,-0.5,3,5.5],[0,-2.5,0,8]];
  puffs.forEach(function(p,i){
    var m=new THREE.Mesh(new THREE.SphereGeometry(p[3],14,11),
      new THREE.MeshStandardMaterial({color:p[1]<0?0x9fc2de:(i%2?0xfff1dc:0xdcecf8),roughness:1,flatShading:true,emissive:p[1]<0?0x527a99:0x9a7a4e,emissiveIntensity:p[1]<0?0.7:0.45}));
    m.position.set(p[0],p[1],p[2]); m.scale.y=0.62; m.castShadow=true; g.add(m);
  });
  // rain cone
  var cone=new THREE.Mesh(new THREE.ConeGeometry(17,44,20,1,true),
    new THREE.MeshBasicMaterial({color:0x3f9fd8,transparent:true,opacity:0.20,side:THREE.DoubleSide,depthWrite:false}));
  cone.position.y=-26; g.add(cone);
  // rain streaks
  var rainGeo=new THREE.BufferGeometry(); var pts=[];
  for(var i=0;i<700;i++){ var r=Math.sqrt(Math.random())*15, a=Math.random()*Math.PI*2;
    pts.push(Math.cos(a)*r,-6-Math.random()*40,Math.sin(a)*r); }
  rainGeo.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
  var rain=new THREE.Points(rainGeo,new THREE.PointsMaterial({color:0xbfeaff,size:1.7,transparent:true,opacity:0.95}));
  g.add(rain);
  // huge ground shadow blob (plus real shadow)
  var shadow=new THREE.Mesh(new THREE.CircleGeometry(19,24),
    new THREE.MeshBasicMaterial({color:0x1c3a4a,transparent:true,opacity:0.30,depthWrite:false}));
  shadow.rotation.x=-Math.PI/2;
  scene.add(g); scene.add(shadow);
  return {group:g,cone:cone,rain:rain,shadow:shadow};
};
RW.buildCart = function(scene){
  var g=new THREE.Group();
  g.add(RW.tbox(9,1.2,4.6,'wood',0xd8b088,0,2.2,0));
  g.add(RW.tbox(9,1.6,0.4,'wood',0xe2c096,0,3.4,2.2)); g.add(RW.tbox(9,1.6,0.4,'wood',0xe2c096,0,3.4,-2.2));
  [[-3.4,2.4],[3.4,2.4],[-3.4,-2.4],[3.4,-2.4]].forEach(function(w){
    var wheel=new THREE.Mesh(new THREE.TorusGeometry(1.9,0.38,8,18),RW.mat(0x5a3d22));
    wheel.position.set(w[0],1.9,w[1]); wheel.castShadow=true; g.add(wheel);
    var hub=new THREE.Mesh(new THREE.CylinderGeometry(0.45,0.45,0.5,10),RW.mat(0xf0b83a));
    hub.rotation.x=Math.PI/2; hub.position.set(w[0],1.9,w[1]); g.add(hub);
  });
  g.add(RW.cyl(0.22,0.3,13,0x7a5a34,0,8.5,0,7));
  var sail=RW.box(8.6,10,0.18,0xf6ead0,0,9.8,0);
  sail.material=new THREE.MeshStandardMaterial({color:0xf6ead0,roughness:0.85,
    emissive:0x8a6a3a,emissiveIntensity:0.38}); g.add(sail);
  var belly=RW.box(6.4,8.2,0.16,0xfff6e0,0.4,9.4,0.5); belly.rotation.y=0.16;
  belly.material=new THREE.MeshStandardMaterial({color:0xfff6e0,roughness:0.85,
    emissive:0x9a7a44,emissiveIntensity:0.42}); g.add(belly);
  var stripe=RW.box(8.6,2.4,0.22,0xd8543a,0,13.2,0.72); g.add(stripe);
  var stripe2=RW.box(8.6,1.1,0.22,0x2e9db8,0,6.2,0.72); g.add(stripe2);
  var sunMark=new THREE.Mesh(new THREE.CylinderGeometry(1.7,1.7,0.24,18),
    new THREE.MeshStandardMaterial({color:0xf0b83a,emissive:0xb87a10,emissiveIntensity:0.7}));
  sunMark.rotation.x=Math.PI/2; sunMark.position.set(-2.4,9.9,0.78); g.add(sunMark);
  var flag=RW.box(3.6,1.4,0.12,0xe8a33a,2,15.6,0); g.add(flag);
  // rigging mast-top -> bow/stern, bow lantern, driver bench: a vehicle under way
  var rigMat=new THREE.LineBasicMaterial({color:0x3a2a18});
  [[4.6,3.2],[-4.6,3.2]].forEach(function(p){
    var rg=new THREE.BufferGeometry().setFromPoints(
      [new THREE.Vector3(0,15,0),new THREE.Vector3(p[0],p[1],0)]);
    g.add(new THREE.Line(rg,rigMat));
  });
  var bowLamp=new THREE.Mesh(new THREE.SphereGeometry(0.62,10,8),
    new THREE.MeshStandardMaterial({color:0xffd23a,emissive:0xff9a1e,emissiveIntensity:1.8}));
  bowLamp.position.set(5,4.4,0); g.add(bowLamp);
  g.add(RW.box(2.2,0.5,3.6,0x6b4a2a,3.4,3.6,0));
  // dust trail + wind streaks behind the wheels: speed you can see in a still
  for(var di=0;di<7;di++){
    var dust=new THREE.Mesh(new THREE.SphereGeometry(0.8+di*0.3,10,8),
      new THREE.MeshStandardMaterial({color:0xe8d2a8,transparent:true,opacity:0.38-di*0.04,roughness:1}));
    dust.position.set(-5.2-di*1.7,0.9+di*0.28,(di%2?2.3:-2.3)); dust.scale.y=0.5; g.add(dust);
  }
  for(var wi=0;wi<4;wi++){
    var streak=RW.box(3.6-wi*0.5,0.09,0.09,0xffffff,-7.5-wi*1.3,5+wi*2.1,2.9);
    streak.castShadow=false; g.add(streak);
  }
  for(var i=0;i<5;i++) g.add(RW.cyl(0.8,0.95,1.6,0xc9a86a,-3+i*1.7,3.6,-1.1,8)); // seed sacks
  scene.add(g);
  return {group:g,sail:sail,flag:flag};
};
RW.buildLift = function(scene){
  var g=new THREE.Group();
  var a=new THREE.Vector3(-52,12,44), b=new THREE.Vector3(38,34,-30);
  [a,b].forEach(function(p){
    g.add(RW.box(2,20,2,0x7a5a34,p.x-4,p.y+8,p.z)); g.add(RW.box(2,20,2,0x7a5a34,p.x+4,p.y+8,p.z));
    g.add(RW.box(11,1.6,2,0x8a5a2b,p.x,p.y+18,p.z));
  });
  var cableGeo=new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(a.x,a.y+18,a.z), new THREE.Vector3(b.x,b.y+18,b.z)]);
  g.add(new THREE.Line(cableGeo,new THREE.LineBasicMaterial({color:0x3a3a3a})));
  var cabin=new THREE.Group();
  cabin.add(RW.box(6,1,5,0x8a5a2b,0,0,0));
  cabin.add(RW.box(6,3.4,0.35,0xa8763e,0,2.2,2.4)); cabin.add(RW.box(6,3.4,0.35,0xa8763e,0,2.2,-2.4));
  cabin.add(RW.cone(4.6,2.6,0xb5522f,0,5.4,0,4));
  cabin.add(RW.cyl(0.18,0.18,5,0x3a3a3a,0,7.5,0,6));
  g.add(cabin); scene.add(g);
  return {group:g,cabin:cabin,a:a,b:b};
};
RW.buildInterior = function(scene){
  // seed-store interior at Lowmill, enclosed room south of valley
  var g=new THREE.Group(); g.position.set(-48,10,150);
  var floor=RW.tbox(46,1,34,'wood',0xd8b088,0,0,0); g.add(floor);
  for(var i=0;i<9;i++) g.add(RW.box(46,0.3,0.5,0x7a5a34,0,0.6,-16+i*4));
  g.add(RW.tbox(46,20,1.5,'plaster',0xf2e4c4,0,10,-17)); // back wall
  g.add(RW.box(1.5,20,34,0xe0cfa8,-23,10,0));
  g.add(RW.box(1.5,20,34,0xe0cfa8,23,10,0));
  for(i=0;i<5;i++) g.add(RW.box(46,1.4,1.6,0x6b4a2a,0,19.5,-14+i*7)); // ceiling beams
  g.add(RW.box(46,1,34,0x8a6a42,0,20.6,0));
  // shelves with seed jars
  for(var s=0;s<3;s++){
    g.add(RW.box(30,0.7,3,0x7a5a34,-4,4+s*4.4,-14.8));
    for(var j=0;j<9;j++){
      g.add(RW.cyl(1.05,1.2,2.6,[0xe8a33a,0x7dc24e,0xd8543a,0x2e9db8][(j+s)%4],-17+j*3.3,5.7+s*4.4,-14.8,9));
      g.add(RW.cyl(0.7,0.7,0.5,0x5a3d22,-17+j*3.3,7.2+s*4.4,-14.8,8));
    }
  }
  // counter + sacks + scale
  g.add(RW.box(26,4.6,5,0x8a5a2b,0,2.3,-6));
  g.add(RW.box(27,0.7,6,0xa8763e,0,4.9,-6));
  for(i=0;i<7;i++) g.add(RW.cyl(1.7,2.1,3.4,i%2?0xc9a86a:0xb59a5e,-18+i*6,1.7,6+(i%2)*5,9));
  g.add(RW.cyl(0.25,0.25,7,0x8a8a8a,10,8.4,-6,7));
  g.add(RW.box(7,0.4,0.4,0x8a8a8a,10,11.8,-6));
  g.add(RW.cyl(1.9,1.2,1,0xf0b83a,6.6,10.4,-6,10)); g.add(RW.cyl(1.9,1.2,1,0xf0b83a,13.4,10.4,-6,10));
  // hanging lamps
  [-13,0,13].forEach(function(x){
    g.add(RW.cyl(0.12,0.12,5,0x3a3a3a,x,17,0,6));
    var lamp=new THREE.Mesh(new THREE.SphereGeometry(0.68,12,10),
      new THREE.MeshStandardMaterial({color:0xffd98a,emissive:0xffb84a,emissiveIntensity:1.6}));
    lamp.position.set(x,14.2,0); g.add(lamp);
  });
  // window glow panels on side walls
  [-22.2,22.2].forEach(function(wx,i){
    var win=new THREE.Mesh(new THREE.BoxGeometry(0.4,7,9),
      new THREE.MeshStandardMaterial({color:0xffe2a8,emissive:0xffc878,emissiveIntensity:0.9}));
    win.position.set(wx,12,i?4:-4); g.add(win); });
  g.traverse(function(o){ o.castShadow=false; o.receiveShadow=false; });
  scene.add(g);
  return g;
};
