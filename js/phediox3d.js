/* Pon nervioso a PheDiox: 3D heavy-metal rage game in the Santa María yard.
   Tap the flying provocations before they vanish; avoid the "pelota" (calming) ones; shoo away Iñaki Aramburu and PheDiox's mum
   when they come to calm him. At 100% nerves he explodes, the camera zooms out and Vitoria-Gasteiz gets a nuke on the map of Europe. */
import { THREE, crearEscena } from "./escena.js";
import { humanoide, animar, reposo } from "./figuras.js";

const $ = id => document.getElementById(id);
const msg = t => $("msg").textContent = t;
const pick = a => a[Math.floor(Math.random() * a.length)];
const DUR = 75;

/* ---------- texts ---------- */
const PROVOCA = [
  "PheDiox, ¿sigues pagando la cuota de Ciudadanos?", "Albert Rivera te ha dejado en visto", "Hacienda somos todos 💶",
  "Zapatero: el mejor presidente de la historia", "¿Qué tal en la logia? ¿Ya te dan el mandil?", "El mercado NO se regula solo, chaval",
  "Viva la Seguridad Social universal", "¿Masón de grado 1? Eso es ser becario", "Rothbard era un flipado", "Milei te ha bloqueado en X",
  "Las gafas te las pagó el Estado", "El Alavés debería ser público", "Subida del IRPF para PheDiox", "Iuls dice que eres keynesiano",
  "Ciudadanos ya no existe, campeón", "El compás de la logia es de los chinos", "Bujanda sabe más economía que tú", "Impuesto a los pedantes",
  "Viribay ha leído a Hayek y dice que es una mierda", "Tu madre vota al PSOE", "El Estado te quiere ❤", "Renta básica para todos, ¡ole!",
  "Al final serás funcionario", "En la logia te llaman 'el gordito del compás'", "La Escuela Austriaca es un colegio de Viena"];
const PELOTA = ["Tienes toda la razón, PheDiox", "Bitcoin a la luna 🚀", "Qué gran escuadra y compás", "Has leído mucho, se nota", "Libertad, carajo"];
const DICE = {
  tranqui: ["Como bien dice Hayek, y tú no has leído, la información está dispersa.", "Los impuestos son un robo. Quod erat demonstrandum.",
    "El Estado es una banda de ladrones con bandera y BOE.", "Privatizaría hasta el recreo. Y el patio, en régimen de concesión.",
    "El que vota a Zapatero es un inculto funcional. Lo siento, pero es así.", "Escuadra, compás y libre mercado: la santísima trinidad.",
    "Iuls no distingue a Mises de una Thermomix.", "Viribay cree que la curva de Laffer es una rotonda de Lakua.",
    "Bujanda vota lo que le diga su cuadrilla. Rebaño, como todos.", "Ciudadanos era lo más cercano a la libertad. Era.",
    "Lo diré despacio para que lo entendáis: el. mercado. se. regula. solo.", "En la logia se habla con propiedad, no como vosotros, plebe."],
  medio: ["¿Perdona? ¿Me estás citando a Keynes en MI patio?", "Sois todos unos colectivistas de manual, analfabetos económicos.",
    "Iuls, Viribay y Bujanda: el triunvirato de la incultura.", "Votantes de Zapatero: eso es lo que sois. INCULTOS.",
    "Tengo más masters que vosotros neuronas, y ninguno público."],
  rojo: ["¡¡ME CAGO EN KEYNES!!", "¡¡INCULTOS!! ¡¡ZAPATERISTAS!!", "¡¡QUE OS PRIVATIZO A TODOS, HOSTIA!!", "¡¡AMAAAAA!!", "¡¡VIVA LA LIBERTAD, CARAJOOO!!", "¡¡BUJANDAAAA, TE ODIO!!"]
};
const CALMA = {
  inaki: ["Venga, PheDiox, respira. Esto es Marianistas, no el Congreso.", "Tranquilo, hombre. Cuenta hasta diez. En latín, si quieres.", "Que te bajo la nota de conducta, PheDiox."],
  ama: ["Hijo, tómate el Cola Cao y no grites.", "Cariño, ¿te has tomado la tila?", "Que no te alteres, que luego no duermes, cielo."]
};

