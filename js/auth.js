import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildBurger } from './burger3d.js';
import { register, login, verifyPending, pendingUser, getUser, nextUrl, toast, icon } from './store.js';

const page = document.body.dataset.page;
const $ = id => document.getElementById(id);
const next = nextUrl();
// carry ?next= through the links between login and sign up
['toSignup','toLogin'].forEach(id => { const a = $(id); if (a && next !== 'index.html') a.href += '?next=' + encodeURIComponent(next); });
if (getUser() && (page === 'login' || page === 'signup')) location.replace(next);

/* ---------- the 3D burger, exploded, on the left panel ---------- */
(function art(){
  const canvas = $('burgerArt');
  const dpr = Math.min(devicePixelRatio || 1, innerWidth < 860 ? 1.25 : 1.5);
  let renderer; try { renderer = new THREE.WebGLRenderer({ canvas, antialias: dpr < 1.5, alpha:true }); } catch { return; }
  renderer.setPixelRatio(dpr);
  let visible = true; new IntersectionObserver(([e]) => visible = e.isIntersecting).observe(canvas);
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 100);
  cam.position.set(0, 1.4, 11); cam.lookAt(0, .1, 0);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;
  const key = new THREE.DirectionalLight(0xffe2c0, 3); key.position.set(4, 6, 5); scene.add(key);
  const rim = new THREE.DirectionalLight(0xff6a2a, 3); rim.position.set(-5, 2, -4); scene.add(rim);
  scene.add(new THREE.HemisphereLight(0xfff0dd, 0x2a120a, .5));
  const { burger, layers } = buildBurger(); scene.add(burger);
  const mouse = { x:0, y:0 }; addEventListener('pointermove', e => { mouse.x = e.clientX / innerWidth - .5; mouse.y = e.clientY / innerHeight - .5; }, { passive:true });
  function size(){ const r = canvas.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); cam.aspect = r.width / r.height; cam.updateProjectionMatrix(); burger.scale.setScalar(Math.min(1, r.width / r.height * .95)); }
  addEventListener('resize', size); size();
  const clock = new THREE.Clock();
  (function loop(){
    requestAnimationFrame(loop);
    if (!visible || document.hidden) return;   // don't draw what nobody can see
    const t = clock.getElapsedTime(), boom = .55 + Math.sin(t * .8) * .45 * .5 + .2;   // layers breathe apart and together
    layers.forEach((L, i) => { L.g.position.y = THREE.MathUtils.lerp(L.base, L.boom * 1.15, Math.min(1, boom)) + Math.sin(t * 1.4 + i) * .05; L.g.rotation.y = Math.sin(i * 1.7) * .45 + t * .05 * (i % 2 ? 1 : -1); });
    burger.rotation.set(.18 + mouse.y * .2, t * .25 + mouse.x * .6, Math.sin(t * .6) * .04);
    renderer.render(scene, cam);
  })();
})();

/* ---------- shared form helpers ---------- */
const form = $('form'), btn = $('submit'), err = $('err');
const isEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
const fail = m => { err.textContent = m; };
document.querySelectorAll('[data-eye]').forEach(b => b.addEventListener('click', () => {
  const i = b.parentElement.querySelector('input'), show = i.type === 'password';
  i.type = show ? 'text' : 'password'; b.setAttribute('aria-pressed', show); b.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
}));
const busy = (on, label) => { btn.disabled = on; if (label) btn.textContent = label; };

/* ---------- pages ---------- */
if (page === 'login'){
  const check = () => { btn.disabled = !(isEmail($('email').value) && $('pass').value.length > 0); err.textContent = ''; };
  form.addEventListener('input', check);
  form.addEventListener('submit', e => { e.preventDefault(); busy(true, 'Logging in…');
    setTimeout(() => { const r = login($('email').value, $('pass').value);
      if (r.error){ fail(r.error); busy(false, 'Log in'); return; }
      location.href = next; }, 500); });
}

