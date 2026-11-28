// Feathers, dust, falling leaves and escape confetti. Particles are
// visual only: they never change the world, only how it looks.
export function createParticles() {
  const list = [];

  function add(p) {
    if (list.length < 400) list.push(p);
  }

  return {
    burst(x, y, kind, n) {
      for (let i = 0; i < n; i += 1) {
        const a = Math.random() * Math.PI * 2;
        const sp = 60 + Math.random() * 220;
        if (kind === 'feather') {
          add({
            kind, x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 80,
            life: 0.9 + Math.random() * 0.7, age: 0, size: 5 + Math.random() * 6,
            rot: Math.random() * Math.PI * 2, vr: (Math.random() - 0.5) * 8,
            color: Math.random() < 0.5 ? '#8d5a2b' : '#e8dcc8',
          });
        } else if (kind === 'confetti') {
          const colors = ['#e25822', '#f2a007', '#7fb069', '#4a7c59', '#fff3d6'];
          add({
            kind, x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 140,
            life: 1.4 + Math.random() * 1.2, age: 0, size: 5 + Math.random() * 6,
            rot: Math.random() * Math.PI * 2, vr: (Math.random() - 0.5) * 10,
            color: colors[i % colors.length],
          });
        } else {
          // dust
          add({
            kind, x, y, vx: Math.cos(a) * sp * 0.5, vy: -Math.random() * 60,
            life: 0.4 + Math.random() * 0.4, age: 0, size: 3 + Math.random() * 5,
            rot: 0, vr: 0, color: '#c9a06a',
          });
        }
      }
    },
    leaf(x, y, vx) {
      add({
        kind: 'leaf', x, y, vx, vy: 20 + Math.random() * 30,
        life: 6, age: 0, size: 6 + Math.random() * 6,
        rot: Math.random() * Math.PI * 2, vr: (Math.random() - 0.5) * 2,
        color: ['#e25822', '#f2a007', '#b3541e', '#7fb069'][Math.floor(Math.random() * 4)],
      });
    },
    step(dt) {
      for (let i = list.length - 1; i >= 0; i -= 1) {
        const p = list[i];
        p.age += dt;
        if (p.age >= p.life) {
          list.splice(i, 1);
          continue;
        }
        p.vy += p.kind === 'leaf' ? 12 * dt : 320 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        if (p.kind === 'leaf') p.x += Math.sin(p.age * 3 + p.rot) * 18 * dt;
      }
    },
    draw(ctx) {
      for (const p of list) {
        const a = 1 - p.age / p.life;
        ctx.save();
        ctx.globalAlpha = Math.max(0, a);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.kind === 'feather') {
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'dust') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * a, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        }
        ctx.restore();
      }
    },
    clear() {
      list.length = 0;
    },
  };
}