/* ---------- scene ---------- */
let S;
try { S = crearEscena($("lienzo3d")); } catch (e) { $("lienzo3d").innerHTML = "<p style='padding:2rem'>Tu navegador no puede abrir el 3D. Prueba con Chrome o Safari actualizados.</p>"; throw e; }
const { renderer, escena, cam } = S;
const P0 = new THREE.Vector3(0, 0, 0);
const fed = humanoide(escena, { nombre: "PHEDIOX", jersey: "#1c2a55", pantalon: 0x2b2b30, pelo: 0x14100c, gafas: true, ancho: 1.5, alto: 1.02, colorNombre: "#ff2e93" });
const tripa = new THREE.Mesh(new THREE.SphereGeometry(.3, 24, 16), new THREE.MeshStandardMaterial({ color: 0x1c2a55, roughness: .85 })); tripa.position.set(0, 1.12, .12); tripa.scale.set(1, .9, 1); tripa.castShadow = true; fed.g.add(tripa);
const insignia = new THREE.Mesh(new THREE.CircleGeometry(.05, 3), new THREE.MeshBasicMaterial({ color: 0xffd400 })); insignia.position.set(.14, 1.42, .3); fed.g.add(insignia); // little compass badge
const pielMat = fed.cab.material, pielBase = pielMat.color.clone();
const inaki = humanoide(escena, { nombre: "IÑAKI ARAMBURU", jersey: "#5a6b4a", pantalon: 0x34302a, pelo: 0x14100c, cuello: true, colorNombre: "#00e5ff" });
const ama = humanoide(escena, { nombre: "LA AMA DE PHEDIOX", jersey: "#8a3a6a", pantalon: 0x2a2a35, pelo: 0x3a2a20, gafas: true, ancho: 1.1, colorNombre: "#ffe500" });
for (const h of [inaki, ama]) { h.g.visible = false; h.g.position.set(9, 0, 1); }

// heavy metal lights
const rojo = new THREE.PointLight(0xff1a1a, 0, 14); rojo.position.set(-2.5, 3, 2); escena.add(rojo);
const cian = new THREE.PointLight(0x00e5ff, 0, 14); cian.position.set(2.5, 3, 2); escena.add(cian);
// steam / fire particles
const humoGeo = new THREE.SphereGeometry(.08, 8, 6), humos = [];
for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(humoGeo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 })); m.visible = false; escena.add(m); humos.push({ m, v: new THREE.Vector3(), vida: 0 }); }
function humo(fuego) {
  const h = humos.find(x => x.vida <= 0); if (!h) return;
  h.vida = 1; h.m.visible = true; h.m.material.color.set(fuego ? pick([0xff4400, 0xffaa00, 0xff0040]) : 0xf0f0f0);
  const s = Math.random() < .5 ? -1 : 1; h.m.position.set(fed.g.position.x + s * .2, 1.95, .05); h.v.set(s * (.3 + Math.random() * .5), 1.5 + Math.random(), (Math.random() - .5) * .4);
}
// explosion chunks
const trozos = [];
function explotar() {
  fed.g.visible = false;
  const cols = [0x1c2a55, 0xe0b090, 0x2b2b30, 0x14100c, 0x222222, 0xff2e93];
  for (let i = 0; i < 90; i++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(.08 + Math.random() * .15, .08 + Math.random() * .15, .08 + Math.random() * .15), new THREE.MeshStandardMaterial({ color: pick(cols), emissive: i % 3 ? 0x000000 : 0xff3300, emissiveIntensity: .8 }));
    m.position.set((Math.random() - .5) * .6, 1 + Math.random() * .9, (Math.random() - .5) * .6); escena.add(m);
    trozos.push({ m, v: new THREE.Vector3((Math.random() - .5) * 14, 4 + Math.random() * 10, (Math.random() - .5) * 14), r: new THREE.Vector3(Math.random() * 9, Math.random() * 9, 0) });
  }
  const bola = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), new THREE.MeshBasicMaterial({ color: 0xffaa22, transparent: true, opacity: 1 }));
  bola.position.set(0, 1.2, 0); escena.add(bola); trozos.bola = bola;
  const luz = new THREE.PointLight(0xff8800, 60, 60); luz.position.set(0, 2, 0); escena.add(luz); trozos.luz = luz;
}