if (page === 'signup'){
  const digits = v => v.replace(/\D/g, '');
  $('phone').addEventListener('input', e => { let d = digits(e.target.value).replace(/^0/, '').slice(0, 10); e.target.value = d.replace(/^(\d{3})(\d{0,3})(\d{0,4}).*/, (m, a, b, c) => [a, b, c].filter(Boolean).join(' ')); });
  const check = () => {
    const p = $('pass').value, r1 = p.length >= 8, r2 = /\d/.test(p);
    $('r1').classList.toggle('ok', r1); $('r2').classList.toggle('ok', r2);
    btn.disabled = !($('name').value.trim().length > 1 && digits($('phone').value).length === 10 && isEmail($('email').value) && r1 && r2);
    err.textContent = '';
  };
  form.addEventListener('input', check);
  form.addEventListener('submit', e => { e.preventDefault(); busy(true, 'Creating account…');
    setTimeout(() => {
      const r = register({ name:$('name').value, phone:'+234' + digits($('phone').value), email:$('email').value, pass:$('pass').value });
      if (r.error){ fail(r.error); busy(false, 'Get started'); return; }
      location.href = 'otp.html' + (next !== 'index.html' ? '?next=' + encodeURIComponent(next) : '');
    }, 600); });
}

if (page === 'otp'){
  const u = pendingUser();
  if (!u){ location.replace('signup.html'); }
  const fmt = p => p.replace(/^\+234(\d{3})(\d{3})(\d{4})$/, '+234 $1 $2 $3');
  $('sentTo').innerHTML = `We've sent a 4-digit code to <strong>${fmt(u?.phone || '')}</strong>.`;
  let code = String(Math.floor(1000 + Math.random() * 9000));
  const showCode = () => { $('demoCode').textContent = `Demo mode: no SMS is sent. Your code is ${code}.`; toast('Code sent to ' + fmt(u?.phone || '')); };
  showCode();
  const boxes = [...document.querySelectorAll('.otp input')];
  const value = () => boxes.map(b => b.value).join('');
  boxes[0].focus();
  boxes.forEach((b, i) => {
    b.addEventListener('input', () => { b.value = b.value.replace(/\D/g, '').slice(-1); b.classList.toggle('filled', !!b.value); if (b.value && boxes[i + 1]) boxes[i + 1].focus(); btn.disabled = value().length !== 4; err.textContent = ''; });
    b.addEventListener('keydown', e => { if (e.key === 'Backspace' && !b.value && boxes[i - 1]){ boxes[i - 1].focus(); boxes[i - 1].value = ''; boxes[i - 1].classList.remove('filled'); btn.disabled = true; } });
    b.addEventListener('paste', e => { const d = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 4); if (!d) return; e.preventDefault();
      boxes.forEach((x, j) => { x.value = d[j] || ''; x.classList.toggle('filled', !!x.value); }); (boxes[d.length] || boxes[3]).focus(); btn.disabled = d.length !== 4; });
  });
  form.addEventListener('submit', e => { e.preventDefault();
    if (value() !== code){ fail('That code is not right. Check it and try again.'); const o = $('otp'); o.classList.remove('shake'); void o.offsetWidth; o.classList.add('shake'); return; }
    busy(true, 'Verifying…');
    setTimeout(() => { const v = verifyPending();
      form.outerHTML = `<div class="done"><span class="tick">${icon('check',34)}</span><h2 style="font-size:30px">You're in, ${v.name.split(' ')[0]}!</h2><p class="sub" style="margin:0">Taking you back to the food…</p></div>`;
      setTimeout(() => location.href = next, 1400); }, 600); });
  let wait = 30; const rs = $('resend');
  const tick = () => { rs.disabled = wait > 0; rs.textContent = wait > 0 ? `Resend in ${wait}s` : 'Resend'; if (wait-- > 0) setTimeout(tick, 1000); };
  tick();
  rs.addEventListener('click', () => { if (wait > 0) return; code = String(Math.floor(1000 + Math.random() * 9000)); showCode(); wait = 30; tick(); });
}

if (page === 'forgot'){
  form.addEventListener('input', () => { btn.disabled = !isEmail($('email').value); });
  form.addEventListener('submit', e => { e.preventDefault(); const em = $('email').value.replace(/[<>&"]/g,''); busy(true, 'Sending…');
    setTimeout(() => { form.outerHTML = `<div class="done"><span class="tick">${icon('check',34)}</span><h2 style="font-size:28px">Check your inbox</h2><p class="sub" style="margin:0">If <strong>${em}</strong> has an account, a reset link is on its way.<br><em>(Demo: no email is sent.)</em></p></div>`; }, 700); });
}
