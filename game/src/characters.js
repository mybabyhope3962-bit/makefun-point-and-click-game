// The cast, drawn as painted silhouettes: Wren the apprentice in her teal
// coat and red scarf, and Miso the cat, who reads by shape alone.

/**
 * Draw Wren standing with her feet at (x, y). `scale` grows toward the
 * viewer, `facing` is -1 or 1, `walkPhase` drives the leg swing and bob,
 * and `walking` switches between stride and idle breathing.
 */
export function drawWren(ctx, x, y, scale, facing, walkPhase, walking) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * facing, scale);
  const bob = walking ? Math.abs(Math.sin(walkPhase)) * 3 : Math.sin(walkPhase * 0.35) * 1.2;
  const swing = walking ? Math.sin(walkPhase) * 13 : 0;

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, -bob);
  // Legs and boots
  ctx.strokeStyle = '#2c3550';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -52);
  ctx.lineTo(-4 + swing, -6);
  ctx.moveTo(5, -52);
  ctx.lineTo(5 - swing, -6);
  ctx.stroke();
  ctx.fillStyle = '#1d1420';
  ctx.fillRect(-11 + swing, -9, 15, 7);
  ctx.fillRect(-2 - swing, -9, 15, 7);

  // Coat: a long teal silhouette with a shaded fold
  const coat = ctx.createLinearGradient(-20, -118, 22, -48);
  coat.addColorStop(0, '#2e7d86');
  coat.addColorStop(0.55, '#1f5c66');
  coat.addColorStop(1, '#143f49');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-15, -116);
  ctx.quadraticCurveTo(0, -124, 16, -116);
  ctx.lineTo(21, -50);
  ctx.quadraticCurveTo(0, -42, -20, -50);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,220,150,.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(15, -114);
  ctx.lineTo(20, -52);
  ctx.stroke();
  // Coat buttons and belt
  ctx.fillStyle = '#d9a83c';
  for (const by of [-98, -84, -70]) {
    ctx.beginPath();
    ctx.arc(2, by, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#5d3419';
  ctx.fillRect(-18, -66, 38, 6);
  // Arms: one swinging with the stride
  ctx.strokeStyle = '#1f5c66';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-13, -110);
  ctx.lineTo(-19 - swing * 0.5, -72);
  ctx.moveTo(14, -110);
  ctx.lineTo(19 + swing * 0.5, -72);
  ctx.stroke();
  ctx.fillStyle = '#e8b98d';
  ctx.beginPath();
  ctx.arc(-19 - swing * 0.5, -70, 4, 0, Math.PI * 2);
  ctx.arc(19 + swing * 0.5, -70, 4, 0, Math.PI * 2);
  ctx.fill();

  // Scarf, trailing with the walk
  const flutter = walking ? Math.sin(walkPhase * 1.4) * 3 : Math.sin(walkPhase * 0.5) * 1.5;
  ctx.fillStyle = '#c63b2e';
  ctx.beginPath();
  ctx.moveTo(-9, -120);
  ctx.quadraticCurveTo(0, -126, 10, -120);
  ctx.lineTo(8, -112);
  ctx.quadraticCurveTo(0, -116, -8, -112);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-8, -114);
  ctx.quadraticCurveTo(-20, -106 + flutter, -24, -92 + flutter);
  ctx.lineTo(-13, -90);
  ctx.quadraticCurveTo(-12, -102, -5, -110);
  ctx.closePath();
  ctx.fill();

  // Head: skin, bob haircut, a determined profile
  ctx.fillStyle = '#eec39b';
  ctx.beginPath();
  ctx.arc(1, -132, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a2c1a';
  ctx.beginPath();
  ctx.arc(-1, -136, 14, Math.PI * 0.75, Math.PI * 2.05);
  ctx.quadraticCurveTo(12, -124, 10, -118);
  ctx.quadraticCurveTo(2, -124, -6, -120);
  ctx.quadraticCurveTo(-13, -126, -13, -136);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#241a12';
  ctx.beginPath();
  ctx.arc(8, -132, 1.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a5a3a';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(9, -126, 3.4, Math.PI * 0.15, Math.PI * 0.7);
  ctx.stroke();
  ctx.restore();
}

/**
 * Draw Miso sitting with her base at (x, y). `sleeping` curls her up;
 * otherwise she sits upright, tail flicking with `time`.
 */
export function drawCat(ctx, x, y, scale, sleeping, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(0,0,0,.32)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 30, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  const fur = ctx.createLinearGradient(-24, -44, 24, 0);
  fur.addColorStop(0, '#5a4a63');
  fur.addColorStop(1, '#352b40');
  ctx.fillStyle = fur;
  if (sleeping) {
    // A curled comma of cat
    ctx.beginPath();
    ctx.ellipse(0, -10, 28, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(18, -14, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(11, -22);
    ctx.lineTo(13, -30);
    ctx.lineTo(18, -23);
    ctx.moveTo(22, -23);
    ctx.lineTo(26, -30);
    ctx.lineTo(28, -21);
    ctx.fill();
    ctx.strokeStyle = '#241c2e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(19, -13, 4, Math.PI * 0.1, Math.PI * 0.8);
    ctx.stroke();
    ctx.strokeStyle = '#4a3d57';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(-2, -8, 24, Math.PI * 0.15, Math.PI * 0.75);
    ctx.stroke();
    // A warm rim of lamplight so the curl reads against the pillow
    ctx.strokeStyle = 'rgba(255,214,150,.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, -10, 28, 13, 0, Math.PI * 1.05, Math.PI * 1.75);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(18, -14, 11, Math.PI * 1.1, Math.PI * 1.8);
    ctx.stroke();
  } else {
    // Upright, judging
    ctx.beginPath();
    ctx.ellipse(0, -16, 19, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(2, -38, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-8, -46);
    ctx.lineTo(-6, -58);
    ctx.lineTo(0, -48);
    ctx.moveTo(8, -48);
    ctx.lineTo(14, -58);
    ctx.lineTo(16, -45);
    ctx.fill();
    ctx.fillStyle = '#c98a9a';
    ctx.beginPath();
    ctx.moveTo(-6, -49);
    ctx.lineTo(-5, -54);
    ctx.lineTo(-2, -48);
    ctx.moveTo(10, -49);
    ctx.lineTo(13, -54);
    ctx.lineTo(14, -47);
    ctx.fill();
    // Tail, flicking
    const flick = Math.sin(time * 2.2) * 5;
    ctx.strokeStyle = '#453654';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-16, -8);
    ctx.quadraticCurveTo(-32, -10, -30 + flick, -26);
    ctx.stroke();
    // Eyes: amber, unimpressed
    ctx.fillStyle = '#f0b93c';
    ctx.beginPath();
    ctx.ellipse(-3, -39, 2.6, 3.4, 0, 0, Math.PI * 2);
    ctx.ellipse(8, -39, 2.6, 3.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#17101f';
    ctx.fillRect(-3.7, -42, 1.4, 6);
    ctx.fillRect(7.3, -42, 1.4, 6);
    // Chest blaze
    ctx.fillStyle = 'rgba(240,230,210,.75)';
    ctx.beginPath();
    ctx.ellipse(2, -22, 5, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