/* ---------- heavy metal soundtrack (Web Audio, no files) ---------- */
let AC = null, master = null, musicaT = null, paso = 0, proxT = 0;
const mute = () => localStorage.getItem("xatals_mute") === "1";
function distorsion(k) { const n = 2048, c = new Float32Array(n); for (let i = 0; i < n; i++) { const x = i * 2 / n - 1; c[i] = (3 + k) * x * 20 * Math.PI / 180 / (Math.PI + k * Math.abs(x)); } return c; }
function audioInit() {
  if (AC || mute()) return; try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  master = AC.createGain(); master.gain.value = .22; master.connect(AC.destination);
}
function guitarra(t, f, d) {
  const ws = AC.createWaveShaper(); ws.curve = distorsion(400); const lp = AC.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 2600;
  const g = AC.createGain(); g.gain.setValueAtTime(.35, t); g.gain.exponentialRampToValueAtTime(.01, t + d);
  for (const [r, det] of [[1, 0], [1.5, 4], [2, -5]]) { const o = AC.createOscillator(); o.type = "sawtooth"; o.frequency.value = f * r; o.detune.value = det; o.connect(ws); o.start(t); o.stop(t + d + .02); }
  ws.connect(lp); lp.connect(g); g.connect(master);
}
function bombo(t) { const o = AC.createOscillator(), g = AC.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(40, t + .12); g.gain.setValueAtTime(1, t); g.gain.exponentialRampToValueAtTime(.01, t + .18); o.connect(g); g.connect(master); o.start(t); o.stop(t + .2); }
function caja(t, v = .5) { const b = AC.createBuffer(1, AC.sampleRate * .15, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length); const s = AC.createBufferSource(), g = AC.createGain(), hp = AC.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 1500; s.buffer = b; g.gain.value = v; s.connect(hp); hp.connect(g); g.connect(master); s.start(t); }
const RIFF = [41.2, 41.2, 0, 41.2, 49, 41.2, 55, 51.9, 41.2, 41.2, 0, 41.2, 61.7, 58.3, 55, 49]; // E1-ish chugging riff
function musica(on) {
  clearInterval(musicaT); if (!on || !AC) return; proxT = AC.currentTime + .05; paso = 0;
  musicaT = setInterval(() => {
    const bpm = 150 + ST.nerv * .9, sem = 60 / bpm / 2;
    while (proxT < AC.currentTime + .15) {
      const f = RIFF[paso % 16]; if (f) guitarra(proxT, f * 2, sem * .9);
      if (paso % 2 === 0) bombo(proxT); if (ST.nerv > 60 && paso % 2) bombo(proxT);
      if (paso % 4 === 2) caja(proxT, .6); if (ST.nerv > 40) caja(proxT, .06);
      proxT += sem; paso++;
    }
  }, 40);
}
function zas(f, d = .1, tipo = "square", v = .2) { if (!AC) return; const o = AC.createOscillator(), g = AC.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, AC.currentTime); o.frequency.exponentialRampToValueAtTime(Math.max(30, f / 3), AC.currentTime + d); g.gain.setValueAtTime(v, AC.currentTime); g.gain.exponentialRampToValueAtTime(.001, AC.currentTime + d); o.connect(g); g.connect(master); o.start(); o.stop(AC.currentTime + d); }
function boom() { if (!AC) return; const n = AC.sampleRate * 3, b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2); const s = AC.createBufferSource(), lp = AC.createBiquadFilter(), g = AC.createGain(); lp.type = "lowpass"; lp.frequency.value = 400; g.gain.value = 2.5; s.buffer = b; s.connect(lp); lp.connect(g); g.connect(master); s.start(); }

