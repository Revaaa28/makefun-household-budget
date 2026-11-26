// Charts drawn by hand on canvas — no library, no network.
// Donut: share of spending by category. Bars: grouped income vs spending
// across the last six months. Both scale to the canvas size and stay crisp
// on high-density phone screens.
function fitCanvas(canvas) {
  const ratio = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const width = Math.max(200, Math.round(rect.width));
  const height = Math.round(width * 0.62);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  return { ctx, width, height };
}

export function drawDonut(canvas, slices) {
  const { ctx, width, height } = fitCanvas(canvas);
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  const cx = width * 0.32;
  const cy = height / 2;
  const outer = Math.min(width * 0.30, height * 0.46);
  const inner = outer * 0.58;
  let angle = -Math.PI / 2;
  for (const slice of slices) {
    const sweep = total ? (slice.value / total) * Math.PI * 2 : 0;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, outer, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = slice.color;
    ctx.fill();
    angle += sweep;
  }
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fillStyle = "#fffdf8";
  ctx.fill();
  ctx.fillStyle = "#22302f";
  ctx.font = "800 22px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("$" + Math.round(total).toLocaleString("en-US"), cx, cy - 2);
  ctx.fillStyle = "#6b7a78";
  ctx.font = "13px system-ui, sans-serif";
  ctx.fillText("spent in Nov", cx, cy + 18);
  // Labels on the right, with each slice's share.
  ctx.textAlign = "left";
  let y = 18;
  const top = slices.slice(0, 6);
  for (const slice of top) {
    ctx.fillStyle = slice.color;
    ctx.fillRect(width * 0.60, y, 12, 12);
    ctx.fillStyle = "#22302f";
    ctx.font = "600 13px system-ui, sans-serif";
    const share = total ? Math.round((slice.value / total) * 100) : 0;
    ctx.fillText(slice.label + "  " + share + "%", width * 0.60 + 18, y + 11);
    y += 24;
  }
}

export function drawTrendBars(canvas, rows) {
  const { ctx, width, height } = fitCanvas(canvas);
  const padLeft = 46;
  const padBottom = 26;
  const padTop = 12;
  const plotW = width - padLeft - 8;
  const plotH = height - padTop - padBottom;
  const max = Math.max(...rows.map((r) => Math.max(r.income, r.spent)), 1);
  const niceMax = Math.ceil(max / 1000) * 1000;
  ctx.strokeStyle = "#e4dccb";
  ctx.lineWidth = 1;
  ctx.fillStyle = "#6b7a78";
  ctx.font = "12px system-ui, sans-serif";
  ctx.textAlign = "right";
  for (let step = 0; step <= 4; step += 1) {
    const value = (niceMax / 4) * step;
    const y = padTop + plotH - (value / niceMax) * plotH;
    ctx.beginPath();
    ctx.moveTo(padLeft, y);
    ctx.lineTo(width - 8, y);
    ctx.stroke();
    ctx.fillText("$" + (value / 1000) + "k", padLeft - 6, y + 4);
  }
  const groupW = plotW / rows.length;
  const barW = Math.min(22, (groupW - 14) / 2);
  rows.forEach((row, i) => {
    const gx = padLeft + i * groupW + (groupW - barW * 2 - 4) / 2;
    const incomeH = (row.income / niceMax) * plotH;
    const spentH = (row.spent / niceMax) * plotH;
    ctx.fillStyle = "#0e7c6b";
    ctx.fillRect(gx, padTop + plotH - incomeH, barW, incomeH);
    ctx.fillStyle = "#e8a13a";
    ctx.fillRect(gx + barW + 4, padTop + plotH - spentH, barW, spentH);
    ctx.fillStyle = "#22302f";
    ctx.font = "600 12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(row.month, padLeft + i * groupW + groupW / 2, height - 8);
  });
  ctx.textAlign = "left";
  ctx.fillStyle = "#0e7c6b";
  ctx.fillRect(padLeft, 2, 10, 10);
  ctx.fillStyle = "#22302f";
  ctx.fillText("Income", padLeft + 14, 11);
  ctx.fillStyle = "#e8a13a";
  ctx.fillRect(padLeft + 74, 2, 10, 10);
  ctx.fillStyle = "#22302f";
  ctx.fillText("Spent", padLeft + 88, 11);
}
