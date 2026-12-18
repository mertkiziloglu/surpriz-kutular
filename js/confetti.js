// Oyun sonu konfeti efekti (canvas).
const COLORS = ['#ff5b3a', '#ffc233', '#ff8fb4', '#2fd39a', '#4fb3ff', '#a98bff', '#fbf7ef'];
const DURATION_MS = 3800;
const GRAVITY = 0.12;
let frameId = 0;

function createPiece(width, height) {
  return {
    x: Math.random() * width,
    y: -Math.random() * height * 0.6,
    vx: (Math.random() - 0.5) * 4,
    vy: Math.random() * 3 + 2,
    size: Math.random() * 8 + 6,
    rotation: Math.random() * Math.PI,
    spin: (Math.random() - 0.5) * 0.3,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
  };
}

function advance(piece) {
  piece.vy += GRAVITY;
  piece.x += piece.vx;
  piece.y += piece.vy;
  piece.rotation += piece.spin;
  return piece;
}

function drawPiece(ctx, piece) {
  ctx.save();
  ctx.translate(piece.x, piece.y);
  ctx.rotate(piece.rotation);
  ctx.fillStyle = piece.color;
  ctx.fillRect(-piece.size / 2, -piece.size / 4, piece.size, piece.size / 2);
  ctx.restore();
}

function prepareCanvas(canvas) {
  const ratio = window.devicePixelRatio || 1;
  canvas.width = window.innerWidth * ratio;
  canvas.height = window.innerHeight * ratio;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  return ctx;
}

export function launchConfetti() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const canvas = document.getElementById('confetti');
  const ctx = prepareCanvas(canvas);
  const pieces = Array.from({ length: 170 }, () => createPiece(window.innerWidth, window.innerHeight));
  const startedAt = performance.now();
  cancelAnimationFrame(frameId);
  const step = (now) => {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    if (now - startedAt > DURATION_MS) return;
    pieces.forEach((piece) => drawPiece(ctx, advance(piece)));
    frameId = requestAnimationFrame(step);
  };
  frameId = requestAnimationFrame(step);
}