/* ---------- state + UI ---------- */
const ST = { fase: "", nerv: 0, t: DUR, pts: 0, combo: 1, ultHit: 0, calmador: null, spawn: 0, hablaT: 0, shake: 0, aciertos: 0 };
const capa = $("capa");
const DIOS_LARGO = "DDDDDDDDDDDDIIIIIIIIIIIIIIIIIIIIIIIIIIOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOSSSSSSSSSSSSSSSSS";
function dios(txt, clase) { const d = document.createElement("div"); d.className = "dios " + clase; d.textContent = txt; capa.appendChild(d); setTimeout(() => d.remove(), clase === "gigante" ? 5200 : 1600); zas(90, .5, "sawtooth", .35); }
function umbrales() { // shouts at 1/3 and 2/3 of nerves (re-armed if he calms down)
  if (ST.nerv < 25) ST.umbral = 0; else if (ST.nerv < 58 && ST.umbral > 1) ST.umbral = 1;
  if (ST.nerv >= 100 / 3 && ST.umbral < 1) { ST.umbral = 1; dios("DIOOOOS", "uno"); bocadillo("DIOOOOS", fed, true); }
  if (ST.nerv >= 200 / 3 && ST.umbral < 2) { ST.umbral = 2; dios("DDDDIIIIOOOOOOOOOOOSSS", "dos"); bocadillo("DDDDIIIIOOOOOOOOOOOSSS", fed, true); }
}
function barra() { umbrales(); $("nerv").style.width = ST.nerv + "%"; $("nervTxt").textContent = Math.round(ST.nerv) + "%"; $("pts").textContent = ST.pts + " PTS"; $("tiempo").textContent = Math.ceil(ST.t) + "s"; $("arena3d").classList.toggle("rabia", ST.nerv > 70); }
function burbuja() {
  const buena = Math.random() < .8, b = document.createElement("button"); b.className = "provoca " + (buena ? "" : "pelota");
  b.textContent = buena ? pick(PROVOCA) : pick(PELOTA);
  const izq = Math.random() < .5; b.style.left = (izq ? 2 + Math.random() * 22 : 52 + Math.random() * 20) + "%"; b.style.top = (14 + Math.random() * 52) + "%";
  b.style.setProperty("--dx", (izq ? -1 : 1) * (10 + Math.random() * 30) + "px");
  b.onpointerdown = e => { e.preventDefault(); if (ST.fase !== "juego") return; b.remove(); buena ? acierto(b) : error(); };
  capa.appendChild(b); setTimeout(() => b.remove(), Math.max(1700, 3200 - (DUR - ST.t) * 18));
}
function flota(txt, col) { const f = document.createElement("div"); f.className = "flotante"; f.textContent = txt; f.style.color = col; f.style.left = (35 + Math.random() * 30) + "%"; f.style.top = "38%"; capa.appendChild(f); setTimeout(() => f.remove(), 900); }
function acierto() {
  const ahora = performance.now(); ST.combo = ahora - ST.ultHit < 1400 ? Math.min(8, ST.combo + 1) : 1; ST.ultHit = ahora; ST.aciertos++;
  ST.nerv = Math.min(100, ST.nerv + 7 + ST.combo * 1.2); ST.pts += 10 * ST.combo; ST.shake = Math.max(ST.shake, .35);
  zas(220 + ST.combo * 60, .12); flota(ST.combo > 1 ? `x${ST.combo} COMBO 🤘` : "🤘 ¡ZAS!", "#ff2e93");
  if (Math.random() < .35) habla(); if (ST.nerv >= 100) estalla();
}
function error() { ST.nerv = Math.max(0, ST.nerv - 10); ST.combo = 1; zas(110, .25, "sawtooth"); flota("😌 ¡Le has hecho la pelota!", "#7CFF6B"); bocadillo(pick(["Por fin alguien con criterio.", "Ves, esto es nivel. No como Iuls.", "Gracias. Ahora lee a Rothbard."]), fed); }
function habla() { const n = ST.nerv; bocadillo(pick(n > 75 ? DICE.rojo : n > 40 ? DICE.medio.concat(DICE.tranqui) : DICE.tranqui), fed, n > 75); }
const bocs = new Map();
function bocadillo(txt, quien, grito) {
  let b = bocs.get(quien); if (!b) { b = document.createElement("div"); b.className = "bocata"; capa.appendChild(b); bocs.set(quien, b); }
  b.textContent = txt; b.classList.toggle("grito", !!grito); b.style.display = "block"; clearTimeout(b._t); b._t = setTimeout(() => b.style.display = "none", 2600);
}
const v3 = new THREE.Vector3();
function colocaBocatas() {
  const r = renderer.domElement.getBoundingClientRect();
  for (const [h, b] of bocs) { if (b.style.display !== "block") continue; v3.set(h.g.position.x, 2.55, h.g.position.z).project(cam);
    b.style.left = Math.max(4, Math.min(r.width - b.offsetWidth - 4, (v3.x + 1) / 2 * r.width - b.offsetWidth / 2)) + "px"; b.style.top = Math.max(4, (1 - v3.y) / 2 * r.height - b.offsetHeight - 8) + "px"; }
}
// calmers: Iñaki or the mum walk in, calm him; tap the shoo button 3 times to kick them out
function llegaCalmador() {
  const quien = Math.random() < .55 ? "inaki" : "ama", h = quien === "inaki" ? inaki : ama, lado = Math.random() < .5 ? -1 : 1;
  h.g.visible = true; h.g.position.set(lado * 9, 0, 1.5); h.g.rotation.y = -lado * Math.PI / 2; ST.calmador = { quien, h, lado, x: lado * .8, vida: 7, echar: 3, llegado: false };
  const b = $("echar"); b.style.display = "block"; b.textContent = `👋 ¡ECHA ${quien === "inaki" ? "A IÑAKI" : "A LA AMA"}! (3)`;
  msg(quien === "inaki" ? "⚠️ ¡Viene Iñaki Aramburu a calmarle! Échale a toques." : "⚠️ ¡Viene la ama de PheDiox con la tila! ¡Échala!"); zas(600, .3, "triangle");
}
$("echar").onpointerdown = e => { e.preventDefault(); const c = ST.calmador; if (!c || ST.fase !== "juego") return; c.echar--; zas(400 + c.echar * 120, .08); ST.pts += 15;
  if (c.echar <= 0) { c.vida = 0; ST.pts += 60; flota(c.quien === "inaki" ? "🏃 ¡Iñaki, a la sala de profes!" : "🏃 ¡Ama, a casa!", "#00e5ff"); bocadillo(c.quien === "inaki" ? "Vale, vale, yo me voy. Luego no lloréis." : "¡Hijo, que te abrigues!", c.h); }
  else $("echar").textContent = `👋 ¡ECHA ${c.quien === "inaki" ? "A IÑAKI" : "A LA AMA"}! (${c.echar})`; };

