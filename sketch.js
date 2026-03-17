// ─────────────────────────────────────────────────────────────
//  STATIC — Generative Brand Identity
//  sketch.js
//
//  HOW IT WORKS:
//  1. A <canvas> fills the whole screen
//  2. Every animation frame we clear it and redraw
//  3. Mouse position controls glitch intensity
//  4. Three modes (logo / poster / system) draw different layouts
// ─────────────────────────────────────────────────────────────

// ─── CONSTANTS ───────────────────────────────────────────────
const ACCENT   = '#00F0FF';   // electric blue — the only color
const BG       = '#0a0a0a';   // near-black background
const WHITE    = '#ffffff';
const FONT     = "'Arial Black', Arial, sans-serif";

// ─── STATE ───────────────────────────────────────────────────
let canvas, ctx;              // canvas element + 2D context
let W, H;                     // canvas dimensions (updated on resize)
let mouseX = 0.5;             // normalised 0–1 (centre by default)
let mouseY = 0.5;
let mode   = 'logo';          // current view: 'logo' | 'poster' | 'system'
let frame  = 0;               // frame counter (drives animation)
let lastBurst = -999;         // frame number of last glitch burst

// ─── SETUP ───────────────────────────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
  canvas = document.getElementById('canvas');
  ctx    = canvas.getContext('2d');

  resize();
  bindEvents();
  loop();     // start the animation loop
});

// Resize canvas to fill the window
function resize() {
  W = canvas.width  = window.innerWidth;
  H = canvas.height = window.innerHeight;
}

