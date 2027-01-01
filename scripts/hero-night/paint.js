// The brush: opaque gouache strokes, dry edges and lamplight on canvas. Brought over from tap-to-unwrap/art.
import { between, ribbon, rnd, seed, wobble } from './brush.js';

export const shade = (hex, amount) => {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(amount > 0 ? v + (255 - v) * amount : v * (1 + amount)))));
  return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
};


const bounds = (pts) => [Math.min(...pts.map((q) => q[0])), Math.min(...pts.map((q) => q[1])), Math.max(...pts.map((q) => q[0])), Math.max(...pts.map((q) => q[1]))];

export function createPainter(canvas, width = 1000, height = 1000) {
  canvas.width = width;
  canvas.height = height;
  const g = canvas.getContext('2d');
  g.lineCap = g.lineJoin = 'round';

  // Curves through the midpoints, so nothing has a ruler edge.
  const path = (pts) => {
    const n = pts.length;
    const mid = (i) => [(pts[i % n][0] + pts[(i + 1) % n][0]) / 2, (pts[i % n][1] + pts[(i + 1) % n][1]) / 2];
    g.beginPath();
    g.moveTo(...mid(n - 1));
    pts.forEach(([x, y], i) => g.quadraticCurveTo(x, y, ...mid(i)));
    g.closePath();
  };
  const fill = (pts, color, alpha = 1) => {
    g.globalAlpha = alpha;
    g.fillStyle = color;
    path(pts);
    g.fill();
    g.globalAlpha = 1;
  };
  const clip = (pts, draw) => {
    g.save();
    path(pts);
    g.clip();
    draw();
    g.restore();
  };

  // One loaded brush: a few bristles dragged together, slightly curved.
  function dab(x, y, len, w, angle, color, alpha = 0.6) {
    g.strokeStyle = color;
    const bend = between(-0.16, 0.16) * len;
    for (let b = 0; b < 5; b++) {
      const off = (b / 4 - 0.5) * w;
      const ox = -Math.sin(angle) * off, oy = Math.cos(angle) * off;
      const l = len * between(0.6, 1.1);
      g.globalAlpha = alpha * between(0.5, 1);
      g.lineWidth = (w / 5) * between(0.9, 1.7);
      g.beginPath();
      g.moveTo(x + ox - (Math.cos(angle) * l) / 2, y + oy - (Math.sin(angle) * l) / 2);
      g.quadraticCurveTo(x + ox - Math.sin(angle) * bend, y + oy + Math.cos(angle) * bend, x + ox + (Math.cos(angle) * l) / 2, y + oy + (Math.sin(angle) * l) / 2);
      g.stroke();
    }
    g.globalAlpha = 1;
  }

  // A painted shape: flat coat, strokes inside it, then loose light and shadow along its sides.
  function painted(points, color, { rough = 5, angle = Math.PI / 2, size = 40, tone = 0.2, light = true, edges = light } = {}) {
    const edge = wobble(points, rough);
    fill(edge, color);
    for (let i = 0; i < 2; i++) fill(wobble(points, rough * 1.8), color, 0.35);
    const [x0, y0, x1, y1] = bounds(edge);
    clip(edge, () => {
      const count = Math.ceil(((x1 - x0) * (y1 - y0)) / (size * size * 0.14));
      for (let i = 0; i < count; i++) {
        const x = between(x0, x1), y = between(y0, y1);
        const bias = light ? (0.5 - (y - y0) / (y1 - y0 || 1)) * 0.22 - ((x - x0) / (x1 - x0 || 1) - 0.5) * 0.12 : 0;
        dab(x, y, size * between(0.7, 1.9), size * between(0.22, 0.5), angle + between(-0.3, 0.3), shade(color, bias + between(-tone, tone)), 0.62);
      }
      for (let i = 0; light && i < count / 12; i++) dab(between(x0, x1), between(y0, y1), size * between(0.5, 1.1), size * 0.16, angle + between(-0.1, 0.1), shade(color, rnd() > 0.5 ? 0.26 : -0.24), 0.45);
    });
    if (edges && x1 - x0 > 60 && y1 - y0 > 60) {
      const along = (ax, ay, bx, by, tint) => {
        for (let t = 0; t < 0.9; t += between(0.18, 0.34)) {
          const to = Math.min(1, t + between(0.2, 0.4)), j = between(-5, 5);
          dab(ax + ((bx - ax) * (t + to)) / 2 + j, ay + ((by - ay) * (t + to)) / 2 + between(-3, 3), Math.hypot(bx - ax, by - ay) * (to - t), between(6, 11), Math.atan2(by - ay, bx - ax), tint, 0.7);
        }
      };
      points.forEach(([ax, ay], i) => {
        const [bx, by] = points[(i + 1) % points.length];
        if (by < ay - 70 && ax < (x0 + x1) / 2) along(ax + 6, ay, bx + 6, by, shade(color, 0.36));
        else if (by > ay + 70 && ax > (x0 + x1) / 2) along(ax - 6, ay, bx - 6, by, shade(color, -0.38));
      });
    }
    return edge;
  }

  function glow(x, y, r, rgb = '255,184,92', strength = 0.6) {
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(${rgb},${strength})`);
    gr.addColorStop(0.45, `rgba(${rgb},${strength * 0.35})`);
    gr.addColorStop(1, `rgba(${rgb},0)`);
    g.globalCompositeOperation = 'screen';
    g.fillStyle = gr;
    g.fillRect(x - r, y - r, r * 2, r * 2);
    g.globalCompositeOperation = 'source-over';
  }

  const stroke = (points, color, w, opt) => fill(ribbon(wobble(points, w * 0.25, false, 18), w, opt), color);

  // Paper tooth, the last coat on every loose piece.
  function finish(grain = 11) {
    seed(3);
    const img = g.getImageData(0, 0, width, height);
    for (let y = 0; y < height - 1; y += 2) {
      for (let x = 0; x < width - 1; x += 2) {
        const n = (rnd() - 0.5) * grain;
        for (const at of [0, 4, width * 4, width * 4 + 4]) {
          const i = (y * width + x) * 4 + at;
          img.data[i] += n;
          img.data[i + 1] += n;
          img.data[i + 2] += n;
        }
      }
    }
    g.putImageData(img, 0, 0);
  }

  return { g, fill, clip, dab, painted, glow, stroke, finish };
}