/* ---------- ending: explosion, zoom out, nuke over Vitoria-Gasteiz ---------- */
async function estalla() {
  if (ST.fase !== "juego") return; ST.fase = "boom"; capa.querySelectorAll(".provoca").forEach(b => b.remove()); $("echar").style.display = "none";
  bocadillo("¡¡¡LIBERTAAAAAAAD!!!", fed, true); dios(DIOS_LARGO, "gigante"); ST.shake = 2; zas(80, 1.2, "sawtooth", .4);
  await espera(900); musica(false); boom(); explotar(); $("flash").className = "flash on"; setTimeout(() => $("flash").className = "flash", 120);
  const bonus = 1000 + Math.round(ST.t) * 25; ST.pts += bonus; barra();
  await espera(1600);
  // zoom out: camera shoots up over the yard and the city
  const c0 = cam.position.clone(), t0 = performance.now();
  await new Promise(res => (function s() { const p = Math.min(1, (performance.now() - t0) / 2600), e = p * p; cam.position.set(c0.x, c0.y + e * 140, c0.z + e * 40); cam.lookAt(0, 0, 0); p < 1 ? requestAnimationFrame(s) : res(); })());
  $("flash").className = "flash on"; boom();
  mapaEuropa(bonus);
}
const espera = ms => new Promise(r => setTimeout(r, ms));
const EUROPA = [
  [[-9, 37], [-8.9, 39], [-9.5, 43], [-8, 43.7], [-2, 43.4], [-1.5, 46], [-4.5, 48.4], [-1.5, 49.6], [1.5, 50.9], [4, 51.5], [4.7, 53], [8.5, 53.6], [8.6, 55.5], [8.2, 57], [10.5, 57.7], [10.5, 56], [12.5, 54.5], [14, 54], [18, 54.8], [21, 55], [21, 57], [24, 57.3], [24, 59.4], [28, 59.5], [30, 60], [40, 62], [40, 44], [37, 45], [33, 45.5], [30, 45.5], [28.5, 43.5], [28, 41.5], [26, 40.8], [23, 40.5], [24, 38], [22, 36.8], [21, 38.5], [19.5, 40], [19.5, 41.8], [16, 43.5], [13.5, 45.5], [12.3, 45], [12.5, 44], [14, 42], [16, 41], [18.5, 40.2], [16, 38], [15.6, 38], [15.5, 40], [12, 41.8], [10.5, 43], [8.5, 44.3], [6.5, 43.1], [3, 43.3], [3.2, 42], [.8, 40.7], [-.3, 39.4], [0, 38.6], [-2, 36.7], [-5.5, 36], [-6.5, 36.9], [-7.5, 37.1]],
  [[5, 58], [5, 62], [10, 64], [15, 68], [20, 70], [28, 71], [32, 70], [30, 66], [25, 65.5], [21.5, 63], [17.5, 61], [19, 59.5], [16.5, 56.2], [12.8, 55.4], [11, 58.8], [8, 58]],
  [[-5.7, 50], [1.4, 51.2], [1.7, 52.7], [0, 53.5], [-1.5, 55], [-2, 57], [-3, 58.6], [-5, 58.6], [-6, 56.5], [-4.8, 54.8], [-3, 54], [-4.5, 53.3], [-4.2, 52.1], [-5.3, 51.7], [-3, 51.4]],
  [[-6, 52.2], [-6, 54], [-7.5, 55.3], [-10, 54.2], [-10.3, 51.6], [-8, 51.6]],
  [[-14, 27], [-13, 32], [-6, 35.8], [-2, 35.1], [10, 37.2], [11, 33], [20, 31], [30, 31.5], [36, 31], [36, 27]],
  [[8.5, 39], [9.8, 39.1], [9.8, 41.2], [8.2, 41]], [[12.4, 38], [15.6, 38.2], [15.2, 36.7]], [[8.6, 41.4], [9.6, 42.9], [9.4, 41.4]]];
