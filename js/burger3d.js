/* Procedural 3D burger, shared by the home page and the login/sign-up panel. */
import * as THREE from 'three';
export function buildBurger(){
  const hash=(x,y,z)=>{ const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453; return s-Math.floor(s); };
  function noise3(x,y,z){ const ix=Math.floor(x),iy=Math.floor(y),iz=Math.floor(z),fx=x-ix,fy=y-iy,fz=z-iz;
    const u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),w=fz*fz*(3-2*fz); let r=0;
    for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let c=0;c<2;c++) r+=hash(ix+a,iy+b,iz+c)*(a?u:1-u)*(b?v:1-v)*(c?w:1-w); return r; }
  function colorize(geo,fn){ const p=geo.attributes.position,c=new Float32Array(p.count*3),col=new THREE.Color();
    for(let i=0;i<p.count;i++){ fn(p.getX(i),p.getY(i),p.getZ(i),col); col.convertSRGBToLinear(); c.set([col.r,col.g,col.b],i*3);} geo.setAttribute('color',new THREE.BufferAttribute(c,3)); }
  
  const burger=new THREE.Group();
  const layers=[];
  function addLayer(mesh,h,label,sub){ const g=new THREE.Group(); g.add(mesh); burger.add(g); layers.push({g,h,label,sub}); }
  
  function bunTop(){
    const pts=[new THREE.Vector2(.0001,0),new THREE.Vector2(1.29,0)];
    for(let i=0;i<=22;i++){ const t=i/22,a=t*Math.PI/2; pts.push(new THREE.Vector2(Math.max(.0001,Math.cos(a)*1.32*(1-.04*Math.sin(t*Math.PI))),Math.sin(a)*(.92+.08*t))); }
    const geo=new THREE.LatheGeometry(pts,56); const p=geo.attributes.position;
    for(let i=0;i<p.count;i++){ const x=p.getX(i),y=p.getY(i),z=p.getZ(i),n=(noise3(x*3,y*3,z*3)-.5)*.03; p.setXYZ(i,x*(1+n),y+(y>.05?n:0),z*(1+n)); }
    geo.computeVertexNormals();
    colorize(geo,(x,y,z,c)=>{ const t=Math.min(1,y/.9),n=noise3(x*6,y*6,z*6); c.setRGB(.96-.4*t-.08*n,.68-.38*t-.06*n,.33-.25*t); });
    const mesh=new THREE.Mesh(geo,new THREE.MeshPhysicalMaterial({side:THREE.DoubleSide,vertexColors:true,roughness:.4,clearcoat:.5,clearcoatRoughness:.3}));
    const sg=new THREE.SphereGeometry(.045,6,4); sg.scale(1,.42,.62);
    const seeds=new THREE.InstancedMesh(sg,new THREE.MeshStandardMaterial({color:0xf4e4c1,roughness:.5}),110), d=new THREE.Object3D();
    for(let i=0;i<110;i++){ const u=Math.acos(1-Math.random()*.85),v=Math.random()*Math.PI*2,a=Math.PI/2-u;
      d.position.set(Math.cos(v)*Math.cos(a)*1.3,Math.sin(a)*.97+.01,Math.sin(v)*Math.cos(a)*1.3); d.lookAt(d.position.clone().multiplyScalar(2)); d.rotateX(Math.PI/2); d.rotateY(Math.random()*3); d.updateMatrix(); seeds.setMatrixAt(i,d.matrix); }
    mesh.add(seeds); return mesh;
  }
  function bunBottom(){
    const pts=[new THREE.Vector2(.0001,0)];
    for(let i=0;i<=8;i++){ const a=-Math.PI/2+i/8*Math.PI/2; pts.push(new THREE.Vector2(1.16+Math.cos(a)*.12,.12+Math.sin(a)*.12)); }
    pts.push(new THREE.Vector2(1.28,.32),new THREE.Vector2(.0001,.32));
    const geo=new THREE.LatheGeometry(pts,56); geo.computeVertexNormals();
    colorize(geo,(x,y,z,c)=>{ const n=noise3(x*8,y*8,z*8); y>.31? c.setRGB(.93-.1*n,.78-.1*n,.55):c.setRGB(.82-.15*n,.5-.1*n,.2); });
    return new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5}));
  }
  function patty(){
    // lathe profile with many rings so the char colour spreads evenly across the top and bottom
    const pts=[]; const R=1.36,H=.16,E=.07;
    for(let i=0;i<=8;i++) pts.push(new THREE.Vector2(.0001+(R-E)*i/8,-H));
    for(let i=1;i<7;i++){ const a=-Math.PI/2+i/7*Math.PI; pts.push(new THREE.Vector2(R-E+Math.cos(a)*E*1.2,Math.sin(a)*H)); }
    for(let i=8;i>=0;i--) pts.push(new THREE.Vector2(.0001+(R-E)*i/8,H));
    const geo=new THREE.LatheGeometry(pts,56),p=geo.attributes.position;
    for(let i=0;i<p.count;i++){ const x=p.getX(i),y=p.getY(i),z=p.getZ(i),n=noise3(x*4,y*4,z*4),m=noise3(x*14,y*14,z*14),k=1+(n-.5)*.09+(m-.5)*.04; p.setXYZ(i,x*k,y+(m-.5)*.045,z*k); }
    geo.computeVertexNormals();
    colorize(geo,(x,y,z,c)=>{ const m=noise3(x*16,y*16,z*16),n=noise3(x*5,y*5,z*5),ch=Math.pow(m,2.2); c.setRGB(.42-.26*ch+.06*n,.22-.14*ch+.03*n,.12-.08*ch); });
    return new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.62,side:THREE.DoubleSide}));
  }
  function cheese(){
    const geo=new THREE.PlaneGeometry(2.5,2.5,40,40); geo.rotateX(-Math.PI/2); geo.rotateY(Math.PI/4.6);
    const p=geo.attributes.position;
    for(let i=0;i<p.count;i++){ const x=p.getX(i),z=p.getZ(i),o=Math.max(0,Math.hypot(x,z)-1.25);
      const drip=o>0?-o*o*.9-o*.08-Math.pow(noise3(x*4,0,z*4),3)*o*.9:0; p.setXYZ(i,x*(1-o*.12),drip+(noise3(x*5,1,z*5)-.5)*.015,z*(1-o*.12)); }
    geo.computeVertexNormals();
    return new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:0xf6a51e,roughness:.3,side:THREE.DoubleSide}));
  }
  function lettuce(){
    const geo=new THREE.RingGeometry(.001,1.5,96,10); geo.rotateX(-Math.PI/2); const p=geo.attributes.position;
    for(let i=0;i<p.count;i++){ const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z),a=Math.atan2(z,x),e=Math.max(0,(r-.9)/.6);
      const wv=Math.sin(a*11+noise3(x*2,0,z*2)*4)*.12*e+Math.sin(a*27)*.04*e-e*e*.12, rr=1+(noise3(Math.cos(a)*3,0,Math.sin(a)*3)-.5)*.18*e; p.setXYZ(i,x*rr,wv,z*rr); }
    geo.computeVertexNormals();
    colorize(geo,(x,y,z,c)=>{ const r=Math.hypot(x,z)/1.6; c.setRGB(.38+.2*r,.66+.1*r,.18+.08*r); });
    return new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.45,side:THREE.DoubleSide}));
  }
  function tomatoes(){
    const g=new THREE.Group(),mat=new THREE.MeshStandardMaterial({color:0xd8301f,roughness:.22}),inner=new THREE.MeshStandardMaterial({color:0xff6a4d,roughness:.4});
    [[-.55,-.2],[.5,-.3],[0,.55]].forEach(([x,z])=>{ const m=new THREE.Mesh(new THREE.CylinderGeometry(.62,.62,.09,28),[mat,inner,inner]); m.position.set(x,0,z); m.rotation.y=Math.random()*3; g.add(m); });
    return g;
  }
  function onions(){
    const g=new THREE.Group(),mat=new THREE.MeshStandardMaterial({color:0xd9b2e6,roughness:.3});
    [[.4,.3,.5],[-.5,.2,.42],[0,-.5,.36],[.6,-.4,.3]].forEach(([x,z,r])=>{ const t=new THREE.Mesh(new THREE.TorusGeometry(r,.035,6,28),mat); t.rotation.x=Math.PI/2; t.position.set(x,0,z); g.add(t); });
    return g;
  }
  addLayer(bunBottom(),.32,'Toasted base','Buttered and griddled');
  addLayer(patty(),.32,'Beef patty','Smashed thin, crispy edges');
  addLayer(cheese(),.04,'Cheddar','Goes on while the patty sizzles');
  addLayer(patty(),.32,'Second patty','You asked for the double');
  addLayer(cheese(),.04,'More cheddar','Yes, again');
  addLayer(onions(),.06,'Red onion','Sliced thin');
  addLayer(tomatoes(),.09,'Tomato','Cut thick so you taste it');
  addLayer(lettuce(),.08,'Lettuce','Kept cold so it stays crunchy');
  addLayer(bunTop(),1.0,'Sesame brioche','Soft inside, toasted outside');
  let yy=0; layers.forEach(L=>{L.base=yy; yy+=L.h;}); const TOTAL=yy;
  layers.forEach((L,i)=>{ L.base-=TOTAL/2; L.boom=(i-(layers.length-1)/2)*.5; });
  return { burger, layers, TOTAL };
}
