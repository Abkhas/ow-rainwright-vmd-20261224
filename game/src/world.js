// SPDX-License-Identifier: MIT
// Terraced valley builder: districts, plots, houses, landmarks, river, road.
window.RW = window.RW || {};
RW.mat = function(c,r){ return new THREE.MeshStandardMaterial({color:c,roughness:r==null?0.9:r,flatShading:false}); };
RW.box = function(w,h,d,c,x,y,z,ry){
  var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),RW.mat(c));
  m.position.set(x,y,z); if(ry)m.rotation.y=ry; m.castShadow=true; m.receiveShadow=true; return m;
};
RW.cone = function(r,h,c,x,y,z,seg){
  var m=new THREE.Mesh(new THREE.ConeGeometry(r,h,seg||7),RW.mat(c));
  m.position.set(x,y,z); m.castShadow=true; return m;
};
RW.cyl = function(r1,r2,h,c,x,y,z,seg){
  var m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,seg||10),RW.mat(c));
  m.position.set(x,y,z); m.castShadow=true; m.receiveShadow=true; return m;
};
// polish10 modelling richness: procedural canvas textures so terrain,
// roofs, stone and water read as materials, not flat-colour blocks.
RW._seed=7; RW.rnd=function(){ RW._seed=(RW._seed*16807)%2147483647; return RW._seed/2147483647; };
RW._texCache={};
RW.tex=function(kind,rx,ry){
  var ck=kind+'|'+(rx||1)+'|'+(ry||1);
  if(RW._texCache[ck]) return RW._texCache[ck];
  var c=document.createElement('canvas'); c.width=c.height=256;
  var g=c.getContext('2d'), R=RW.rnd;
  function speck(n,cols,s0,s1){ for(var i=0;i<n;i++){ g.fillStyle=cols[(R()*cols.length)|0];
    var s=s0+R()*(s1-s0); g.fillRect(R()*256,R()*256,s,s*(0.4+R())); } }
  if(kind==='grass'){ g.fillStyle='#7fae4a'; g.fillRect(0,0,256,256);
    speck(340,['#557f2e','#a8cc62','#486e26','#c8d878','#7fae4a','#b8a84e'],10,52);
    speck(1500,['#557f2e','#97c25c','#c2d47a','#4a7028'],1,3);
    g.strokeStyle='rgba(70,110,40,.55)'; for(var i=0;i<420;i++){ var x=R()*256,y=R()*256;
      g.beginPath(); g.moveTo(x,y); g.lineTo(x+(R()*4-2),y-4-R()*6); g.stroke(); } }
  else if(kind==='dirt'){ g.fillStyle='#c2a068'; g.fillRect(0,0,256,256);
    speck(320,['#a98a52','#d4b47c','#96763f','#e2c892'],6,26);
    speck(900,['#8a6c3c','#e8d2a0','#7a5c30'],1,3);
    g.strokeStyle='rgba(110,82,44,.5)'; g.lineWidth=7;
    [52,204].forEach(function(y){ g.beginPath(); g.moveTo(0,y);
      for(var x=0;x<=256;x+=32) g.lineTo(x,y+Math.sin(x*0.05)*5); g.stroke(); }); }
  else if(kind==='crack'){ g.fillStyle='#c8a468'; g.fillRect(0,0,256,256);
    speck(200,['#b28e52','#dcbc82','#a07c44'],8,30);
    g.strokeStyle='rgba(74,50,24,.85)'; g.lineWidth=2.4;
    for(var i=0;i<46;i++){ var x=R()*256,y=R()*256; g.beginPath(); g.moveTo(x,y);
      for(var j=0;j<5;j++){ x+=(R()*44-22); y+=(R()*44-22); g.lineTo(x,y); } g.stroke(); } }
  else if(kind==='stone'){ g.fillStyle='#cbb894'; g.fillRect(0,0,256,256);
    for(var ry2=0;ry2<6;ry2++) for(var rx2=0;rx2<4;rx2++){
      g.fillStyle=['#d8c8a4','#c2ae84','#e2d2ae','#b8a078'][(R()*4)|0];
      g.fillRect(rx2*64+((ry2%2)*32)-32,ry2*43,60,39); }
    speck(700,['#a89068','#efe0bc'],1,3); }
  else if(kind==='roof'){ g.fillStyle='#a8502f'; g.fillRect(0,0,256,256);
    for(var ry3=0;ry3<8;ry3++) for(var rx3=0;rx3<8;rx3++){
      g.fillStyle=['#b85a36','#9c4526','#c46840','#8f3e20'][(R()*4)|0];
      g.beginPath(); g.arc(rx3*32+16,ry3*32+30,17,Math.PI,0); g.fill();
      g.strokeStyle='rgba(70,30,14,.6)'; g.stroke(); }
    speck(300,['#7d3418','#d48050'],1,3); }
  else if(kind==='plaster'){ g.fillStyle='#f0e2c4'; g.fillRect(0,0,256,256);
    speck(240,['#e2d0aa','#f8eed6','#d4be92'],10,40);
    speck(600,['#c8b088','#fff6e0'],1,3);
    g.fillStyle='rgba(120,90,50,.75)'; g.fillRect(0,226,256,30); }
  else if(kind==='water'){ g.fillStyle='#1779b8'; g.fillRect(0,0,256,256);
    speck(120,['#0f66a0','#1e8cc8','#2a9ad4','#0a5488'],14,44);
    g.strokeStyle='rgba(210,240,255,.65)'; g.lineWidth=2.4;
    for(var i=0;i<70;i++){ var x=R()*256,y=R()*256,l=14+R()*36;
      g.beginPath(); g.moveTo(x,y); g.quadraticCurveTo(x+l/2,y-4-R()*4,x+l,y); g.stroke(); } }
  else if(kind==='wood'){ g.fillStyle='#8a5f34'; g.fillRect(0,0,256,256);
    for(var px=0;px<6;px++){ g.fillStyle=['#96683a','#7d552c','#a47442'][(R()*3)|0];
      g.fillRect(px*43,0,40,256); }
    g.strokeStyle='rgba(60,38,16,.55)';
    for(var i=0;i<90;i++){ var x=R()*256; g.beginPath(); g.moveTo(x,0);
      g.bezierCurveTo(x+4,85,x-4,170,x+2,256); g.stroke(); } }
  var t=new THREE.CanvasTexture(c);
  t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(rx||1,ry||1);
  t.encoding=THREE.sRGBEncoding; t.anisotropy=4; RW._texCache[ck]=t; return t;
};
RW.tmat=function(kind,tint,rx,ry){ return new THREE.MeshStandardMaterial(
  {map:RW.tex(kind,rx,ry),color:tint==null?0xffffff:tint,roughness:0.92}); };