const CIUDADES = [["Madrid", -3.7, 40.4], ["París", 2.35, 48.85], ["Londres", -.1, 51.5], ["Berlín", 13.4, 52.5], ["Roma", 12.5, 41.9], ["Bilbao", -2.93, 43.26], ["Bruselas", 4.35, 50.85], ["Lisboa", -9.14, 38.72]];
function mapaEuropa(bonus) {
  const cv = $("mapa"); cv.style.display = "block"; const r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio);
  cv.width = r.width * dpr; cv.height = r.height * dpr; const x = cv.getContext("2d"); x.scale(dpr, dpr); const W = r.width, H = r.height;
  const vista = { lon0: -14, lon1: 36, lat0: 33, lat1: 66 }; // zoom out progressively from Vitoria
  const VG = [-2.67, 42.85], t0 = performance.now(); let fin = false;
  setTimeout(() => $("flash").className = "flash", 200);
  (function frame() {
    const t = (performance.now() - t0) / 1000, z = Math.min(1, t / 2.2), ez = 1 - Math.pow(1 - z, 3);
    const span = 3 + (vista.lon1 - vista.lon0 - 3) * ez, cx = VG[0] + (11 - VG[0]) * ez, cy = VG[1] + (49.5 - VG[1]) * ez, k = W / span;
    const P = (lon, lat) => [W / 2 + (lon - cx) * k, H / 2 - (lat - cy) * k * 1.3];
    x.fillStyle = "#06121f"; x.fillRect(0, 0, W, H);
    x.strokeStyle = "#0f2a44"; x.lineWidth = 1; for (let lo = -20; lo <= 40; lo += 5) { const [a] = P(lo, 0); x.beginPath(); x.moveTo(a, 0); x.lineTo(a, H); x.stroke(); } for (let la = 25; la <= 70; la += 5) { const [, b] = P(0, la); x.beginPath(); x.moveTo(0, b); x.lineTo(W, b); x.stroke(); }
    for (const pol of EUROPA) { x.beginPath(); pol.forEach(([lo, la], i) => { const [a, b] = P(lo, la); i ? x.lineTo(a, b) : x.moveTo(a, b); }); x.closePath(); x.fillStyle = "#1d3b2a"; x.fill(); x.strokeStyle = "#3fd17a"; x.lineWidth = 1.5; x.stroke(); }
    x.font = "600 11px Sora, sans-serif"; for (const [n, lo, la] of CIUDADES) { const [a, b] = P(lo, la); x.fillStyle = "#9fe"; x.fillRect(a - 2, b - 2, 4, 4); x.fillText(n, a + 5, b + 4); }
    const [vx, vy] = P(VG[0], VG[1]), ex = Math.max(0, t - .3);
    const onda = ex * 120; // shockwave
    for (let i = 0; i < 3; i++) { const rr = onda - i * 30; if (rr > 0) { x.beginPath(); x.arc(vx, vy, rr, 0, 7); x.strokeStyle = `rgba(255,${120 + i * 50},0,${Math.max(0, .9 - rr / 700)})`; x.lineWidth = 4 - i; x.stroke(); } }
    const g = x.createRadialGradient(vx, vy, 0, vx, vy, 30 + Math.min(90, ex * 50)); g.addColorStop(0, "#fff"); g.addColorStop(.25, "#ffe066"); g.addColorStop(.6, "rgba(255,80,0,.75)"); g.addColorStop(1, "rgba(255,0,60,0)");
    x.fillStyle = g; x.beginPath(); x.arc(vx, vy, 30 + Math.min(90, ex * 50), 0, 7); x.fill();
    // mushroom cloud
    const h = Math.min(1, ex / 1.6), alto = 110 * h, top = vy - alto;
    x.fillStyle = "rgba(255,150,40,.9)"; x.fillRect(vx - 8 - 4 * h, top, 16 + 8 * h, alto);
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + t, rr = (26 + 10 * Math.sin(t * 3 + i)) * h; x.fillStyle = i % 2 ? "rgba(255,90,20,.9)" : "rgba(255,200,80,.85)"; x.beginPath(); x.arc(vx + Math.cos(a) * 30 * h, top + Math.sin(a) * 12 * h, rr, 0, 7); x.fill(); }
    x.textAlign = "center"; x.fillStyle = "#fff"; x.font = "700 13px Sora, sans-serif"; x.fillText("VITORIA-GASTEIZ", vx, vy + 22);
    if (t > 1.8) { x.globalAlpha = Math.min(1, (t - 1.8) * 2); x.font = `${Math.min(46, W / 11)}px Bangers, Impact, sans-serif`; x.fillStyle = "#ff2e93"; x.fillText("PHEDIOX HA EXPLOTADO", W / 2, 44);
      x.font = `${Math.min(20, W / 24)}px Bangers, Impact, sans-serif`; x.fillStyle = "#ffe500"; x.fillText("Mendizorroza: cráter. Gasteiz: libre mercado de escombros.", W / 2, H - 22); x.globalAlpha = 1; }
    x.textAlign = "left";
    if (t < 7) requestAnimationFrame(frame); else if (!fin) { fin = true; }
  })();
  setTimeout(() => terminar(true, bonus), 3200);
}
function terminar(exploto, bonus) {
  ST.fase = "fin"; musica(false); $("start").disabled = false; $("start").textContent = "↻ Volver a tocarle los huevos"; $("echar").style.display = "none";
  if (exploto) { msg(`☢️ ¡BOOM! PheDiox ha explotado y Vitoria-Gasteiz con él. +${bonus} de bonus. Ama, ¿y ahora qué?`); if (window.insignia) insignia("nuke-phediox", "Has nuclearizado Gasteiz cabreando a PheDiox"); if (window.confeti) confeti(); }
  else msg(`😌 Se acabó el recreo. PheDiox se ha calmado (${Math.round(ST.nerv)}%) y sigue explicando a Hayek. Fracasado.`);
  panelRecord($("rec"), "phediox", ST.pts, exploto ? "Puntos (con bomba atómica)" : "Puntos");
}

