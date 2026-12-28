const $ = (id) => document.getElementById(id);
function ocean() {
  const bg = $('sky'),
    g = bg.getContext('2d'),
    w = innerWidth,
    h = innerHeight,
    d = Math.min(2, devicePixelRatio || 1);
  bg.width = w * d;
  bg.height = h * d;
  g.scale(d, d);
  let seed = 1234;
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function gradient(y, end, colors) {
    const grad = g.createLinearGradient(0, y, 0, end);
    colors.forEach((c, i) => grad.addColorStop(i / (colors.length - 1), c));
    return grad;
  }
  function shape(points, color) {
    g.fillStyle = color;
    g.beginPath();
    for (const [a, b] of points) g.lineTo(a, b);
    g.closePath();
    g.fill();
  }
  function circle(x, y, r, color) {
    g.fillStyle = color;
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fill();
  }
  function glow(x, y, r, color) {
    const t = g.createRadialGradient(x, y, 0, x, y, r);
    t.addColorStop(0, color);
    t.addColorStop(1, 'transparent');
    circle(x, y, r, t);
  }
  const sea = h * 0.607,
    x = w * 0.307,
    y = h * 0.438,
    r = Math.min(55, w * 0.035);
  g.fillStyle = gradient(0, sea, ['#041126', '#0c2542', '#20506a', '#648c9d']);
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 420; i++)
    circle(
      random() * w,
      random() * sea,
      random() * 1.1 + 0.2,
      'rgba(208,244,255,' + random() * 0.72 + ')',
    );
  glow(x, y, 5 * r, '#ffe9bc5c');
  circle(x, y, r, '#ffefca');
  g.save();
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.clip();
  for (let i = 0; i < 2000; i++)
    circle(x + (random() - 0.5) * 2 * r, y + (random() - 0.5) * 2 * r, random() * 1.7, '#daa26922');
  g.restore();
  for (let i = 0; i < 44; i++) {
    const yy = sea - random() * h * 0.16;
    g.fillStyle = '#d8ecf112';
    g.fillRect(random() * w, yy, random() * w * 0.21, random() * 3);
  }
  // Low clouds and the distant shore sit behind the lighthouse.
  for (let j = 0; j < 3; j++) {
    let pts = [[0, sea + 3]];
    for (let i = 0; i <= 120; i++) {
      const u = i / 120;
      pts.push([
        u * w,
        sea -
          (0.17 - 0.048 * j) *
            h *
            Math.abs(Math.sin(8.6 * u + 0.49 * j + 0.58)) *
            Math.abs(Math.sin(4 * u + 1.93 + 0.12 * j)) -
          (random() - 0.5) * h * 0.017,
      ]);
    }
    pts.push([w, sea + 3]);
    shape(pts, ['#386179', '#264760', '#143449'][j]);
  }
  g.fillStyle = gradient(sea, h, ['#24536a', '#0c314a', '#041426']);
  g.fillRect(0, sea, w, h - sea);
  for (let i = 0; i < 2900; i++) {
    const t = random(),
      y0 = sea + t * t * (h - sea),
      x0 = random() * w,
      a = 1 - Math.min(1, Math.abs(x0 - x) / (r * (1 + 2 * t)));
    g.fillStyle =
      a > random()
        ? 'rgba(255,217,163,' + 0.6 * a * (1 - t) + ')'
        : 'rgba(175,234,232,' + 0.23 * random() * (1 - t) + ')';
    g.fillRect(x0, y0, 2 + random() * w * 0.027, random() * 1.7 + 0.25);
  }
  const bx = w * 0.09,
    by = sea - 0.07 * h,
    k = Math.min(w / 1150, h / 860);
  shape(
    [
      [0, by - 10],
      [bx * 0.6, by + 6],
      [bx, by - 11],
      [bx + 23, by - 6],
      [bx + 50, sea - 15],
      [bx + 63, sea - 13],
      [bx + 83, sea + 8],
      [bx + 21, sea + 12],
      [0, sea + 26],
    ],
    '#092336',
  );
  g.save();
  g.translate(bx, by);
  g.scale(k, k);
  const lamp = g.createLinearGradient(0, 0, 290, 0);
  lamp.addColorStop(0, '#ffe5a7ae');
  lamp.addColorStop(1, '#fff1bd00');
  shape(
    [
      [0, -79],
      [310, -131],
      [310, -48],
      [0, -70],
    ],
    lamp,
  );
  shape(
    [
      [-14, 0],
      [-8, -66],
      [8, -66],
      [14, 0],
    ],
    '#10283c',
  );
  shape(
    [
      [4, 0],
      [3, -66],
      [8, -66],
      [14, 0],
    ],
    '#88969a',
  );
  g.fillStyle = '#10253c';
  g.fillRect(-13, -68, 26, 5);
  g.fillRect(-9, -82, 18, 14);
  g.fillRect(-1, -98, 2, 15);
  shape(
    [
      [-13, -81],
      [0, -91],
      [13, -81],
    ],
    '#0b2137',
  );
  g.fillStyle = '#ffe6a4';
  g.fillRect(-6, -79, 13, 10);
  for (let i = 0; i < 3; i++) g.fillRect(-2, -55 + i * 18, 3, 6);
  glow(0, -74, 38, '#ffc678bb');
  g.restore();
}
window.addEventListener('resize', ocean);
ocean();
const cv = $('plate'),
  g = cv.getContext('2d');
