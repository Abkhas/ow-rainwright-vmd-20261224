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
RW.buildWorld = function(scene){
  var anim={windmills:[],wheels:[],banners:[],crops:[],plotMeshes:[],trees:[]};
  // sky dome gradient
  var sky=new THREE.Mesh(new THREE.SphereGeometry(900,24,14),new THREE.ShaderMaterial({
    side:THREE.BackSide,depthWrite:false,
    vertexShader:'varying vec3 vP; void main(){vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:'varying vec3 vP; void main(){float h=normalize(vP).y*0.5+0.5;'+
      'vec3 top=vec3(0.17,0.43,0.80); vec3 mid=vec3(0.98,0.71,0.43); vec3 low=vec3(1.0,0.55,0.27);'+
      'vec3 c=h>0.50?mix(mid,top,smoothstep(0.50,0.92,h)):mix(low,mid,smoothstep(0.06,0.50,h)); gl_FragColor=vec4(c,1.0);}'
  }));
  scene.add(sky);
  // distant mountains
  for(var i=0;i<26;i++){
    var a=i/26*Math.PI*2, r=640+((i*73)%140);
    var m=RW.cone(90+((i*37)%70),120+((i*53)%110),i%2?0x4663a8:0x64479e,Math.cos(a)*r,30,Math.sin(a)*r-80,10);
    m.castShadow=false; scene.add(m);
    var cap=RW.cone(26,34,0xf4f0e6,Math.cos(a)*r,30+((120+((i*53)%110))/2)-8,Math.sin(a)*r-80,10);
    cap.castShadow=false; scene.add(cap);
  }
  // low sun disc + glow on the eastern horizon (golden hour)
  var sunDisc=new THREE.Mesh(new THREE.CircleGeometry(46,28),
    new THREE.MeshBasicMaterial({color:0xffe9a8,fog:false}));
  sunDisc.position.set(760,120,-330); sunDisc.lookAt(0,40,0); scene.add(sunDisc);
  var sunGlow=new THREE.Mesh(new THREE.CircleGeometry(105,28),
    new THREE.MeshBasicMaterial({color:0xff9a3a,transparent:true,opacity:0.35,fog:false}));
  sunGlow.position.set(770,120,-338); sunGlow.lookAt(0,40,0); scene.add(sunGlow);
  // THE SUN-BELL: colossal bell arch over Sunstep, the horizon landmark
  var bell=new THREE.Group(); bell.position.set(214,2,-18); bell.scale.setScalar(1.38);
  bell.add(RW.box(13,86,13,0xf2dfc0,-24,43,0)); bell.add(RW.box(13,86,13,0xe8d2a8,24,43,0));
  bell.add(RW.box(13,86,13,0xd8543a,-24,43,0)); // warm stripe tower (overdrawn thin below)
  bell.children[2].scale.set(1.02,1,0.18); bell.children[2].position.z=6.8;
  bell.add(RW.box(74,11,15,0x8c4a2a,0,90,0));
  var bellRoof=RW.cone(34,26,0xb5522f,0,108,0,4); bellRoof.rotation.y=Math.PI/4; bellRoof.scale.z=0.42; bell.add(bellRoof);
  var bigBell=RW.cyl(4.5,10.5,17,0xf0b83a,0,74,0,14); bell.add(bigBell);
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
  var routeMat=new THREE.MeshStandardMaterial({color:0xe86a12,emissive:0xb84a08,
    emissiveIntensity:0.9,roughness:0.6});
  for(var rp=0;rp<routePts.length-1;rp++){
    var A=routePts[rp],B=routePts[rp+1];
    var dx=B[0]-A[0],dz=B[2]-A[2],len=Math.hypot(dx,dz);
    var seg=new THREE.Mesh(new THREE.BoxGeometry(len,0.55,5.8),routeMat);
    seg.position.set((A[0]+B[0])/2,(A[1]+B[1])/2,(A[2]+B[2])/2);
    seg.rotation.y=-Math.atan2(dz,dx); seg.rotation.z=Math.atan2(B[1]-A[1],len);
    seg.receiveShadow=true; scene.add(seg);
    var disc=new THREE.Mesh(new THREE.CylinderGeometry(3.4,3.4,0.6,14),
      new THREE.MeshStandardMaterial({color:0xffb03a,emissive:0xd87a10,emissiveIntensity:1.0}));
    disc.position.set(B[0],B[1]+0.1,B[2]); scene.add(disc);
  }
  // valley floor + river
  // polish9 terrain gradient: dark rich foreground -> warm hazed distance
  var floorGeo=new THREE.PlaneGeometry(620,300,24,12);
  var fpos=floorGeo.attributes.position, fcols=[];
  var cNear=new THREE.Color(0x4e7d30), cFar=new THREE.Color(0xa8a85e), cEast=new THREE.Color(0xb8863a);
  for(var fv=0;fv<fpos.count;fv++){
    var fz=-fpos.getY(fv), fx=fpos.getX(fv); // plane local y -> world -z
    var fc=cNear.clone().lerp(cFar,Math.max(0,Math.min(1,(70-fz)/220)));
    fc.lerp(cEast,Math.max(0,Math.min(1,(fx-60)/300))*0.35);
    fcols.push(fc.r,fc.g,fc.b);
  }
  floorGeo.setAttribute('color',new THREE.Float32BufferAttribute(fcols,3));
  var floor=new THREE.Mesh(floorGeo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.95}));
  floor.rotation.x=-Math.PI/2; floor.position.y=-1.9; floor.receiveShadow=true; scene.add(floor);
  var river=new THREE.Mesh(new THREE.PlaneGeometry(600,26),
    new THREE.MeshStandardMaterial({color:0x0f7fc0,roughness:0.25,metalness:0.1,transparent:true,opacity:0.92}));
  river.rotation.x=-Math.PI/2; river.position.set(0,0.4,88); river.receiveShadow=true; scene.add(river);
  anim.river=river;
  for(i=0;i<40;i++){ var foam=RW.box(6+((i*13)%9),0.15,1.1,0xdff4ff,-290+i*15,0.55,80+((i*29)%16));
    foam.castShadow=false; scene.add(foam); }
  // road along z=48
  var road=RW.box(600,0.5,9,0xc9a86a,0,1.2,56); road.castShadow=false; scene.add(road);
  for(i=0;i<30;i++) scene.add(RW.box(0.5,3.4,0.5,0x7a5a34,-290+i*20,3,51.5));
  // districts: stepped terraces
  RW.DISTRICTS.forEach(function(d,di){
    for(var s=0;s<4;s++){
      var t=RW.box(86-s*7,5,64-s*7, [0x5d9436,0x86b83e,0x4e8c4a,0xa8a83e,0xb8863a,0x9c7a3e][di] , d.x, d.y-8+s*2.6, d.z); if(s%2)t.material.color.offsetHSL(0,0,0.045);
      scene.add(t);
      var wall=RW.box(86-s*7,1.6,1.4,0xc4ab7e,d.x,d.y-5.6+s*2.6,d.z+(64-s*7)/2);
      scene.add(wall);
    }
    // houses varied
    for(var h=0;h<7;h++){
      var hx=d.x-34+((h*23+di*11)%68), hz=d.z-30+((h*31+di*7)%58);
      if(Math.abs(hx-d.x)<9&&Math.abs(hz-d.z)<9) hx+=14;
      var hw=6+((h*3+di)%4), hh=4.5+((h+di)%3);
      scene.add(RW.box(hw,hh,hw*0.85,d.wall,hx,d.y+hh/2-1,hz,(h%3)*0.3));
      var roof=RW.cone(hw*0.78,3.2,d.roof,hx,d.y+hh+0.6,hz,4); roof.rotation.y=Math.PI/4; scene.add(roof);
      scene.add(RW.box(1.4,2.4,0.3,0x5a3d22,hx,d.y+0.4,hz+hw*0.44));
      scene.add(RW.box(1.1,1.1,0.25,0xffd98a,hx+hw*0.25,d.y+hh*0.55,hz+hw*0.44));
    }
    // trees
    for(var tr=0;tr<9;tr++){
      var tx=d.x-40+((tr*29+di*13)%80), tz=d.z-38+((tr*41+di*5)%76);
      scene.add(RW.cyl(0.35,0.5,3.4,0x6b4a2a,tx,d.y+0.8,tz,6));
      var crown=RW.cone(2.6+((tr+di)%3)*0.5,6,tr%2?0x2e7d32:0x43a047,tx,d.y+5.4,tz,10);
      scene.add(crown); anim.trees.push(crown);
    }
    // banners on poles
    for(var b=0;b<4;b++){
      var bx=d.x-30+b*20, bz=d.z+34;
      scene.add(RW.cyl(0.16,0.16,9,0x7a5a34,bx,d.y+3.5,bz,6));
      var ban=RW.box(3.4,1.5,0.12,[0xe8a33a,0x2e9db8,0xd8543a,0x7dc24e][(b+di)%4],bx+1.8,d.y+7,bz);
      scene.add(ban); anim.banners.push(ban);
    }
  });
  // seed plots with crop rows; colour follows moisture
  RW.PLOTS.forEach(function(p,pi){
    var g=new THREE.Group(); g.position.set(p.x,p.y-0.6,p.z);
    var soil=RW.box(24,1.2,24,0x6b4a2e,0,0,0); g.add(soil); p.soil=soil;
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
      var soilC = m>0.6?0x5a3d24:m>0.3?0x8a6a42:0xc2a878;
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