// ─── EVENT LISTENERS ─────────────────────────────────────────
function bindEvents() {

  // Window resize
  window.addEventListener('resize', resize);

  // Mouse tracking — normalise to 0-1 range
  window.addEventListener('mousemove', e => {
    mouseX = e.clientX / W;
    mouseY = e.clientY / H;
  });

  // Reset mouse to centre when it leaves the window
  window.addEventListener('mouseleave', () => {
    mouseX = 0.5;
    mouseY = 0.5;
  });

  // Touch support (for mobile / kiosk)
  window.addEventListener('touchmove', e => {
    e.preventDefault();
    mouseX = e.touches[0].clientX / W;
    mouseY = e.touches[0].clientY / H;
  }, { passive: false });

  // Tab buttons
  document.querySelectorAll('.tab').forEach(btn => {
    btn.addEventListener('click', () => {
      mode = btn.dataset.mode;
      document.querySelectorAll('.tab').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  // Keyboard shortcuts  L = logo  P = poster  S = system  Space = burst
  window.addEventListener('keydown', e => {
    const map = { l: 'logo', p: 'poster', s: 'system' };
    if (map[e.key]) {
      mode = map[e.key];
      document.querySelectorAll('.tab').forEach(b => {
        b.classList.toggle('active', b.dataset.mode === mode);
      });
    }
    if (e.code === 'Space') triggerBurst();
  });
}

// ─── ANIMATION LOOP ──────────────────────────────────────────
function loop() {
  frame++;
  updateHUD();

  // Random automatic burst every ~5 seconds
  if (frame - lastBurst > 300 && Math.random() < 0.004) triggerBurst();

  // Draw the current mode
  if (mode === 'logo')   drawLogo();
  if (mode === 'poster') drawPoster();
  if (mode === 'system') drawSystem();
  if (mode === 'frequency') drawFrequency();

  requestAnimationFrame(loop);
}

function triggerBurst() {
  lastBurst = frame;
}

// Update the bottom HUD timer
function updateHUD() {
  const secs  = Math.floor(frame / 60);
  const mins  = Math.floor(secs / 60);
  const ss    = String(secs % 60).padStart(2, '0');
  const mm    = String(mins).padStart(2, '0');
  document.getElementById('hud-right').textContent = `${mm}:${ss}`;
}

// ─── SHARED DRAWING HELPERS ───────────────────────────────────

// Fill the background and draw CRT pixel noise
function drawBackground(noiseIntensity = 0.015) {
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, W, H);

  // Pixel noise — ImageData is fast for per-pixel effects
  const img = ctx.createImageData(W, H);
  const d   = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const v = Math.random() < noiseIntensity
      ? Math.random() * 80    // bright noise pixel
      : Math.random() * 10;   // dark noise pixel
    d[i] = d[i+1] = d[i+2] = v;
    d[i+3] = Math.round(v * 0.4);  // semi-transparent
  }
  ctx.putImageData(img, 0, 0);
}

// Horizontal CRT scanlines
function drawScanlines() {
  for (let y = 0; y < H; y += 3) {
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(0, y, W, 1);
  }
}

// Custom crosshair cursor drawn on canvas
function drawCursor() {
  const cx = mouseX * W;
  const cy = mouseY * H;
  ctx.strokeStyle = ACCENT;
  ctx.lineWidth   = 1;
  ctx.globalAlpha = 0.8;
  ctx.beginPath(); ctx.moveTo(cx - 10, cy); ctx.lineTo(cx + 10, cy); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx, cy - 10); ctx.lineTo(cx, cy + 10); ctx.stroke();
  ctx.globalAlpha = 0.25;
  ctx.beginPath(); ctx.arc(cx, cy, 18, 0, Math.PI * 2); ctx.stroke();
  ctx.globalAlpha = 1;
}

// Glitch text — slices the word into horizontal strips and offsets each randomly
// text     : the string to draw
// x, y     : centre position
// size     : font size in px
// glitchAmt: 0 = no glitch, 1 = maximum chaos
// color    : fill color (default white)
function glitchText(text, x, y, size, glitchAmt, color = WHITE) {
  ctx.font      = `900 ${size}px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const slices  = 10;
  const sliceH  = (size * 1.3) / slices;

  for (let i = 0; i < slices; i++) {
    // Each slice shifts horizontally by a random amount
    const shift = (Math.random() - 0.5) * glitchAmt * size * 0.18;
    const yTop  = y - (size * 0.65) + i * sliceH;

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, yTop, W, sliceH + 1);   // clip to this slice
    ctx.clip();

    // Main text
    ctx.fillStyle = color;
    ctx.fillText(text, x + shift, y);

    // Occasional chromatic aberration — cyan ghost offset
    if (Math.random() < glitchAmt * 0.25) {
      ctx.fillStyle   = ACCENT;
      ctx.globalAlpha = 0.55;
      ctx.fillText(text, x + shift + 3, y + 1);
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }
}

// ─── LOGO MODE ────────────────────────────────────────────────
function drawLogo() {
  // Mouse distance from centre drives the interference level
  const dist        = Math.hypot(mouseX - 0.5, mouseY - 0.5);
  const interference = dist * 1.5;
  const t           = frame * 0.02;
  const burstActive = frame - lastBurst < 15;

  // Glitch amount: more when burst, more when mouse is far from centre
  const glitch = burstActive
    ? 0.95
    : interference * 0.45 + Math.sin(t * 3) * 0.05 + 0.06;

  drawBackground(0.015 + interference * 0.025 + (burstActive ? 0.1 : 0));

  // Random horizontal glitch bar
  if (Math.random() < glitch * 0.2) {
    ctx.fillStyle = `rgba(0,240,255,${Math.random() * 0.12})`;
    ctx.fillRect(0, Math.random() * H, W * (0.3 + Math.random() * 0.5), Math.random() * 5 + 1);
  }

  const cx = W / 2;
  const cy = H / 2;

  // Thin horizontal signal line through centre
  ctx.fillStyle = 'rgba(0,240,255,0.06)';
  ctx.fillRect(0, cy - 1, W, 2);

  // ── Main wordmark ──
  const mainSize = Math.min(W * 0.18, 180);
  glitchText('STATIC', cx, cy, mainSize, glitch);

  // ── Tagline ──
  ctx.font         = `400 ${Math.min(W * 0.022, 18)}px monospace`;
  ctx.textAlign    = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle    = `rgba(0,240,255,${0.5 + Math.sin(t * 2) * 0.15})`;
  const tagline    = burstActive ? '███ ████████ ██████' : 'AN EXPERIMENTAL CREATIVE STUDIO';
  ctx.fillText(tagline, cx, cy + mainSize * 0.65);

  // ── Rule line below tagline ──
  ctx.strokeStyle = 'rgba(0,240,255,0.18)';
  ctx.lineWidth   = 1;
  const lineY     = cy + mainSize * 0.88;
  ctx.beginPath();
  ctx.moveTo(cx - mainSize * 1.15, lineY);
  ctx.lineTo(cx + mainSize * 1.15, lineY);
  ctx.stroke();

  // ── Sub-tagline ──
  ctx.font      = `400 ${Math.min(W * 0.015, 13)}px monospace`;
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.fillText('EST. 2025  ·  SIGNAL / NOISE  ·  EVERYWHERE', cx, lineY + 20);

  drawScanlines();
  drawCursor();
}

// ─── POSTER MODE ──────────────────────────────────────────────
function drawPoster() {
  const t = frame * 0.018;
  drawBackground(0.02);

  // Background grid pattern
  const cols = 20, rows = 14;
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      const n = Math.sin(i * 0.7 + t) * Math.cos(j * 0.5 - t * 0.8);
      ctx.fillStyle = `rgba(0,240,255,${Math.max(0, n * 0.08)})`;
      ctx.fillRect(i * (W / cols), j * (H / rows), W / cols - 1, H / rows - 1);
    }
  }

  // Three-line poster headline
  const cx    = W / 2;
  const lines = ['NOISE', 'IS THE', 'SIGNAL'];
  lines.forEach((line, i) => {
    const y      = H * 0.25 + i * H * 0.22;
    const gAmt   = 0.04 + Math.sin(t + i) * 0.035;
    glitchText(line, cx, y, Math.min(W * 0.12, 110), gAmt);
  });

  // Studio name at bottom
  ctx.font      = `400 ${Math.min(W * 0.018, 16)}px monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = `rgba(0,240,255,0.65)`;
  ctx.fillText('STATIC  ·  CREATIVE STUDIO', cx, H * 0.88);

  // Border
  ctx.strokeStyle = 'rgba(0,240,255,0.25)';
  ctx.lineWidth   = 1;
  ctx.strokeRect(W * 0.07, H * 0.05, W * 0.86, H * 0.9);

  drawScanlines();
  drawCursor();
}

// ─── SYSTEM MODE ──────────────────────────────────────────────
function drawSystem() {
  const t = frame * 0.015;
  drawBackground(0.012);

  // Brand system elements with positions
  const cx = W / 2;
  const elements = [
    { label: 'MARK',   sub: 'GENERATIVE LOGOTYPE', x: cx,         y: H * 0.22, size: Math.min(W * 0.08, 72) },
    { label: 'WORD',   sub: 'DISTORTED SANS',      x: cx,         y: H * 0.50, size: Math.min(W * 0.05, 46) },
    { label: 'TYPE',   sub: 'CONDENSED MONO',      x: W * 0.2,   y: H * 0.76, size: Math.min(W * 0.03, 28) },
    { label: 'COLOR',  sub: '0A0A0A / 00F0FF',     x: W * 0.5,   y: H * 0.76, size: Math.min(W * 0.03, 28) },
    { label: 'MOTION', sub: 'GLITCH / DRIFT',      x: W * 0.8,   y: H * 0.76, size: Math.min(W * 0.03, 28) },
  ];

  // Connector lines from MARK down to child elements
  ctx.strokeStyle = 'rgba(0,240,255,0.12)';
  ctx.lineWidth   = 0.5;
  elements.slice(1).forEach(el => {
    ctx.beginPath();
    ctx.moveTo(elements[0].x, elements[0].y + elements[0].size * 0.6);
    ctx.lineTo(el.x, el.y - el.size * 0.6);
    ctx.stroke();
  });

  // Draw each element
  elements.forEach((el, i) => {
    const gAmt = 0.035 + Math.sin(t * 2 + i * 1.4) * 0.025;
    glitchText(el.label, el.x, el.y, el.size, gAmt);

    // Sub-label
    ctx.font         = `400 ${Math.min(W * 0.012, 11)}px monospace`;
    ctx.textAlign    = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle    = 'rgba(0,240,255,0.38)';
    ctx.fillText(el.sub, el.x, el.y + el.size * 0.75);
  });

  // Title
  ctx.font         = `400 ${Math.min(W * 0.012, 11)}px monospace`;
  ctx.textAlign    = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle    = 'rgba(0,240,255,0.28)';
  ctx.fillText('BRAND SYSTEM v1.0', 20, 50);

  drawScanlines();
  drawCursor();
}

// ─── FREQUENCY MODE ──────────────────────────────────────────
// Uses the Web Audio API to read microphone input
// The louder the sound, the more the identity reacts

let audioContext, analyser, micData;
let micActive = false;

// Call this once when frequency mode is first selected
async function initMic() {
  if (micActive) return;       // don't init twice
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    audioContext  = new AudioContext();
    analyser      = audioContext.createAnalyser();
    analyser.fftSize = 256;
    micData       = new Uint8Array(analyser.frequencyBinCount);
    audioContext.createMediaStreamSource(stream).connect(analyser);
    micActive = true;
  } catch (e) {
    console.warn('Microphone access denied');
  }
}