RW.tbox=function(w,h,d,kind,tint,x,y,z,ry){
  var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),
    RW.tmat(kind,tint,Math.max(1,Math.round(w/14)),Math.max(1,Math.round(h/14))));
  m.position.set(x,y,z); if(ry)m.rotation.y=ry;
  m.castShadow=true; m.receiveShadow=true; return m;
};
RW.rock=function(s,x,y,z,tint){
  var geo=new THREE.DodecahedronGeometry(s,0), p=geo.attributes.position;
  for(var i=0;i<p.count;i++){ var f=0.78+RW.rnd()*0.45;
    p.setXYZ(i,p.getX(i)*f,p.getY(i)*(0.6+RW.rnd()*0.4),p.getZ(i)*f); }
  geo.computeVertexNormals();
  var m=new THREE.Mesh(geo,RW.tmat('stone',tint||0x9a958c,1,1));
  m.position.set(x,y,z); m.rotation.set(RW.rnd()*3,RW.rnd()*3,RW.rnd()*3);
  m.castShadow=true; m.receiveShadow=true; return m;
};
RW.buildWorld = function(scene){
  var anim={windmills:[],wheels:[],banners:[],crops:[],plotMeshes:[],trees:[]};
  // sky dome gradient
  var sky=new THREE.Mesh(new THREE.SphereGeometry(900,24,14),new THREE.ShaderMaterial({
    side:THREE.BackSide,depthWrite:false,
    vertexShader:'varying vec3 vP; void main(){vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:'varying vec3 vP; void main(){float h=normalize(vP).y*0.5+0.5;'+
      'vec3 top=vec3(0.22,0.52,0.95); vec3 mid=vec3(0.72,0.87,0.98); vec3 low=vec3(1.0,0.93,0.74);'+
      'vec3 c=h>0.54?mix(mid,top,smoothstep(0.54,0.88,h)):mix(low,mid,smoothstep(0.10,0.54,h)); gl_FragColor=vec4(c,1.0);}' // polish15 daylight sky, pale gold horizon
  }));
  scene.add(sky);
  // distant mountains
  for(var i=0;i<26;i++){
    var a=i/26*Math.PI*2, r=640+((i*73)%140);
    var m=RW.cone(90+((i*37)%70),120+((i*53)%110),i%2?0x4663a8:0x64479e,Math.cos(a)*r,30,Math.sin(a)*r-80,10);
    m.material=new THREE.MeshStandardMaterial({color:i%2?0xb9c9e6:0xc4b4dc,roughness:1}); // polish15 pale daylight mountains
    m.castShadow=false; scene.add(m);
    var cap=RW.cone(26,34,0xf4f0e6,Math.cos(a)*r,30+((120+((i*53)%110))/2)-8,Math.sin(a)*r-80,10);
    cap.castShadow=false; scene.add(cap);
  }
  // low sun disc + glow on the eastern horizon (golden hour)
  var sunDisc=new THREE.Mesh(new THREE.CircleGeometry(46,28),
    new THREE.MeshBasicMaterial({color:0xffe9a8,fog:false}));
  sunDisc.position.set(760,120,-330); sunDisc.lookAt(0,40,0); scene.add(sunDisc);
  var sunGlow=new THREE.Mesh(new THREE.CircleGeometry(105,28),
    new THREE.MeshBasicMaterial({color:0xffd98a,transparent:true,opacity:0.18,fog:false}));
  sunGlow.position.set(770,120,-338); sunGlow.lookAt(0,40,0); scene.add(sunGlow);
  // THE SUN-BELL: colossal bell arch over Sunstep, the horizon landmark
  var bell=new THREE.Group(); bell.position.set(214,2,-18); bell.scale.setScalar(1.58);
  bell.add(RW.tbox(13,86,13,'stone',0xf2dfc0,-24,43,0)); bell.add(RW.tbox(13,86,13,'stone',0xe8d2a8,24,43,0));
  bell.add(RW.box(13,86,13,0xd8543a,-24,43,0)); // warm stripe tower (overdrawn thin below)
  bell.children[2].scale.set(1.02,1,0.18); bell.children[2].position.z=6.8;
  bell.add(RW.box(74,11,15,0x8c4a2a,0,90,0));
  var bellRoof=RW.cone(34,26,0xb5522f,0,108,0,4); bellRoof.material=RW.tmat('roof',0xd8a888,8,3); bellRoof.rotation.y=Math.PI/4; bellRoof.scale.z=0.42; bell.add(bellRoof);
  var bigBell=RW.cyl(4.5,10.5,17,0xf0b83a,0,74,0,14);
  bigBell.material=new THREE.MeshStandardMaterial({color:0xf0b83a,emissive:0xcc7a10,emissiveIntensity:0.55,roughness:0.35,metalness:0.4}); bell.add(bigBell);
  bell.add(RW.cyl(11.5,12.5,2.4,0xd89a26,0,65.5,0,14));
  bell.add(RW.box(3,14,3,0x5a3d22,0,88,0));
  [-24,24].forEach(function(bx){ for(var wy=0;wy<4;wy++)
    bell.add(RW.box(4.5,7,0.6,0xffd98a,bx,20+wy*18,6.9)); });
  [-14,0,14].forEach(function(bx,i){
    var ban=RW.box(5,11,0.3,[0xe8a33a,0x2e9db8,0xd8543a][i],bx,78,8); bell.add(ban); anim.banners.push(ban); });
  scene.add(bell); anim.sunBell=bell;
  // route lanterns: glowing gold orbs on posts, player -> Sunstep (the tracked route)
  for(var ri=2;ri<=16;ri++){
    var rt=ri/16, rx=-150+rt*340, rz=50-rt*62+Math.sin(rt*5.2)*6, ry=15+rt*16;
    scene.add(RW.cyl(0.3,0.4,ry-8,0x6b4a2a,rx,(ry+8)/2-4,rz,6));
    var orb=new THREE.Mesh(new THREE.SphereGeometry(1.15,10,8),
      new THREE.MeshStandardMaterial({color:0xffd23a,emissive:0xff9a1e,emissiveIntensity:1.7}));
    orb.position.set(rx,ry,rz); scene.add(orb);
  }
  // polish6: GIANT glowing orange route ribbon ON THE ROAD the sail-cart
  // drives, curving off the road up to the Sun-Bell. Vehicle + route are
  // one acting shot; the ribbon must read at 384px.
  var routePts=[[-175,2.3,56],[-95,2.3,56],[0,2.3,56],[90,2.6,54],
    [155,9,32],[198,26.5,-15]];
  var routeMat=new THREE.MeshStandardMaterial({color:0xe86a1a,emissive:0xc85408,
    emissiveIntensity:0.55,roughness:0.7}); // polish15 wider, brighter route in frame
  for(var rp=0;rp<routePts.length-1;rp++){
    var A=routePts[rp],B=routePts[rp+1];
    var dx=B[0]-A[0],dz=B[2]-A[2],len=Math.hypot(dx,dz);
    var seg=new THREE.Mesh(new THREE.BoxGeometry(len,0.55,7.6),routeMat);
    seg.position.set((A[0]+B[0])/2,(A[1]+B[1])/2,(A[2]+B[2])/2);
    seg.rotation.y=-Math.atan2(dz,dx); seg.rotation.z=Math.atan2(B[1]-A[1],len);
    seg.receiveShadow=true; scene.add(seg);
    var disc=new THREE.Mesh(new THREE.CylinderGeometry(3.4,3.4,0.6,14),
      new THREE.MeshStandardMaterial({color:0xe89a34,emissive:0xb8640c,emissiveIntensity:0.45}));
    disc.position.set(B[0],B[1]+0.1,B[2]); scene.add(disc);
  }
  // polish15 route trails drawn on the world: pale stepping discs branch
  // off the main road up the terraces to Lowmill, Goatfall and Sunstep, so
  // the cover reads as a crossed world with choices, not one road.
  var trailMat=new THREE.MeshStandardMaterial({color:0xf6e3ae,emissive:0x9a742a,emissiveIntensity:0.5,roughness:0.8});
  [[-56,56,-48,30],[-48,30,-40,14],[20,55,34,22],[34,22,38,2],[96,53,116,30],[116,30,132,16]].forEach(function(t){
    var steps=Math.max(3,Math.round(Math.hypot(t[2]-t[0],t[3]-t[1])/9));
    for(var ts=0;ts<=steps;ts++){
      var disc2=new THREE.Mesh(new THREE.CylinderGeometry(2.7,2.7,0.5,12),trailMat);
      disc2.position.set(t[0]+(t[2]-t[0])*ts/steps,2.6+ts*0.55,t[1]+(t[3]-t[1])*ts/steps);
      disc2.receiveShadow=true; scene.add(disc2);
    }
  });
  // polish16 DRAWN ROUTES (verdict lever: 'no drawn route', no route-trade-off
  // loop shown): three priced roads branch from the hero to the Sun-Bell on
  // the terrain itself — green lane (rained, stays green), orange ridge tow,
  // teal canal cart — matching the fork cards and the valley map exactly.
  var routeCols=[0x8ef03a,0xe86a1a,0x1493b8], routeGlow=[0x4da812,0xc85408,0x0b6a8a]; // lime lane pops off grass
  RW.ROUTES.forEach(function(R,ri2){
    var mat=new THREE.MeshStandardMaterial({color:routeCols[ri2],
      emissive:routeGlow[ri2],emissiveIntensity:0.88,roughness:0.65});
    for(var pi=0;pi<R.pts.length-1;pi++){
      var A=R.pts[pi],B=R.pts[pi+1];
      var dx=B[0]-A[0],dz=B[1]-A[1],len=Math.hypot(dx,dz);
      var under=new THREE.Mesh(new THREE.BoxGeometry(len,0.5,(ri2===0?9.6:(ri2===1?8.4:6.8))+2.6),
        new THREE.MeshStandardMaterial({color:0x3a2a14,roughness:1}));
      under.position.set((A[0]+B[0])/2,ri2===0?7.2:3.25,(A[1]+B[1])/2);
      under.rotation.y=-Math.atan2(dz,dx); scene.add(under);
      var seg=new THREE.Mesh(new THREE.BoxGeometry(len,0.7,ri2===0?9.6:(ri2===1?8.4:6.8)),mat);
      seg.position.set((A[0]+B[0])/2,ri2===0?7.45:3.45,(A[1]+B[1])/2);
      seg.rotation.y=-Math.atan2(dz,dx); seg.receiveShadow=true; scene.add(seg);
      // chevron discs marching east: direction of travel reads at 384px
      for(var ci=1;ci<=3;ci++){
        var disc=new THREE.Mesh(new THREE.CylinderGeometry(2.5,2.5,0.85,3),
          new THREE.MeshStandardMaterial({color:0xfff3d6,emissive:routeGlow[ri2],emissiveIntensity:0.35}));
        disc.position.set(A[0]+dx*ci/4,ri2===0?7.6:3.35,A[1]+dz*ci/4);
        disc.rotation.y=-Math.atan2(dz,dx)+Math.PI/2; scene.add(disc);
      }
    }
    var end=new THREE.Mesh(new THREE.CylinderGeometry(4.6,4.6,0.9,16),mat);
    end.position.set(206,3.2,-14); scene.add(end);
  });
  // valley floor + river
  // polish9 terrain gradient: dark rich foreground -> warm hazed distance
  var floorGeo=new THREE.PlaneGeometry(620,300,72,36);
  var fpos=floorGeo.attributes.position, fcols=[];
  var cNear=new THREE.Color(0x5c8f36), cFar=new THREE.Color(0xaebc82), cEast=new THREE.Color(0xc09a52); // polish15 sunlit terrain
  for(var fv=0;fv<fpos.count;fv++){
    var fz=-fpos.getY(fv), fx=fpos.getX(fv); // plane local y -> world -z
    var fc=cNear.clone().lerp(cFar,Math.max(0,Math.min(1,(70-fz)/220)));
    fc.lerp(cEast,Math.max(0,Math.min(1,(fx-60)/300))*0.35);
    var fn=Math.sin(fx*0.23+fz*0.31)*Math.sin(fx*0.07-fz*0.19);
    fc.offsetHSL(fn*0.025,fn*0.08,fn*0.055);
    fcols.push(fc.r,fc.g,fc.b);
  }
  for(var fv2=0;fv2<fpos.count;fv2++){
    var lx=fpos.getX(fv2), ly=fpos.getY(fv2); // world z = -ly
    var flat=(ly<-118||ly>-34)?1:0.06; // keep road/river band level
    var hgt=(Math.sin(lx*0.021+ly*0.017)*1.6+Math.sin(lx*0.052-ly*0.043)*0.9
      +Math.sin(lx*0.11+ly*0.09)*0.35)*flat;
    fpos.setZ(fv2,hgt);
  }
  floorGeo.computeVertexNormals();
  floorGeo.setAttribute('color',new THREE.Float32BufferAttribute(fcols,3));
  var floor=new THREE.Mesh(floorGeo,new THREE.MeshStandardMaterial(
    {map:RW.tex('grass',46,22),vertexColors:true,roughness:0.95}));
  floor.rotation.x=-Math.PI/2; floor.position.y=-1.9; floor.receiveShadow=true; scene.add(floor);
  var river=new THREE.Mesh(new THREE.PlaneGeometry(600,19), // polish15 narrower river, terrain/route own the frame
    new THREE.MeshStandardMaterial({map:RW.tex('water',30,2),color:0xaed8f0,roughness:0.18,metalness:0.18,transparent:true,opacity:0.97}));
  river.rotation.x=-Math.PI/2; river.position.set(0,0.4,91); river.receiveShadow=true; scene.add(river);
  anim.river=river;
  for(i=0;i<40;i++){ var foam=RW.box(3+((i*13)%5),0.12,0.7,0xdff4ff,-290+i*15,0.55,80+((i*29)%16));
    foam.castShadow=false; scene.add(foam); }
  // sandy banks + scattered boulders so the river sits IN the terrain
  [80.5,101.5].forEach(function(bz){ var bank=RW.tbox(600,0.8,4.5,'dirt',0xe8d2a0,0,0.15,bz);
    bank.castShadow=false; scene.add(bank); });
  for(i=0;i<46;i++){ var bx2=-295+i*13+((i*37)%7), bz2=(i%2?74.5:101.5)+((i*29)%3);
    scene.add(RW.rock(0.9+((i*13)%10)*0.16,bx2,0.5,bz2)); }
  // road along z=48
  var road=RW.tbox(600,0.5,9,'dirt',0xe6d0a2,0,1.2,56); road.castShadow=false; scene.add(road);
  for(i=0;i<30;i++) scene.add(RW.box(0.5,3.4,0.5,0x7a5a34,-290+i*20,3,51.5));
  // districts: stepped terraces
  RW.DISTRICTS.forEach(function(d,di){
    for(var s=0;s<4;s++){
      var t=RW.tbox(86-s*7,5,64-s*7,'grass',[0xb8d88a,0xd8e89a,0xa8cc8a,0xe8e09a,0xf0cc8a,0xdcbc8a][di],d.x,d.y-8+s*2.6,d.z); t.material.color.offsetHSL((s-1.5)*0.012,0.03,(s%2?0.075:-0.045));
      scene.add(t);
      var wall=RW.tbox(86-s*7,1.6,1.4,'stone',0xd8c8a4,d.x,d.y-5.6+s*2.6,d.z+(64-s*7)/2);
      scene.add(wall);
    }
    // houses varied
    for(var h=0;h<7;h++){
      var hx=d.x-34+((h*23+di*11)%68), hz=d.z-30+((h*31+di*7)%58);
      if(Math.abs(hx-d.x)<9&&Math.abs(hz-d.z)<9) hx+=14;
      var hw=6+((h*3+di)%4), hh=4.5+((h+di)%3);
      scene.add(RW.tbox(hw,hh,hw*0.85,'plaster',d.wall,hx,d.y+hh/2-1,hz,(h%3)*0.3));
      var roof=RW.cone(hw*0.82,3.4,d.roof,hx,d.y+hh+0.7,hz,4); roof.rotation.y=Math.PI/4;
      roof.material=RW.tmat('roof',0xe8c0a8,4,2); scene.add(roof);
      scene.add(RW.tbox(0.9,2.2,0.9,'stone',0xc8b498,hx+hw*0.28,d.y+hh+1.6,hz-hw*0.15));
      scene.add(RW.box(1.4,2.4,0.3,0x5a3d22,hx-hw*0.18,d.y+0.4,hz+hw*0.44));
      var awn=RW.box(hw*0.62,0.18,1.7,(h+di)%2?0x2e9db8:0xd8543a,hx+hw*0.12,d.y+hh*0.72,hz+hw*0.52);
      awn.rotation.x=0.42; scene.add(awn);
      [-0.02,0.34].forEach(function(off){
        var win=new THREE.Mesh(new THREE.BoxGeometry(1.05,1.25,0.22),
          new THREE.MeshStandardMaterial({color:0xffd98a,emissive:0xffa83a,emissiveIntensity:0.85}));
        win.position.set(hx+hw*off,d.y+hh*0.42,hz+hw*0.44); scene.add(win); });
    }
    // trees
    for(var tr=0;tr<9;tr++){
      var tx=d.x-40+((tr*29+di*13)%80), tz=d.z-38+((tr*41+di*5)%76);
      var greens=[0x2e7d32,0x43a047,0x357a3e,0x5a9e3a,0x2a6d4a];
      scene.add(RW.cyl(0.32,0.55,3.8,0x6b4a2a,tx,d.y+0.9,tz,7));
      if((tr+di)%3===2){ // round orchard canopy: clustered blobs
        for(var bl2=0;bl2<4;bl2++){
          var blob=new THREE.Mesh(new THREE.SphereGeometry(2.1-((bl2*7)%3)*0.35,10,8),
            RW.tmat('grass',greens[(tr+bl2)%5],2,2));
          blob.position.set(tx+((bl2*37)%5)-2,d.y+4.6+((bl2*23)%3),tz+((bl2*29)%5)-2);
          blob.scale.y=0.82; blob.castShadow=true; scene.add(blob); anim.trees.push(blob); }
      } else { // layered pine, three shrinking tiers
        for(var tier=0;tier<3;tier++){
          var crown=RW.cone(3.1-tier*0.75+((tr+di)%3)*0.3,3.6,greens[(tr+tier)%5],
            tx,d.y+3.6+tier*1.9,tz,10);
          crown.material=RW.tmat('grass',greens[(tr+tier)%5],3,2);
          scene.add(crown); anim.trees.push(crown); }
      }
    }
    // hedge row along the top terrace edge: softens the slab silhouette
    for(var hd=0;hd<10;hd++){
      var bush=new THREE.Mesh(new THREE.SphereGeometry(1.7+((hd*13+di)%3)*0.5,9,7),
        RW.tmat('grass',[0x3a7d3a,0x4e9440,0x357a4a][hd%3],2,2));
      bush.position.set(d.x-36+hd*8,d.y+2.6,d.z+27-((hd*17)%5));
      bush.scale.y=0.72; bush.castShadow=true; scene.add(bush);
      if(hd%3===0){ var fl2=new THREE.Mesh(new THREE.SphereGeometry(0.4,8,6),
        new THREE.MeshStandardMaterial({color:0xffd23a,emissive:0x664411,emissiveIntensity:0.4}));
        fl2.position.set(bush.position.x+1.2,d.y+4.1,bush.position.z+0.8); scene.add(fl2); }
    }
    // banners on poles
    for(var b=0;b<4;b++){
      var bx=d.x-30+b*20, bz=d.z+34;
      scene.add(RW.cyl(0.16,0.16,9,0x7a5a34,bx,d.y+3.5,bz,6));
      var ban=RW.box(3.4,1.5,0.12,[0xe8a33a,0x2e9db8,0xd8543a,0x7dc24e][(b+di)%4],bx+1.8,d.y+7,bz);
      scene.add(ban); anim.banners.push(ban);
    }
  });
  // polish13 terrain breakup (verdict: "terrain reads as green squares"):
  // patchwork field ellipses in varied tones, dirt paths, hedgerow lines,
  // crop stripes and ponds laid over the flat terrace slabs.
  RW.DISTRICTS.forEach(function(d,di){
    var tones=[0x86b84a,0xb8cc5e,0xd8c86a,0xe0d088,0x9ec85a,0xc8a85e,0x74a84e,0xe8c878];
    for(var pf=0;pf<30;pf++){
      var px=d.x-30+((pf*37+di*17)%60), pz=d.z-19+((pf*29+di*11)%38);
      var patch=new THREE.Mesh(new THREE.CircleGeometry(6.5+((pf*13)%8),9),
        RW.tmat(pf%5===4?'dirt':'grass',tones[(pf+di)%8],2,2));
      patch.rotation.x=-Math.PI/2; patch.rotation.z=pf*0.7;
      patch.scale.set(1.9+((pf*7)%3)*0.5,0.85,1);
      patch.position.set(px,d.y+2.42+pf*0.004,pz);
      patch.receiveShadow=true; scene.add(patch);
    }
    // crop stripes: alternating gold/green rows on one flank
    for(var cs=0;cs<6;cs++){
      var stripe=RW.box(38,0.3,2.3,cs%2?0xe8cc72:0x86b84a,d.x-14,d.y+2.55,d.z-15+cs*2.6);
      stripe.rotation.y=0.06*(di%2?1:-1); stripe.castShadow=false; scene.add(stripe);
    }
    // winding dirt path across the terrace to the houses
    for(var dp=0;dp<7;dp++){
      var seg2=RW.tbox(9,0.24,3.4,'dirt',0xe2c892,d.x-27+dp*9,d.y+2.58,d.z+13+Math.sin(dp*1.1+di)*4);
      seg2.rotation.y=Math.cos(dp*1.1+di)*0.35; seg2.castShadow=false; scene.add(seg2);
    }
    // hedgerow: dark knobbly line along the south terrace edge
    for(var hg=0;hg<11;hg++){
      var hedge=new THREE.Mesh(new THREE.SphereGeometry(1.5+((hg*7+di)%3)*0.4,8,6),
        RW.tmat('grass',[0x2e5d2e,0x3a6d34,0x2a5d3e][hg%3],2,2));
      hedge.position.set(d.x-30+hg*6,d.y+3.1,d.z+20.5-((hg*13)%3));
      hedge.scale.y=0.66; hedge.castShadow=true; scene.add(hedge);
    }
    // field bands wrapping the south slab face (kills the square read)
    for(var fb=0;fb<5;fb++){
      var band=RW.tbox(15+((fb*7+di)%3)*4,3.2,0.5,fb%2?'grass':'dirt',
        [0xa8b84a,0xd8bc72,0x86b84a,0xc8a85e,0x9ec85a][(fb+di)%5],
        d.x-30+fb*15,d.y-0.6,d.z+32.2);
      band.castShadow=false; scene.add(band);
    }
    // pond with sandy rim in the green districts
    if(di===2||di===3){
      var rim=new THREE.Mesh(new THREE.CircleGeometry(7.5,16),RW.tmat('dirt',0xe8d2a0,3,3));
      rim.rotation.x=-Math.PI/2; rim.scale.set(1.5,0.8,1);
      rim.position.set(d.x+20,d.y+2.5,d.z-11); scene.add(rim);
      var pond=new THREE.Mesh(new THREE.CircleGeometry(6.4,16),
        new THREE.MeshStandardMaterial({map:RW.tex('water',4,2),color:0x9fd4ec,roughness:0.15,metalness:0.2}));
      pond.rotation.x=-Math.PI/2; pond.scale.set(1.5,0.8,1);
      pond.position.set(d.x+20,d.y+2.62,d.z-11); scene.add(pond);
    }
  });
  // seed plots with crop rows; colour follows moisture
  RW.PLOTS.forEach(function(p,pi){
    var g=new THREE.Group(); g.position.set(p.x,p.y-0.6,p.z);
    var soil=RW.tbox(24,1.2,24,'crack',0x9a7a52,0,0,0); g.add(soil); p.soil=soil;
    p.cropMeshes=[];
    for(var r=0;r<4;r++) for(var cc=0;cc<5;cc++){
      var crop=RW.cone(1.15,3.4,0x69b84a,-9+cc*4.5,2.1,-9+r*6,6);
      g.add(crop); p.cropMeshes.push(crop);
    }
    scene.add(g); anim.plotMeshes.push(g);
  });
  RW.refreshPlots = function(){
    RW.PLOTS.forEach(function(p){
      var m=p.moisture;
      p.state = m>0.6?'green':m>0.3?'thirsty':'cracked';
      var soilC = m>0.6?0x7a5c38:m>0.3?0xb08c5c:0xe0c496;
      p.soil.material.color.setHex(soilC);
      var cropC = m>0.6?0x4fae3e:m>0.3?0xa8b84a:0xc9a85a;
      var sc = 0.45+m*0.85;
      p.cropMeshes.forEach(function(c){ c.material.color.setHex(cropC); c.scale.set(1,sc,1); });
    });
  };
  RW.refreshPlots();
  // landmarks: distinct silhouettes
  RW.LANDMARKS.forEach(function(L,i){
    var g=new THREE.Group(); g.position.set(L.x,L.y-1,L.z); var kind=i%6;
    if(kind===0){ // bell spire
      g.add(RW.box(6,26,6,0xe8d8b8,0,13,0)); g.add(RW.cone(5,11,0xb5522f,0,31,0,4));
      g.add(RW.cyl(1.6,2.1,3,0xf0b83a,0,23,3.4,10));
    } else if(kind===1){ // kite mast
      g.add(RW.cyl(0.4,0.7,30,0x7a5a34,0,15,0,7));
      var kite=RW.box(7,9,0.2,i%2?0xe8a33a:0x2e9db8,3,27,0); kite.rotation.z=0.5; g.add(kite);
      anim.banners.push(kite);
    } else if(kind===2){ // shrine
      g.add(RW.box(9,7,9,0xd8c8a8,0,3.5,0)); g.add(RW.cone(7.5,6,0x8c4a2a,0,10,0,4));
      g.add(RW.cyl(1,1,5,0xf0b83a,0,15,0,8));
    } else if(kind===3){ // windmill
      g.add(RW.cyl(3.4,4.6,19,0xf2dfc0,0,9.5,0,9)); g.add(RW.cone(4.6,5,0x9c4a2d,0,21,0,9));
      var blades=new THREE.Group(); blades.position.set(0,17,4.4);
      for(var bl=0;bl<4;bl++){ var blade=RW.box(1.6,11,0.25,0xf6e7c8,0,5.5,0);
        var holder=new THREE.Group(); holder.rotation.z=bl*Math.PI/2; holder.add(blade); blades.add(holder); }
      g.add(blades); anim.windmills.push(blades);
    } else if(kind===4){ // aqueduct arch
      g.add(RW.box(3,16,3,0xcbb894,-9,8,0)); g.add(RW.box(3,16,3,0xcbb894,9,8,0));
      g.add(RW.box(24,3,4,0xd8c8a8,0,17,0)); g.add(RW.box(24,1,2.4,0x2e8fb8,0,19,0));
      var arch=new THREE.Mesh(new THREE.TorusGeometry(7,1.1,8,18,Math.PI),RW.mat(0xcbb894));
      arch.position.set(0,9,0); arch.castShadow=true; g.add(arch);
    } else { // waterwheel
      g.add(RW.box(2,12,2,0x7a5a34,-4,6,0)); g.add(RW.box(2,12,2,0x7a5a34,4,6,0));
      var wheel=new THREE.Group(); wheel.position.set(0,8,0);
      var rim=new THREE.Mesh(new THREE.TorusGeometry(6,0.55,8,20),RW.mat(0x8a5a2b));
      rim.castShadow=true; wheel.add(rim);
      for(var sp=0;sp<6;sp++){ var spoke=RW.box(0.5,11.4,0.5,0xa8763e,0,0,0);
        spoke.rotation.z=sp*Math.PI/6; wheel.add(spoke); }
      g.add(wheel); anim.wheels.push(wheel);
    }
    scene.add(g); L.group=g;
  });
  return anim;
};
