// TURKEY RUN — every pixel the game shows, drawn with canvas paths.
// No images, no copied art: the turkey, the farmer, the oven and the farm
// are all shapes and gradients drawn here from the world state.
import {
  VIEW_W, VIEW_H, GROUND_Y, GOAL_M, PHASE,
} from './config.js';
import { distanceM, farmerX, TURKEY_X } from './world.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawSky(ctx, world) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, '#2e4a7a');
  g.addColorStop(0.45, '#e8863a');
  g.addColorStop(0.72, '#f7b267');
  g.addColorStop(1, '#f4845f');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Low autumn sun.
  const sg = ctx.createRadialGradient(1060, 130, 10, 1060, 130, 120);
  sg.addColorStop(0, 'rgba(255, 236, 170, 0.95)');
  sg.addColorStop(0.4, 'rgba(255, 200, 110, 0.55)');
  sg.addColorStop(1, 'rgba(255, 200, 110, 0)');
  ctx.fillStyle = sg;
  ctx.fillRect(920, 0, 360, 280);
  ctx.fillStyle = '#ffdf8a';
  ellipse(ctx, 1060, 130, 52, 52);
  // Drifting clouds.
  ctx.fillStyle = 'rgba(255, 235, 210, 0.75)';
  for (let i = 0; i < 4; i += 1) {
    const cx = ((i * 340 + world.time * 12) % (VIEW_W + 320)) - 160;
    const cy = 70 + i * 42;
    ellipse(ctx, cx, cy, 70, 18);
    ellipse(ctx, cx + 44, cy + 8, 52, 14);
    ellipse(ctx, cx - 48, cy + 9, 44, 12);
  }
}

function drawHills(ctx, world) {
  // Far hills.
  ctx.fillStyle = '#6d4a2f';
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y - 60);
  for (let x = 0; x <= VIEW_W; x += 80) {
    ctx.lineTo(x, GROUND_Y - 60 - Math.sin((x + world.distancePx * 0.15) * 0.004) * 34);
  }
  ctx.lineTo(VIEW_W, GROUND_Y);
  ctx.lineTo(0, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  // Near hill with the barn and trees.
  ctx.fillStyle = '#4a7c59';
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y - 10);
  for (let x = 0; x <= VIEW_W; x += 80) {
    ctx.lineTo(x, GROUND_Y - 26 - Math.sin((x + world.distancePx * 0.3) * 0.006) * 18);
  }
  ctx.lineTo(VIEW_W, GROUND_Y);
  ctx.lineTo(0, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  // The barn, sliding past slowly in the distance.
  const barnX = 980 - ((world.distancePx * 0.3) % 1600);
  ctx.fillStyle = '#8c2f26';
  ctx.fillRect(barnX, GROUND_Y - 118, 130, 92);
  ctx.fillStyle = '#6e231c';
  ctx.beginPath();
  ctx.moveTo(barnX - 10, GROUND_Y - 118);
  ctx.lineTo(barnX + 65, GROUND_Y - 158);
  ctx.lineTo(barnX + 140, GROUND_Y - 118);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f7ead2';
  ctx.fillRect(barnX + 48, GROUND_Y - 78, 34, 52);
  ctx.strokeStyle = '#f7ead2';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(barnX + 48, GROUND_Y - 78);
  ctx.lineTo(barnX + 82, GROUND_Y - 26);
  ctx.moveTo(barnX + 82, GROUND_Y - 78);
  ctx.lineTo(barnX + 48, GROUND_Y - 26);
  ctx.stroke();
  // Bare autumn trees.
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 5;
  for (let i = 0; i < 3; i += 1) {
    const tx = 180 + i * 480 - ((world.distancePx * 0.45) % 1440);
    if (tx < -60 || tx > VIEW_W + 60) continue;
    ctx.beginPath();
    ctx.moveTo(tx, GROUND_Y - 20);
    ctx.lineTo(tx, GROUND_Y - 110);
    ctx.moveTo(tx, GROUND_Y - 80);
    ctx.lineTo(tx - 26, GROUND_Y - 118);
    ctx.moveTo(tx, GROUND_Y - 88);
    ctx.lineTo(tx + 28, GROUND_Y - 122);
    ctx.stroke();
  }
}

