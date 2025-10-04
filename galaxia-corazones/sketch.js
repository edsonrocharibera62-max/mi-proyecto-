// sketch.js - Galaxia de corazones (p5.js + p5.sound)

let hearts = [];
let stars = [];
let numArms = 4;
let heartsPerArm = 90;
let center;
let audio, fft;
let playBtn, pauseBtn, volSlider;

// ======= FRASES DE AMOR =======
let frases = [
  "Eres la estrella que ilumina mi universo, el latido que da vida a mi galaxia.",
  "En cada corazón que late en este cielo, está escrito lo mucho que te amo.",
  "Si pudiera regalarte algo, sería un viaje por mi alma, para que veas que todo mi universo eres tú.",
  "Tus ojos son mi constelación favorita, y tu sonrisa, la melodía que hace bailar a mis planetas.",
  "Mi amor por ti es infinito, como la galaxia de corazones que nunca dejará de brillar."
];

let fraseActual = 0;
let alphaTexto = 0;
let mostrando = true;
let cambioCada = 500; // frames antes de cambiar frase (~8s a 60fps)
let contadorFrames = 0;

function preload() {
  soundFormats('mp3', 'ogg');
  // Carga tu mp3 en assets/galaxy.mp3
  audio = loadSound('assets/galaxy.mp3');
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  center = createVector(width/2, height/2);
  pixelDensity(1);
  fft = new p5.FFT(0.9, 256);
  if (audio) audio.setVolume(0.6);

  // Bind controles (están en index.html)
  playBtn = select('#playBtn');
  pauseBtn = select('#pauseBtn');
  volSlider = select('#vol');

  playBtn.mousePressed(() => { if (audio && !audio.isPlaying()) audio.loop(); });
  pauseBtn.mousePressed(() => { if (audio && audio.isPlaying()) audio.pause(); });
  volSlider.input(() => { if (audio) audio.setVolume(volSlider.value()); });

  // Estrellas de fondo
  for (let i = 0; i < 300; i++) {
    stars.push({
      x: random(width),
      y: random(height),
      size: random(0.4, 3.2),
      blink: random(0.01, 0.06),
      off: random(TWO_PI)
    });
  }

  // Crear corazones en brazos espirales
  for (let a = 0; a < numArms; a++) {
    let armOffset = a * TWO_PI / numArms;
    for (let i = 0; i < heartsPerArm; i++) {
      let t = i / heartsPerArm;
      let theta = t * 8 * PI + armOffset;
      let r = map(i, 0, heartsPerArm, 14, max(width, height) * 0.85);
      let size = random(6, 28);
      // hue entre 320 (magenta) y 10 (rosado/rojo) - usaremos HSB
      let hue = random(320, 10 + 360) % 360;
      hearts.push(new Heart(theta, r, size, hue));
    }
  }
}

class Heart {
  constructor(angle, radius, size, hue) {
    this.baseAngle = angle;
    this.angle = angle;
    this.radius = radius;
    this.size = size;
    this.hue = hue;
    this.seed = random(1000);
    this.x = 0; this.y = 0;
    this.currentSize = size;
    this.rotation = 0;
  }
  update(audioAmp) {
    // ligeras variaciones y rotación
    this.angle += 0.0009 + (noise(this.seed + frameCount * 0.001) - 0.5) * 0.004;
    let rWobble = this.radius + sin(frameCount * 0.002 + this.seed) * 6;
    this.x = center.x + cos(this.angle) * rWobble;
    this.y = center.y + sin(this.angle) * rWobble;
    this.currentSize = this.size * (1 + audioAmp * 1.4); // reacción al audio
    this.rotation = this.angle * 0.18;
  }
  draw() {
    push();
    translate(this.x, this.y);
    rotate(this.rotation);
    // sombra/glow (canvas context)
    drawingContext.shadowBlur = 30;
    // elegir un color de glow cálido/rosado
    drawingContext.shadowColor = colorToCSS(hsbToRgb(this.hue, 80, 100, 0.85));
    noStroke();
    colorMode(HSB, 360, 100, 100, 1);
    fill(this.hue, 80, 100, 0.95);
    drawParametricHeart(0, 0, this.currentSize);
    colorMode(RGB, 255);
    drawingContext.shadowBlur = 0;
    pop();
  }
}