// Returns a 0-1 value representing current volume
function getVolume() {
  if (!micActive) return 0;
  analyser.getByteFrequencyData(micData);
  const avg = micData.reduce((a, b) => a + b, 0) / micData.length;
  return avg / 128;   // normalise to 0-1
}

function drawFrequency() {
  initMic();   // request mic on first draw (browser will ask permission)

  const vol = getVolume();
  const t   = frame * 0.02;
  const cx  = W / 2;
  const cy  = H / 2;

  drawBackground(0.01 + vol * 0.06);

  // Frequency bars radiating from centre
  if (micActive) {
    analyser.getByteFrequencyData(micData);
    const bars  = micData.length;
    const radius = Math.min(W, H) * 0.22;
    for (let i = 0; i < bars; i++) {
      const angle  = (i / bars) * Math.PI * 2;
      const barH   = (micData[i] / 255) * Math.min(W, H) * 0.25;
      const x1     = cx + Math.cos(angle) * radius;
      const y1     = cy + Math.sin(angle) * radius;
      const x2     = cx + Math.cos(angle) * (radius + barH);
      const y2     = cy + Math.sin(angle) * (radius + barH);
      const alpha  = 0.3 + (micData[i] / 255) * 0.7;
      ctx.strokeStyle = `rgba(0,240,255,${alpha})`;
      ctx.lineWidth   = 1.5;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    }
  }

  // Logo reacts to volume — louder = more glitch
  const glitch = 0.05 + vol * 0.9;
  const size   = Math.min(W * 0.15, 140) * (1 + vol * 0.08);
  glitchText('STATIC', cx, cy, size, glitch);

  // Volume ring around logo
  ctx.strokeStyle = `rgba(0,240,255,${0.15 + vol * 0.5})`;
  ctx.lineWidth   = 1;
  ctx.beginPath();
  ctx.arc(cx, cy, Math.min(W, H) * 0.2 + vol * 40, 0, Math.PI * 2);
  ctx.stroke();

  // Volume readout
  ctx.font         = `400 ${Math.min(W * 0.013, 12)}px monospace`;
  ctx.textAlign    = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle    = 'rgba(0,240,255,0.3)';
  ctx.fillText(`INPUT: ${Math.round(vol * 100)}%`, 20, 50);

  drawScanlines();
  drawCursor();
}