function drawGround(ctx, world) {
  const g = ctx.createLinearGradient(0, GROUND_Y, 0, VIEW_H);
  g.addColorStop(0, '#8a6b3f');
  g.addColorStop(0.25, '#6f5630');
  g.addColorStop(1, '#4e3a20');
  ctx.fillStyle = g;
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = '#7fb069';
  ctx.fillRect(0, GROUND_Y, VIEW_W, 10);
  // Grass tufts and dirt, scrolling with the world.
  ctx.strokeStyle = '#5d7a45';
  ctx.lineWidth = 2;
  for (let i = 0; i < 40; i += 1) {
    const x = ((i * 173 - world.distancePx) % (VIEW_W + 80) + VIEW_W + 80) % (VIEW_W + 80) - 40;
    const y = GROUND_Y + 16 + ((i * 37) % 84);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 3, y - 8);
    ctx.moveTo(x + 3, y);
    ctx.lineTo(x + 6, y - 7);
    ctx.stroke();
  }
  // The forest edge ahead: a dark green wall that grows as you near 1500 m.
  const prog = Math.min(1, distanceM(world) / GOAL_M);
  if (prog > 0.82) {
    const a = (prog - 0.82) / 0.18;
    ctx.fillStyle = `rgba(18, 58, 32, ${0.55 * a})`;
    ctx.fillRect(VIEW_W - 260 * a, GROUND_Y - 190, 260 * a, 190);
    ctx.fillStyle = `rgba(31, 92, 50, ${0.8 * a})`;
    for (let i = 0; i < 5; i += 1) {
      const tx = VIEW_W - 220 * a + i * 52 * a;
      ctx.beginPath();
      ctx.moveTo(tx, GROUND_Y - 190);
      ctx.lineTo(tx + 22, GROUND_Y - 260);
      ctx.lineTo(tx + 44, GROUND_Y - 190);
      ctx.closePath();
      ctx.fill();
    }
  }
}