// Función que dibuja un corazón por la curva paramétrica
function drawParametricHeart(x, y, size) {
  push();
  translate(x, y);
  scale(size / 18); // calibramos tamaño base
  beginShape();
  for (let t = 0; t <= TWO_PI + 0.001; t += 0.12) {
    let hx = 16 * pow(sin(t), 3);
    let hy = -(13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t));
    vertex(hx, hy);
  }
  endShape(CLOSE);
  pop();
}

// Convertir color HSB a CSS rgba string (sin usar colorMode global)
function hsbToRgb(h, s, v, a=1) {
  // h: 0-360, s:0-100, v:0-100
  s = constrain(s, 0, 100) / 100;
  v = constrain(v, 0, 100) / 100;
  let c = v * s;
  let hh = (h % 360) / 60;
  let x = c * (1 - Math.abs((hh % 2) - 1));
  let r1, g1, b1;
  if (hh >= 0 && hh < 1) { r1 = c; g1 = x; b1 = 0; }
  else if (hh < 2) { r1 = x; g1 = c; b1 = 0; }
  else if (hh < 3) { r1 = 0; g1 = c; b1 = x; }
  else if (hh < 4) { r1 = 0; g1 = x; b1 = c; }
  else if (hh < 5) { r1 = x; g1 = 0; b1 = c; }
  else { r1 = c; g1 = 0; b1 = x; }
  let m = v - c;
  let r = Math.round((r1 + m) * 255);
  let g = Math.round((g1 + m) * 255);
  let b = Math.round((b1 + m) * 255);
  return [r, g, b, a];
}
function colorToCSS(arr) {
  // arr = [r,g,b,a]
  return `rgba(${arr[0]}, ${arr[1]}, ${arr[2]}, ${arr[3]})`;
}

function draw() {
  // fondo tipo nebulosa con gradiente radial
  setGradientBackground();

  // estrellas que parpadean
  for (let s of stars) {
    let b = (sin(frameCount * s.blink + s.off) + 1) * 0.5;
    noStroke();
    fill(255, 255 * b);
    ellipse(s.x, s.y, s.size * (0.6 + b));
  }

  // Audio analysis
  fft.analyze();
  let bass = fft.getEnergy('bass') / 255;
  let mid = fft.getEnergy('mid') / 255;
  let amp = constrain(bass * 0.9 + mid * 0.3, 0, 1);

  // actualizar y dibujar corazones
  for (let h of hearts) {
    h.update(amp);
    h.draw();
  }

  // Mostrar frase romántica
  mostrarFrase();
}

function setGradientBackground() {
  // Usamos drawingContext para un gradiente radial colorido
  let g = drawingContext;
  let cx = center.x, cy = center.y;
  let radius = max(width, height) * 0.9;
  let grad = g.createRadialGradient(cx, cy, 10, cx, cy, radius);
  grad.addColorStop(0, '#0b0012');
  grad.addColorStop(0.25, '#140016');
  grad.addColorStop(0.55, '#2a052e');
  grad.addColorStop(1, '#020003');
  g.fillStyle = grad;
  g.fillRect(0, 0, width, height);
}

function mostrarFrase() {
  push();
  textAlign(CENTER, CENTER);
  // Escala de texto según ancho de pantalla para que se lea bien en móviles
  let baseSize = constrain(floor(width / 30), 16, 36);
  textSize(baseSize);
  textFont("Georgia");
  fill(255, 200, 240, alphaTexto);
  noStroke();
  // Dibujamos con un ligero glow (canvas shadow)
  drawingContext.shadowBlur = 18;
  drawingContext.shadowColor = 'rgba(255,160,200,0.25)';
  text(frases[fraseActual], width/2, height * 0.9);
  drawingContext.shadowBlur = 0;
  pop();

  // transición fade-in / fade-out
  if (mostrando) {
    alphaTexto = lerp(alphaTexto, 255, 0.02);
  } else {
    alphaTexto = lerp(alphaTexto, 0, 0.02);
  }

  // control del cambio de frase
  contadorFrames++;
  if (contadorFrames > cambioCada) {
    mostrando = !mostrando;
    contadorFrames = 0;
    if (mostrando) {
      fraseActual = (fraseActual + 1) % frases.length;
    }
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  center.set(width / 2, height / 2);
}