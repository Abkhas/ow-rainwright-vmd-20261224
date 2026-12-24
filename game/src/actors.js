// SPDX-License-Identifier: MIT
// Acting figures: Rainwright, living cloud, NPCs, sail-cart, rope-lift, interior.
window.RW = window.RW || {};
RW.figure = function(coat,hat,scale){
  var g=new THREE.Group(); var s=scale||1;
  var legs=new THREE.Group();
  var legL=RW.box(0.55,2.6,0.55,0x4a3a2a,-0.45,1.3,0), legR=RW.box(0.55,2.6,0.55,0x4a3a2a,0.45,1.3,0);
  legL.geometry.translate(0,-1.3,0); legL.position.y=2.6;
  legR.geometry.translate(0,-1.3,0); legR.position.y=2.6;
  legs.add(legL); legs.add(legR); g.add(legs);
  var body=RW.cyl(0.85,1.35,3.4,coat,0,4.3,0,9); g.add(body);
  var belt=RW.cyl(1.02,1.08,0.5,0x5a3d22,0,3.4,0,9); g.add(belt);
  var armL=RW.box(0.45,2.9,0.45,coat,-1.25,4.6,0), armR=RW.box(0.45,2.9,0.45,coat,1.25,4.6,0);
  armL.geometry.translate(0,-1.45,0); armL.position.y=5.9;
  armR.geometry.translate(0,-1.45,0); armR.position.y=5.9;
  g.add(armL); g.add(armR);
  var head=new THREE.Mesh(new THREE.SphereGeometry(0.78,12,10),RW.mat(0xe8b088));
  head.position.y=6.9; head.castShadow=true; g.add(head);
  var brim=RW.cyl(1.5,1.5,0.18,hat,0,7.45,0,14); g.add(brim);
  g.add(RW.cyl(0.85,0.95,0.9,hat,0,7.95,0,12));
  g.add(RW.box(1.1,1.5,0.5,0x8a5a2b,0,4.7,-1.05)); // seed satchel
  var scarf=RW.box(0.5,2.2,0.18,0xc02a20,0.85,5.2,-1.1); scarf.rotation.x=0.55; scarf.rotation.z=-0.25; g.add(scarf);
  g.add(RW.cyl(1.02,1.08,0.55,0xc02a20,0,6.15,0,10)); // scarf ring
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
    new THREE.MeshBasicMaterial({color:0x7fc4e8,transparent:true,opacity:0.20,side:THREE.DoubleSide,depthWrite:false}));
  cone.position.y=-26; g.add(cone);
  // rain streaks
  var rainGeo=new THREE.BufferGeometry(); var pts=[];
  for(var i=0;i<700;i++){ var r=Math.sqrt(Math.random())*15, a=Math.random()*Math.PI*2;
    pts.push(Math.cos(a)*r,-6-Math.random()*40,Math.sin(a)*r); }
  rainGeo.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
  var rain=new THREE.Points(rainGeo,new THREE.PointsMaterial({color:0x9fdcff,size:1.15,transparent:true,opacity:0.95}));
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
  g.add(RW.box(9,1.2,4.6,0x8a5a2b,0,2.2,0));
  g.add(RW.box(9,1.6,0.4,0xa8763e,0,3.4,2.2)); g.add(RW.box(9,1.6,0.4,0xa8763e,0,3.4,-2.2));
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
  var floor=RW.box(46,1,34,0x9a7648,0,0,0); g.add(floor);
  for(var i=0;i<9;i++) g.add(RW.box(46,0.3,0.5,0x7a5a34,0,0.6,-16+i*4));
  g.add(RW.box(46,20,1.5,0xe8d8b8,0,10,-17));            // back wall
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