function drawTurkey(ctx, world) {
  const t = world.turkey;
  const x = TURKEY_X;
  const groundY = GROUND_Y - t.y;
  const blink = (world.time % 3.7) < 0.12;
  const legSwing = Math.sin(t.runCycle) * (t.grounded ? 14 : 4);
  const bob = t.grounded ? Math.abs(Math.sin(t.runCycle)) * 3 : 0;
  const bodyY = groundY - 42 - bob;
  const sliding = t.sliding;
  const flicker = t.invuln > 0 && Math.floor(world.time * 14) % 2 === 0;
  ctx.save();
  if (flicker) ctx.globalAlpha = 0.35;
  ctx.translate(x, bodyY);
  if (sliding) ctx.scale(1.25, 0.62);
  // Tail feathers.
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.rotate(i * 0.32 - 0.5);
    ctx.fillStyle = i % 2 === 0 ? '#8d5a2b' : '#6b4423';
    ctx.beginPath();
    ctx.ellipse(-34, -6, 26, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8dcc8';
    ctx.beginPath();
    ctx.ellipse(-52, -6, 7, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Legs.
  ctx.strokeStyle = '#e25822';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  const hipY = 26;
  ctx.beginPath();
  ctx.moveTo(-8, hipY);
  ctx.lineTo(-8 + legSwing, 40);
  ctx.moveTo(8, hipY);
  ctx.lineTo(8 - legSwing, 40);
  ctx.stroke();
  // Body.
  const bodyGrad = ctx.createRadialGradient(-6, -12, 6, 0, 0, 44);
  bodyGrad.addColorStop(0, '#a9713d');
  bodyGrad.addColorStop(1, '#7a4a22');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, 36, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing.
  ctx.fillStyle = '#6b4423';
  ctx.beginPath();
  ctx.ellipse(-4, -2, 20, 13, -0.4 + Math.sin(t.runCycle * 0.5) * 0.15, 0, Math.PI * 2);
  ctx.fill();
  // Neck and head.
  ctx.strokeStyle = '#a9713d';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(24, -18);
  ctx.quadraticCurveTo(34, -38, 30, -48);
  ctx.stroke();
  ctx.fillStyle = '#c98d4b';
  ellipse(ctx, 30, -52, 13, 12);
  // Beak.
  ctx.fillStyle = '#f2a007';
  ctx.beginPath();
  ctx.moveTo(40, -54);
  ctx.lineTo(56, -49);
  ctx.lineTo(40, -45);
  ctx.closePath();
  ctx.fill();
  // Wattle.
  ctx.fillStyle = '#d23c2e';
  ctx.beginPath();
  ctx.ellipse(44, -42, 4, 7, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // Eye.
  if (!blink) {
    ctx.fillStyle = '#1c1410';
    ellipse(ctx, 33, -55, 3.2, 3.2);
    ctx.fillStyle = '#fff';
    ellipse(ctx, 34, -56, 1.2, 1.2);
  } else {
    ctx.strokeStyle = '#1c1410';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(29, -55);
    ctx.lineTo(37, -55);
    ctx.stroke();
  }
  ctx.restore();
}

function drawFarmer(ctx, world) {
  const fx = farmerX(world);
  if (fx < -140) return; // too far back to see
  const runCycle = world.turkey.runCycle * 1.15;
  const legSwing = Math.sin(runCycle) * 16;
  const bob = Math.abs(Math.sin(runCycle)) * 3;
  const groundY = GROUND_Y;
  ctx.save();
  ctx.translate(fx, groundY - 44 - bob);
  // Legs (overalls).
  ctx.strokeStyle = '#2f4d7a';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, 20);
  ctx.lineTo(-6 + legSwing, 42);
  ctx.moveTo(6, 20);
  ctx.lineTo(6 - legSwing, 42);
  ctx.stroke();
  // Body: red shirt + blue overalls.
  ctx.fillStyle = '#b3372a';
  rr(ctx, -20, -18, 40, 40, 8);
  ctx.fill();
  ctx.fillStyle = '#2f4d7a';
  rr(ctx, -16, 2, 32, 22, 6);
  ctx.fill();
  // Arm reaching forward, pitchfork in hand.
  ctx.strokeStyle = '#b3372a';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(14, -10);
  ctx.lineTo(34, -2 + Math.sin(runCycle) * 3);
  ctx.stroke();
  ctx.strokeStyle = '#8a6b3f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(30, -26);
  ctx.lineTo(44, 22);
  ctx.stroke();
  ctx.strokeStyle = '#c9c9c9';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(44, 22);
  ctx.lineTo(38, 6);
  ctx.moveTo(44, 22);
  ctx.lineTo(44, 4);
  ctx.moveTo(44, 22);
  ctx.lineTo(50, 6);
  ctx.stroke();
  // Head + straw hat.
  ctx.fillStyle = '#e8b98a';
  ellipse(ctx, 0, -30, 13, 13);
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.ellipse(0, -38, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, -42, 12, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Angry eyes + moustache.
  ctx.strokeStyle = '#1c1410';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-8, -34);
  ctx.lineTo(-2, -32);
  ctx.moveTo(8, -34);
  ctx.lineTo(2, -32);
  ctx.stroke();
  ctx.strokeStyle = '#5a3a1a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-6, -24);
  ctx.quadraticCurveTo(0, -21, 6, -24);
  ctx.stroke();
  ctx.restore();
  // Gap warning when he is close.
  if (world.gap < 30 && world.phase === PHASE.playing) {
    ctx.save();
    ctx.fillStyle = '#ff5a3c';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText("HE'S RIGHT BEHIND YOU!", VIEW_W / 2, 108 + Math.sin(world.time * 6) * 4);
    ctx.restore();
  }
}

function drawObstacle(ctx, ob, world) {
  const gy = GROUND_Y;
  if (ob.kind === 'haybale') {
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.arc(ob.x + ob.w / 2, gy - ob.h / 2, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#a97b28';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(ob.x + ob.w / 2, gy - ob.h / 2, 24, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(ob.x + ob.w / 2, gy - ob.h / 2, 12, 0, Math.PI * 2);
    ctx.stroke();
  } else if (ob.kind === 'fence') {
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(ob.x + 4, gy - ob.h, 10, ob.h);
    ctx.fillRect(ob.x + ob.w - 14, gy - ob.h, 10, ob.h);
    ctx.fillStyle = '#8d6238';
    ctx.fillRect(ob.x, gy - ob.h + 8, ob.w, 9);
    ctx.fillRect(ob.x, gy - ob.h + 38, ob.w, 9);
  } else if (ob.kind === 'oven') {
    const flick = 0.7 + Math.sin(world.time * 9 + ob.x) * 0.3;
    const glow = ctx.createRadialGradient(
      ob.x + ob.w / 2, gy - 40, 6, ob.x + ob.w / 2, gy - 40, 90,
    );
    glow.addColorStop(0, `rgba(255, 120, 30, ${0.5 * flick})`);
    glow.addColorStop(1, 'rgba(255, 120, 30, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(ob.x - 60, gy - 140, ob.w + 120, 160);
    ctx.fillStyle = '#232323';
    rr(ctx, ob.x, gy - ob.h, ob.w, ob.h, 8);
    ctx.fill();
    ctx.fillStyle = '#3a3a3a';
    ctx.fillRect(ob.x + ob.w / 2 - 8, gy - ob.h - 26, 16, 26);
    // Fire in the door window.
    ctx.fillStyle = '#1a1a1a';
    rr(ctx, ob.x + 16, gy - 62, ob.w - 32, 44, 6);
    ctx.fill();
    const fire = ctx.createLinearGradient(0, gy - 62, 0, gy - 18);
    fire.addColorStop(0, '#ffd23c');
    fire.addColorStop(0.5, '#ff7a1a');
    fire.addColorStop(1, '#d23c2e');
    ctx.fillStyle = fire;
    ctx.beginPath();
    const fw = (ob.w - 40) / 2;
    ctx.moveTo(ob.x + 20, gy - 20);
    for (let i = 0; i <= 4; i += 1) {
      const fx = ob.x + 20 + (i * (ob.w - 40)) / 4;
      const fh = 14 + Math.sin(world.time * 11 + i * 2.1 + ob.x) * 7 * flick;
      ctx.lineTo(fx, gy - 20 - fh);
    }
    ctx.lineTo(ob.x + ob.w - 20, gy - 20);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c9c9c9';
    ctx.fillRect(ob.x + 12, gy - ob.h + 10, ob.w - 24, 6);
  } else if (ob.kind === 'knife') {
    // Shadow telegraphs the landing spot while it hangs.
    if (ob.state === 'warn') {
      const pulse = 0.35 + Math.sin(world.time * 10) * 0.15;
      ctx.fillStyle = `rgba(210, 60, 46, ${pulse})`;
      ctx.beginPath();
      ctx.ellipse(ob.x + ob.w / 2, gy - 4, 34, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(210, 60, 46, ${0.85 * pulse})`;
      ctx.font = 'bold 15px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', ob.x + ob.w / 2, gy - 16);
      // The blade, still up in the sky.
      drawBlade(ctx, ob.x + ob.w / 2, -60);
    } else {
      drawBlade(ctx, ob.x + ob.w / 2, ob.bladeY + 55);
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.beginPath();
      ctx.ellipse(ob.x + ob.w / 2, gy - 4, 26, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (ob.kind === 'branch') {
    // A low limb at head height: slide under it.
    ctx.fillStyle = '#5a3a1a';
    ctx.fillRect(ob.x + ob.w - 8, GROUND_Y - 84, 8, 84);
    ctx.strokeStyle = '#4a2c14';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ob.x - 6, GROUND_Y - 64);
    ctx.lineTo(ob.x + ob.w + 6, GROUND_Y - 64);
    ctx.stroke();
    ctx.fillStyle = '#7fb069';
    for (let i = 0; i < 4; i += 1) {
      const lx = ob.x + 8 + i * 16;
      ellipse(ctx, lx, GROUND_Y - 74, 10, 6);
    }
    ctx.fillStyle = '#e25822';
    ellipse(ctx, ob.x + 20, GROUND_Y - 70, 4, 4);
    ellipse(ctx, ob.x + 48, GROUND_Y - 72, 4, 4);
  } else if (ob.kind === 'puddle') {
    ctx.fillStyle = '#5a4026';
    ctx.beginPath();
    ctx.ellipse(ob.x + ob.w / 2, gy - 6, ob.w / 2, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.beginPath();
    ctx.ellipse(ob.x + ob.w / 2 - 18, gy - 8, 30, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBlade(ctx, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  // Handle.
  ctx.fillStyle = '#4a2c14';
  rr(ctx, -6, -58, 12, 30, 4);
  ctx.fill();
  // Steel blade with a glint.
  const steel = ctx.createLinearGradient(-10, 0, 10, 0);
  steel.addColorStop(0, '#9aa3ad');
  steel.addColorStop(0.5, '#e8edf2');
  steel.addColorStop(1, '#7d868f');
  ctx.fillStyle = steel;
  ctx.beginPath();
  ctx.moveTo(-11, -28);
  ctx.lineTo(11, -28);
  ctx.lineTo(11, 34);
  ctx.lineTo(0, 56);
  ctx.lineTo(-11, 34);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawPickup(ctx, p, world) {
  const bobY = Math.sin(world.time * 4 + p.x * 0.05) * 4;
  if (p.kind === 'corn') {
    ctx.save();
    ctx.translate(p.x, p.y + bobY);
    ctx.rotate(-0.25);
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath();
    ctx.ellipse(0, 0, 12, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 1.5;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(i * 6, -14);
      ctx.lineTo(i * 6, 14);
      ctx.stroke();
    }
    ctx.fillStyle = '#7fb069';
    ctx.beginPath();
    ctx.moveTo(-12, 6);
    ctx.lineTo(-20, 22);
    ctx.lineTo(-4, 14);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(12, 6);
    ctx.lineTo(20, 22);
    ctx.lineTo(4, 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else {
    // Golden feather.
    ctx.save();
    ctx.translate(p.x, p.y + bobY);
    ctx.rotate(Math.sin(world.time * 3 + p.x) * 0.2);
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 30);
    glow.addColorStop(0, 'rgba(255, 210, 60, 0.7)');
    glow.addColorStop(1, 'rgba(255, 210, 60, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(-30, -30, 60, 60);
    ctx.fillStyle = '#ffd23c';
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 20, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.lineTo(-4, 22);
    ctx.stroke();
    ctx.restore();
  }
}

function drawHud(ctx, world) {
  const dist = distanceM(world);
  const prog = Math.min(1, dist / GOAL_M);
  ctx.save();
  // Top bar.
  ctx.fillStyle = 'rgba(20, 14, 8, 0.55)';
  rr(ctx, 16, 14, 560, 86, 12);
  ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE ${Math.floor(world.score)}`, 32, 48);
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = '#ffd23c';
  ctx.fillText(`DISTANCE ${dist} m / ${GOAL_M} m — the forest is ${GOAL_M - dist} m away`, 32, 74);
  // Progress bar to the forest.
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  rr(ctx, 32, 82, 300, 8, 4);
  ctx.fill();
  ctx.fillStyle = '#7fb069';
  rr(ctx, 32, 82, 300 * prog, 8, 4);
  ctx.fill();
  // Little pine at the end of the progress bar: the forest you are running to.
  const px = 32 + 300 * prog;
  ctx.fillStyle = '#2f6b3a';
  ctx.beginPath();
  ctx.moveTo(px - 7, 82);
  ctx.lineTo(px, 68);
  ctx.lineTo(px + 7, 82);
  ctx.closePath();
  ctx.fill();
  // Hearts, top right.
  for (let i = 0; i < 3; i += 1) {
    const hx = VIEW_W - 56 - i * 52;
    const hy = 44;
    ctx.save();
    ctx.translate(hx, hy);
    ctx.fillStyle = i < world.lives ? '#e23c3c' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(0, 10);
    ctx.bezierCurveTo(-16, -4, -8, -16, 0, -6);
    ctx.bezierCurveTo(8, -16, 16, -4, 0, 10);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`BEST ${world.best}`, VIEW_W - 32, 82);
  // Farmer gap bar, bottom left.
  ctx.fillStyle = 'rgba(20, 14, 8, 0.55)';
  rr(ctx, 16, VIEW_H - 58, 300, 42, 10);
  ctx.fill();
  ctx.fillStyle = '#ffb3a0';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('FARMER', 28, VIEW_H - 32);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  rr(ctx, 96, VIEW_H - 44, 200, 12, 6);
  ctx.fill();
  const gapColor = world.gap > 50 ? '#7fb069' : world.gap > 25 ? '#f2a007' : '#e23c3c';
  ctx.fillStyle = gapColor;
  rr(ctx, 96, VIEW_H - 44, 200 * (world.gap / 100), 12, 6);
  ctx.fill();
  // Controls hint, bottom right.
  ctx.fillStyle = 'rgba(255,243,214,0.85)';
  ctx.font = '13px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('SPACE jump · ↓ slide · → sprint · P pause · M mute', VIEW_W - 20, VIEW_H - 24);
  // Floating message.
  if (world.messageTimer > 0) {
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(world.message, VIEW_W / 2, 140);
  }
  ctx.restore();
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(24, 16, 8, 0.82)';
  rr(ctx, x, y, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = '#f2a007';
  ctx.lineWidth = 3;
  rr(ctx, x, y, w, h, 18);
  ctx.stroke();
}

export function drawButton(ctx, b, hover) {
  ctx.save();
  ctx.fillStyle = hover ? '#ff8c42' : '#e25822';
  rr(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#fff3d6';
  ctx.lineWidth = 2;
  rr(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 1);
  ctx.restore();
}

export function buttonsFor(world) {
  const cx = VIEW_W / 2;
  if (world.phase === PHASE.title) {
    return [{ id: 'start', label: '▶  START THE RUN', x: cx - 160, y: 520, w: 320, h: 60 }];
  }
  if (world.phase === PHASE.paused) {
    return [
      { id: 'resume', label: 'RESUME', x: cx - 160, y: 350, w: 320, h: 56 },
      { id: 'restart', label: 'RESTART RUN', x: cx - 160, y: 420, w: 320, h: 56 },
      { id: 'title', label: 'BACK TO TITLE', x: cx - 160, y: 490, w: 320, h: 56 },
    ];
  }
  if (world.phase === PHASE.caught || world.phase === PHASE.escaped) {
    return [
      { id: 'restart', label: '↻  RUN AGAIN', x: cx - 160, y: 500, w: 320, h: 60 },
      { id: 'title', label: 'BACK TO TITLE', x: cx - 160, y: 574, w: 320, h: 48 },
    ];
  }
  return [];
}

function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(20, 10, 4, 0.45)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23c';
  ctx.font = 'bold 84px system-ui, sans-serif';
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 18;
  ctx.fillText('TURKEY RUN', VIEW_W / 2, 150);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText('Gobble or Get Gobbled', VIEW_W / 2, 196);
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillStyle = '#ffe9c4';
  ctx.fillText('Thanksgiving is coming. The farmer is behind you, the oven is ahead of you,', VIEW_W / 2, 250);
  ctx.fillText('and the forest — 1,500 metres away — is the only safe place left.', VIEW_W / 2, 280);
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.fillStyle = '#ffd23c';
  ctx.fillText('SPACE / CLICK — jump      ↓ — slide      → — sprint      P — pause', VIEW_W / 2, 340);
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillStyle = '#fff3d6';
  ctx.fillText('Jump hay bales, fences and ovens. Dodge the falling carving knives.', VIEW_W / 2, 378);
  ctx.fillText('Slide under low branches. Grab corn to stay ahead of the farmer. Golden feathers mend a heart.', VIEW_W / 2, 406);
  if (world.best > 0) {
    ctx.fillStyle = '#ffd23c';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText(`BEST SCORE: ${world.best}`, VIEW_W / 2, 452);
  }
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,243,214,0.75)';
  ctx.fillText('An original game — every bird, farmer and oven drawn with code. No turkeys were harmed.', VIEW_W / 2, 660);
  ctx.restore();
}

function drawPaused(ctx, world) {
  ctx.fillStyle = 'rgba(20, 10, 4, 0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, VIEW_W / 2 - 260, 220, 520, 380);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 44px system-ui, sans-serif';
  ctx.fillText('PAUSED', VIEW_W / 2, 290);
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText(`Score ${Math.floor(world.score)} · ${distanceM(world)} m · ${world.lives} hearts`, VIEW_W / 2, 326);
  ctx.restore();
}

function drawEnd(ctx, world) {
  const escaped = world.phase === PHASE.escaped;
  ctx.fillStyle = escaped ? 'rgba(10, 40, 16, 0.55)' : 'rgba(40, 8, 4, 0.6)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, VIEW_W / 2 - 300, 130, 600, 330);
  ctx.save();
  ctx.textAlign = 'center';
  if (escaped) {
    ctx.fillStyle = '#7fb069';
    ctx.font = 'bold 64px system-ui, sans-serif';
    ctx.fillText('ESCAPED!', VIEW_W / 2, 210);
    ctx.fillStyle = '#fff3d6';
    ctx.font = '22px system-ui, sans-serif';
    ctx.fillText('You made it to the forest. No Thanksgiving dinner for you —', VIEW_W / 2, 260);
    ctx.fillText('just pine cones, freedom, and all the corn you can eat.', VIEW_W / 2, 292);
  } else {
    ctx.fillStyle = '#ff6a4d';
    ctx.font = 'bold 64px system-ui, sans-serif';
    ctx.fillText('CAUGHT!', VIEW_W / 2, 210);
    ctx.fillStyle = '#fff3d6';
    ctx.font = '22px system-ui, sans-serif';
    ctx.fillText('The farmer got you. Thanksgiving dinner is served…', VIEW_W / 2, 260);
    ctx.fillText('but a turkey that got this far deserves another run.', VIEW_W / 2, 292);
  }
  ctx.fillStyle = '#ffd23c';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText(`SCORE ${Math.floor(world.score)}  ·  DISTANCE ${distanceM(world)} m`, VIEW_W / 2, 348);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText(`Best score: ${world.best}`, VIEW_W / 2, 384);
  ctx.font = '17px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,243,214,0.8)';
  ctx.fillText('Press R or click RUN AGAIN to try once more.', VIEW_W / 2, 424);
  ctx.restore();
}

export function drawWorld(ctx, world, particles) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  drawSky(ctx, world);
  drawHills(ctx, world);
  drawGround(ctx, world);
  for (const p of world.pickups) drawPickup(ctx, p, world);
  for (const ob of world.obstacles) drawObstacle(ctx, ob, world);
  drawFarmer(ctx, world);
  drawTurkey(ctx, world);
  particles.draw(ctx);
  if (world.phase === PHASE.playing || world.phase === PHASE.paused) drawHud(ctx, world);
  // Hit flash.
  if (world.flash > 0) {
    ctx.fillStyle = `rgba(210, 40, 30, ${world.flash * 0.9})`;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
  if (world.phase === PHASE.title) drawTitle(ctx, world);
  else if (world.phase === PHASE.paused) drawPaused(ctx, world);
  else if (world.phase === PHASE.caught || world.phase === PHASE.escaped) drawEnd(ctx, world);
}
