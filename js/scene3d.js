/* The 3D burger layer for the home page. Loaded on demand by script.js.
   Kept light: no shadow pass, capped resolution, and it only draws while the burger is on screen. */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildBurger } from './burger3d.js';

export function init({ S, chef, drawRect, mouse }){
  const canvas = document.getElementById('gl');
  const mobile = () => innerWidth < 860;
  const dpr = Math.min(devicePixelRatio || 1, mobile() ? 1.25 : 1.5);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: dpr < 1.5, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(dpr);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, .1, 100); camera.position.set(0, 1.2, 9); camera.lookAt(0, .2, 0);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; pm.dispose();
  const key = new THREE.DirectionalLight(0xfff0dc, 3); key.position.set(4, 6, 5); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffa040, 2.4); rim.position.set(-5, 3, -4); scene.add(rim);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a5a3a, .7));

  const { burger, layers, TOTAL } = buildBurger(); burger.visible = false; scene.add(burger);

  // soft contact shadow: one textured plane in place of a real-time shadow pass
  const sc = document.createElement('canvas'); sc.width = sc.height = 128;
  const g = sc.getContext('2d'), grd = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  grd.addColorStop(0, 'rgba(58,32,21,.55)'); grd.addColorStop(1, 'rgba(58,32,21,0)'); g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; scene.add(shadow);

  const labelBox = document.getElementById('labels');
  layers.forEach(L => { const d = document.createElement('div'); d.className = 'lbl'; d.innerHTML = `<span>${L.label}<small>${L.sub}</small></span>`; labelBox.appendChild(d); L.el = d; });

  function resize(){ renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
  addEventListener('resize', resize); resize();
  const ray = new THREE.Vector3(), dir = new THREE.Vector3(), v = new THREE.Vector3(), lerp = THREE.MathUtils.lerp;
  function screenToWorld(sx, sy){ ray.set(sx / innerWidth * 2 - 1, -(sy / innerHeight) * 2 + 1, .5).unproject(camera); dir.copy(ray).sub(camera.position).normalize(); const t = -camera.position.z / dir.z; return camera.position.clone().add(dir.multiplyScalar(t)); }

  let drewLast = false, labelsShown = false;
  return {
    frame(t, gone){
      // nothing to draw: burger still on the plate, flown off-screen, or tab hidden to skip the GPU work
      const offscreen = Math.abs(S.x) > 5.6 || S.y < -4.6;
      if (!gone || offscreen || document.hidden){
        if (drewLast){ renderer.clear(); drewLast = false; }
        if (labelsShown){ layers.forEach(L => L.el.style.opacity = 0); labelsShown = false; }
        burger.visible = false; return;
      }
      burger.visible = true; drewLast = true;
      const cr = chef.getBoundingClientRect();
      const px = cr.left + drawRect.x + drawRect.w * .782, py = cr.top + drawRect.y + drawRect.h * .29;
      const plate = screenToWorld(px, py), edge = screenToWorld(px + drawRect.w * .085, py);
      const plateScale = Math.max(.05, (edge.x - plate.x) * 2 / 2.64);

      const f = S.fall, m = mobile();
      // phones: burger sits in the lower part of the screen, under the text
      const tx = m ? 0 : S.x, ty = (m ? S.y - 1.75 : S.y) - S.boom * (m ? .1 : .32), ts = S.scale * (m ? .52 : 1) * (1 - S.boom * .1);
      const ex = 1 - Math.pow(1 - f, 2), ey = f * f, bounce = f > .85 ? Math.sin((f - .85) / .15 * Math.PI) * .18 : 0;
      burger.position.set(lerp(plate.x, tx, ex), lerp(plate.y, ty, ey) + bounce + (f >= 1 ? Math.sin(t * 1.3) * .05 : 0), 0);
      burger.scale.setScalar(lerp(plateScale, ts, Math.min(1, f * 1.4)));
      const tumble = Math.sin(f * Math.PI);
      burger.rotation.set(S.rx + tumble * 1.1 + mouse.y * .25 * f, S.ry + t * .2 * f + mouse.x * .5 * f + tumble * 2, tumble * .5 + S.spin * Math.sin(t * 3) * .04);
      layers.forEach((L, i) => { L.g.position.y = lerp(L.base, L.boom, S.boom) + (S.boom > 0 ? Math.sin(t * 1.6 + i) * .04 * S.boom : 0); L.g.rotation.y = S.boom * Math.sin(i * 1.7) * .5; });

      const sz = burger.scale.x;
      shadow.position.set(burger.position.x, burger.position.y - TOTAL / 2 * sz - .02 - S.boom * 2.2 * sz, 0);
      shadow.scale.setScalar(sz); shadow.material.opacity = f * Math.max(0, 1 - S.boom * 1.5);

      // labels: only touch the DOM while they are visible
      const lo = m ? 0 : Math.max(0, (S.labels - .4) / .6);
      if (lo > 0){ labelsShown = true;
        layers.forEach(L => { L.g.getWorldPosition(v); v.x += 1.45 * sz; v.project(camera);
          L.el.style.transform = `translate(${(v.x * .5 + .5) * innerWidth}px,${(-v.y * .5 + .5) * innerHeight - 18}px)`; L.el.style.opacity = lo; });
      } else if (labelsShown){ layers.forEach(L => L.el.style.opacity = 0); labelsShown = false; }

      camera.position.x = mouse.x * .25; camera.lookAt(0, .2, 0);
      renderer.render(scene, camera);
    }
  };
}