g.scale(1.5, 1.5);
const { levels, trace, solve, group, slash, turn, fresh } = Reef;
let current = 0,
  l,
  s,
  light,
  focus = -1,
  hover = -1,
  clue = -1,
  night = false;
const wins = [new Set(), new Set()];
function line(x, y, a, b, color, w = 1) {
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(a, b);
  g.lineCap = 'round';
  g.lineWidth = w;
  g.strokeStyle = color;
  g.stroke();
}
function dot(x, y, r, fill, stroke, w = 1) {
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  paint(fill, stroke, w);
}
function round(x, y, w, h, r, fill, stroke, b = 1) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  paint(fill, stroke, b);
}
function paint(fill, stroke, w) {
  if (fill) {
    g.fillStyle = fill;
    g.fill();
  }
  if (stroke) {
    g.lineWidth = w;
    g.strokeStyle = stroke;
    g.stroke();
  }
}
function halo(c, r) {
  g.shadowColor = c;
  g.shadowBlur = r;
}
// The logical surface is 700 square units. Pixel density never enters the rules.
function draw() {
  g.fillStyle = '#081b2b';
  g.fillRect(0, 0, 700, 700);
  for (let i = 0; i < 49; i++) {
    const x = (i % 7) * 100,
      y = Math.floor(i / 7) * 100,
      t = l.cells[i],
      mirror = '12'.includes(t);
    round(
      x + 3,
      y + 3,
      94,
      94,
      10,
      mirror
        ? i === hover
          ? '#316076'
          : '#20465e'
        : (i + Math.floor(i / 7)) % 3
          ? '#113046'
          : '#133348',
      mirror ? '#41718a' : '#1b3a51',
      1.3,
    );
    if (t === '.') dot(x + 50, y + 50, 2.6, '#315268');
    if (i === focus || i === clue)
      round(x + 5, y + 5, 90, 90, 10, null, i === clue ? '#ffdc80' : '#b6e6fa', 4);
  }
  g.save();
  for (const [x, y, a, b] of light.segments) {
    halo('#09efdd', 23);
    line(x * 100 + 50, y * 100 + 50, a * 100 + 50, b * 100 + 50, '#3ef5df', 7);
    halo('#8efff9', 8);
    line(x * 100 + 50, y * 100 + 50, a * 100 + 50, b * 100 + 50, '#dbfffa', 2.5);
  }
  g.restore();
  for (let i = 0; i < 49; i++) {
    const t = l.cells[i];
    if (t === '.') continue;
    g.save();
    g.translate((i % 7) * 100 + 50, Math.floor(i / 7) * 100 + 50);
    if (t === 'S') {
      dot(0, 0, 32, '#0c2531', '#47748a', 2);
      dot(0, 0, 26, '#124355', '#80f6e4', 3);
      halo('#52ecd9', 18);
      g.beginPath();
      g.moveTo(-6, -13);
      g.lineTo(14, 0);
      g.lineTo(-6, 13);
      g.closePath();
      paint('#9ffff1');
    } else if (t === 'O') {
      const lit = light.lit.has(i);
      if (lit) {
        dot(0, 0, 39, null, '#ffe69e', 1.5);
        for (let s = -1; s <= 1; s += 2) {
          line(0, s * 37, 0, s * 44, '#ffdf91', 3);
          line(s * 37, 0, s * 44, 0, '#ffdf91', 3);
        }
      }
      if (lit) halo('#ffb354', 32);
      dot(0, 0, 30, lit ? '#b97b36' : '#233747', '#ffcd7d', 3);
      dot(0, 0, 22, lit ? '#ffde8b' : '#453e3b', '#e9ac65', 2);
      g.beginPath();
      for (let j = 0; j < 8; j++) {
        let r = j % 2 ? 5 : 16;
        g.lineTo(Math.cos((j * Math.PI) / 4) * r, Math.sin((j * Math.PI) / 4) * r);
      }
      g.closePath();
      paint(lit ? '#fff9e5' : '#ffce84');
    } else if (t === '#') {
      round(-30, -30, 60, 60, 13, '#091e30', '#294256', 3);
      for (let j = -1; j <= 1; j++)
        line(-17 + 7 * j, 14 + 7 * j, 14 + 7 * j, -17 + 7 * j, '#233d51', 5);
    } else if (t === 'Y') {
      g.rotate(Math.PI / 4);
      halo('#bd8ff4', 20);
      round(-22, -22, 44, 44, 4, '#9174d8', '#eddaff', 3);
      halo('transparent', 0);
      round(-11, -11, 22, 22, 2, '#dbcaff', '#f3deff', 2);
    } else {
      if (group(l, i) < l.links) {
        g.setLineDash([7, 6]);
        dot(0, 0, 39, null, '#ff98a2', 3);
        g.setLineDash([]);
      }
      if (night && !light.active.has(i)) g.globalAlpha = 0.36;
      if (night && light.active.has(i)) dot(0, 0, 35, '#98fff522', '#91fcdd', 2);
      g.rotate(slash(l, i, s.mask) ? -Math.PI / 4 : Math.PI / 4);
      round(-37, -6, 74, 14, 6, '#59869b', '#b8e8f8', 1.7);
      line(-31, -3, 31, -3, '#e1faff', 5);
      for (let j of [-33, 33]) dot(j, 1, 5, '#9bbaca', '#e2faff', 2);
    }
    g.restore();
  }
}
function start(i) {
  current = i;
  l = levels[i];
  s = fresh();
  clue = focus = hover = -1;
  update();
}
function update() {
  const left = l.limit - s.history.length;
  light = trace(l, s.mask);
  const won = wins[Number(night)];
  if (light.win) won.add(current);
  $('stage').textContent = '0' + (current + 1) + ' / 06';
  $('name').textContent = l.name;
  $('mode').textContent = night ? '返回常规' : '夜航挑战';
  $('mode').setAttribute('aria-pressed', String(night));
  $('mode').disabled = Reef.starter;
  $('help').textContent = Reef.starter
    ? '起始工程 · 请选择关卡，在 logic.js 内补全光路和转镜规则。'
    : night
      ? '夜航中只能转动被光照到的银镜。联动镜仍会一起旋转。'
      : l.tip;
  $('fuel').replaceChildren(
    ...Array.from({ length: l.limit }, (_, j) => {
      const e = document.createElement('i');
      if (j >= left) e.className = 'off';
      return e;
    }),
  );
  $('score').textContent = light.lit.size + ' / ' + l.targets.length;
  $('moves').textContent = left;
  $('undo').disabled = !s.history.length;
  $('hint').disabled = Reef.starter || light.win || !left;
  $('banner').hidden = !light.win && left > 0;
  const last = current === levels.length - 1;
  if (light.win || !left) {
    $('outcome').textContent = light.win
      ? last && won.size === 6
        ? '全线通明'
        : '信标已点亮'
      : '步数用尽';
    const best = light.win ? solve(l, 0, night) : null;
    $('detail').textContent = light.win
      ? '用了 ' + s.history.length + ' 步 · 最少 ' + (best?.length ?? '—') + ' 步'
      : '可以撤销或重新布置光路';
    $('action').textContent = light.win ? (last ? '回到首关' : '下一关') : '重试';
  }
  const buttons = document.querySelectorAll('nav button');
  buttons.forEach((b, i) => {
    b.classList.toggle('pass', won.has(i));
    b.setAttribute('aria-pressed', String(i === current));
    b.setAttribute(
      'aria-label',
      '第' + (i + 1) + '关 ' + levels[i].name + (won.has(i) ? ' 已通关' : ''),
    );
  });
  $('status').textContent = '剩余 ' + left + ' 步，已点亮 ' + light.lit.size + ' 座信标';
  draw();
}
function play(i) {
  const next = turn(l, s, i, night);
  if (
    s === next &&
    night &&
    group(l, i) >= 0 &&
    !light.active.has(i) &&
    !light.win &&
    s.history.length < l.limit
  ) {
    $('help').textContent = '这面镜子还在暗处。请选择青色光圈里的银镜。';
    return;
  }
  s = next;
  clue = -1;
  update();
}
function hint() {
  if ($('hint').disabled) return;
  const path = solve(l, s.mask, night);
  if (!path || path.length > l.limit - s.history.length) {
    clue = -1;
    $('help').textContent = '剩余步数不足，先撤销一次，再试试提示。';
  } else {
    clue = path[0];
    $('help').textContent =
      '试试第 ' + (Math.floor(clue / 7) + 1) + ' 行、第 ' + ((clue % 7) + 1) + ' 列的银镜。';
  }
  draw();
}
function loc(e) {
  const b = cv.getBoundingClientRect(),
    x = Math.floor((7 * (e.clientX - b.left)) / b.width),
    y = Math.floor((7 * (e.clientY - b.top)) / b.height);
  return x >= 0 && x < 7 && y >= 0 && y < 7 ? x + 7 * y : -1;
}
cv.onpointermove = (e) => {
  const j = loc(e),
    k = group(l, j) < 0 ? -1 : j;
  if (k !== hover) {
    hover = k;
    cv.style.cursor = k < 0 ? 'default' : 'pointer';
    draw();
  }
};
cv.onpointerleave = () => {
  hover = -1;
  draw();
};
cv.onclick = (e) => {
  focus = -1;
  const i = loc(e);
  if (group(l, i) >= 0) play(i);
  else draw();
};
cv.onkeydown = (e) => {
  const d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (d) {
    e.preventDefault();
    const clamp = (v) => Math.max(0, Math.min(6, v));
    if (focus < 0) focus = l.groups[0][0];
    else focus = clamp((focus % 7) + d[0]) + 7 * clamp(Math.floor(focus / 7) + d[1]);
    const label = { S: '光源', O: '信标', Y: '分光棱晶', '#': '礁石', '.': '水面' };
    const cell =
      label[l.cells[focus]] ||
      (group(l, focus) < l.links ? '联动' : '') +
        '银镜' +
        (slash(l, focus, s.mask) ? '正斜线' : '反斜线');
    $('status').textContent =
      '第' + (1 + Math.floor(focus / 7)) + '行第' + (1 + (focus % 7)) + '列 ' + cell;
    draw();
  }
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    if (!e.repeat && focus >= 0) play(focus);
  }
};
document.onkeydown = (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey || e.repeat) return;
  switch (e.key.toLowerCase()) {
    case 'r':
      play('reset');
      break;
    case 'z':
      play('undo');
      break;
    case 'h':
      hint();
      break;
  }
};
$('undo').onclick = () => play('undo');
$('reset').onclick = () => play('reset');
$('hint').onclick = hint;
$('mode').onclick = () => {
  night = !night;
  start(current);
};
$('action').onclick = () => {
  start(light.win ? (current + 1) % levels.length : current);
  cv.focus({ preventScroll: true });
};
levels.forEach((l, i) => {
  const b = document.createElement('button');
  b.textContent = i + 1;
  b.title = l.name;
  b.onclick = () => start(i);
  document.querySelector('nav').append(b);
});
start(0);