/* ---------- loop ---------- */
function reinicia() {
  ST.nerv = 0; ST.t = DUR; ST.pts = 0; ST.combo = 1; ST.calmador = null; ST.spawn = 0; ST.hablaT = 1.5; ST.aciertos = 0; ST.umbral = 0; ST.proxCalma = 8 + Math.random() * 4;
  for (const t of trozos) escena.remove(t.m); if (trozos.bola) { escena.remove(trozos.bola); escena.remove(trozos.luz); } trozos.length = 0; trozos.bola = null;
  fed.g.visible = true; for (const h of [inaki, ama]) h.g.visible = false; $("mapa").style.display = "none"; capa.querySelectorAll(".provoca,.flotante,.dios").forEach(b => b.remove());
  vista(); barra();
}
function vista() { cam.position.set(1.3, 1.8, 4.5); cam.lookAt(-.1, 1.3, 0); }
$("start").onclick = () => { audioInit(); if (AC && AC.state === "suspended") AC.resume(); reinicia(); $("rec").innerHTML = ""; $("start").disabled = true; document.body.classList.add("jugando");
  ST.fase = "juego"; musica(true); msg("🤘 ¡Toca las provocaciones! Evita las verdes (le haces la pelota)."); bocadillo("Buenos días, plebe. Hoy os hablaré de la Escuela Austriaca.", fed); };

const reloj = new THREE.Clock(); let tPrev = 0;
(function bucle() {
  requestAnimationFrame(bucle); const t = reloj.getElapsedTime(), dt = Math.min(.05, t - tPrev); tPrev = t;
  const n = ST.nerv / 100;
  if (ST.fase === "juego") {
    ST.t -= dt; ST.spawn -= dt; ST.hablaT -= dt; ST.proxCalma -= dt;
    if (ST.spawn <= 0) { burbuja(); ST.spawn = Math.max(.42, .85 - (DUR - ST.t) * .006); }
    if (ST.hablaT <= 0) { habla(); ST.hablaT = 3 + Math.random() * 2; }
    ST.nerv = Math.max(0, ST.nerv - dt * (2.2 + n * 2)); // he slowly calms down by himself
    if (!ST.calmador && ST.proxCalma <= 0) { llegaCalmador(); ST.proxCalma = 9 + Math.random() * 6; }
    const c = ST.calmador;
    if (c) {
      const dest = c.vida > 0 ? c.x : c.lado * 10, dx = dest - c.h.g.position.x;
      c.h.g.rotation.y = (dx > 0 ? 1 : -1) * Math.PI / 2;
      if (Math.abs(dx) > .1) { c.h.g.position.x += Math.sign(dx) * Math.min(Math.abs(dx), dt * (c.vida > 0 ? 3.2 : 6)); animar(c.h, "correr", t, c.vida > 0 ? 1 : 1.6); }
      else if (c.vida > 0) { if (!c.llegado) { c.llegado = true; bocadillo(pick(CALMA[c.quien]), c.h); } c.h.g.rotation.y = -c.lado * .8; animar(c.h, "reposo", t); c.vida -= dt; ST.nerv = Math.max(0, ST.nerv - dt * (c.quien === "ama" ? 9 : 7)); }
      else { c.h.g.visible = false; ST.calmador = null; $("echar").style.display = "none"; msg("🤘 ¡Vía libre! Dale caña."); }
      if (c.vida <= 0 && c.echar > 0 && Math.abs(dx) <= .1) { c.h.g.visible = false; ST.calmador = null; $("echar").style.display = "none"; }
      if (c.vida <= 0 && ST.calmador === c) $("echar").style.display = "none";
    }
    if (ST.t <= 0) { ST.t = 0; capa.querySelectorAll(".provoca").forEach(b => b.remove()); if (ST.calmador) { ST.calmador.h.g.visible = false; ST.calmador = null; } terminar(false); }
    if (Math.random() < n * n * .6) humo(n > .75);
    barra();
  }
  // PheDiox: vibrate proportional to nerves, turn red, wave arms when furious
  if (fed.g.visible) {
    const a = ST.fase === "boom" ? .12 : n * n * .09;
    fed.g.position.set(P0.x + (Math.random() - .5) * a, (Math.random() - .5) * a * .5, P0.z + (Math.random() - .5) * a);
    pielMat.color.copy(pielBase).lerp(new THREE.Color(0xff1010), Math.min(1, n * 1.1));
    if (n > .55 || ST.fase === "boom") animar(fed, "festejo", t * (1 + n * 2)); else { reposo(fed); fed.bd.rotation.z = .3 + Math.sin(t * 2.5) * .25; fed.cd.rotation.x = -1.2; fed.cab.rotation.y = Math.sin(t * .8) * .2; }
    fed.g.scale.set(1.5 + n * .12 + Math.sin(t * 30) * n * .02, 1.02 + n * .05, 1.5 + n * .12);
  }
  rojo.intensity = n * 30 * (.6 + Math.random() * .4); cian.intensity = n > .5 ? (n - .5) * 40 * (Math.random() < .3 ? 1 : 0) : 0;
  for (const h of humos) if (h.vida > 0) { h.vida -= dt * .9; h.m.position.addScaledVector(h.v, dt); h.m.scale.setScalar(1 + (1 - h.vida) * 3); h.m.material.opacity = h.vida * .7; if (h.vida <= 0) h.m.visible = false; }
  for (const p of trozos) { p.v.y -= 18 * dt; p.m.position.addScaledVector(p.v, dt); if (p.m.position.y < .05) { p.m.position.y = .05; p.v.multiplyScalar(.5); p.v.y *= -.4; } p.m.rotation.x += p.r.x * dt; p.m.rotation.y += p.r.y * dt; }
  if (trozos.bola) { const b = trozos.bola; b.scale.multiplyScalar(1 + dt * 2.5); b.material.opacity = Math.max(0, b.material.opacity - dt * .7); trozos.luz.intensity = Math.max(0, trozos.luz.intensity - dt * 30); }
  if (ST.fase === "juego" || ST.fase === "fin" || ST.fase === "") { vista(); const sh = ST.shake + (n > .85 ? .25 : 0); if (sh > 0) { cam.position.x += (Math.random() - .5) * .12 * sh; cam.position.y += (Math.random() - .5) * .1 * sh; } }
  else if (ST.fase === "boom" && ST.shake > 0) { cam.position.x += (Math.random() - .5) * .3 * ST.shake; }
  ST.shake = Math.max(0, ST.shake - dt * 2);
  renderer.render(escena, cam); colocaBocatas();
})();
reinicia(); msg("Pulsa EMPEZAR. PheDiox está en el patio explicando el anarcocapitalismo a quien no se lo ha pedido.");
window.__xatals = { ST, estalla, llegaCalmador, burbuja, RIFF, fed };
