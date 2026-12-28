'use strict';
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { join } = require('node:path');
const engine = require('./logic.js');
const { levels, trace, solve, turn, group, fresh, slash, unpack } = engine;
const raw = require('./maps.js');
const { route, expectedLit, nightFinal } = require('./replays.json');
const nightRoute = route.map((a) => a.slice());
nightRoute[5] = nightFinal;
const sort = (set) => Array.from(set).sort((a, b) => a - b);
assert.equal(engine.starter, false);
assert.equal(levels.length, 6);
execFileSync(process.execPath, [join(__dirname, 'build.cjs'), '--check'], { stdio: 'inherit' });
// Independent ray oracle. It uses grid symbols and coordinate vectors rather than the engine's direction table.
function oracle(map, mask) {
  const [, , , rows, links = []] = map;
  const cells = rows.join('').split('');
  const switches = links.map((g) => g.slice());
  cells.forEach((c, i) => {
    if ('12'.includes(c) && !links.flat().includes(i)) switches.push([i]);
  });
  switches.forEach((g, k) => {
    if (mask & (1 << k)) for (const i of g) cells[i] = cells[i] === '1' ? '2' : '1';
  });
  const lit = new Set(),
    active = new Set(),
    seen = new Set();
  function go(x, y, dx, dy) {
    const u = x + dx,
      v = y + dy;
    if (u < 0 || v < 0 || u >= 7 || v >= 7) return;
    const pos = v * 7 + u,
      key = [u, v, dx, dy].join(',');
    if (seen.has(key)) return;
    seen.add(key);
    switch (cells[pos]) {
      case 'S':
      case '#':
        return;
      case 'O':
        lit.add(pos);
        return;
      case 'Y':
        go(u, v, dy, dx);
        go(u, v, -dy, -dx);
        return;
      case '1':
        active.add(pos);
        go(u, v, -dy, -dx);
        return;
      case '2':
        active.add(pos);
        go(u, v, dy, dx);
        return;
      case '.':
        go(u, v, dx, dy);
        return;
      default:
        throw Error('Unknown cell');
    }
  }
  const start = cells.indexOf('S');
  go(start % 7, Math.floor(start / 7), 1, 0);
  return { lit, active, win: lit.size === cells.filter((x) => x === 'O').length };
}
let orientations = 0,
  transitions = 0;
for (const [k, l] of levels.entries()) {
  let min = Infinity,
    solutions = 0;
  const size = 2 ** l.groups.length;
  assert.equal(trace(l, 0).win, false);
  for (const i of [l.start, -1, 49, 'undo', l.cells.indexOf('.'), l.targets[0]]) {
    const s = fresh();
    assert.equal(turn(l, s, i), s);
  }
  for (let m = 0; m < size; m++) {
    orientations++;
    const a = trace(l, m),
      b = oracle(raw[k], m);
    assert.deepEqual(sort(a.lit), sort(b.lit));
    assert.deepEqual(sort(a.active), sort(b.active));
    assert.equal(a.win, b.win);
    assert.ok(a.segments.length <= 49 * 4);
    if (b.win) {
      solutions++;
      min = Math.min(min, m.toString(2).replaceAll('0', '').length);
    }
    for (const [g, ids] of l.groups.entries())
      for (const i of ids) {
        const s = { mask: m, history: [] };
        for (const night of [false, true]) {
          const n = turn(l, s, i, night);
          const legal = !b.win && (!night || b.active.has(i));
          assert.equal(n.mask, legal ? m ^ (1 << g) : m);
          assert.equal(n.history.length, legal ? 1 : 0);
          if (legal) {
            assert.deepEqual(turn(l, n, 'undo', night), s);
            for (const j of ids) assert.notEqual(slash(l, j, m), slash(l, j, n.mask));
          }
          transitions++;
        }
      }
    const normalHint = solve(l, m);
    assert.ok(normalHint);
    assert.equal(
      normalHint.length,
      Math.min(
        ...Array.from({ length: size }, (_, t) =>
          oracle(raw[k], t).win ? (t ^ m).toString(2).replaceAll('0', '').length : Infinity,
        ),
      ),
    );
  }
  assert.equal(min, route[k].length);
  for (const night of [false, true]) {
    const path = night ? nightRoute[k] : route[k];
    assert.equal(solve(l, 0, night).length, min);
    let s = fresh();
    for (const [j, i] of path.entries()) {
      const before = s;
      s = turn(l, s, i, night);
      assert.equal(s.history.length, j + 1);
      assert.deepEqual(turn(l, s, 'undo', night), before);
      assert.equal(trace(l, s.mask).win, j + 1 === path.length);
      if (!night) assert.equal(trace(l, s.mask).lit.size, expectedLit[k][j]);
    }
    assert.equal(turn(l, s, path[0], night), s);
    assert.deepEqual(turn(l, s, 'reset', night), fresh());
    let suggested = fresh();
    for (const i of solve(l, 0, night)) suggested = turn(l, suggested, i, night);
    assert.ok(trace(l, suggested.mask).win);
  }
  let stuck = fresh();
  for (let i = 0; i < l.limit; i++) stuck = turn(l, stuck, route[k][0]);
  assert.equal(trace(l, stuck.mask).win, false);
  assert.equal(stuck, turn(l, stuck, route[k][1]));
  assert.equal(turn(l, stuck, 'undo').history.length, l.limit - 1);
  console.log(
    'PASS',
    k + 1,
    l.name,
    'min',
    min,
    'budget',
    l.limit,
    'winning masks',
    solutions,
    'masks',
    size,
    'lit',
    expectedLit[k].join('>'),
  );
}
assert.equal(orientations, 176);
assert.equal(turn(levels[5], fresh(), 3, true).mask, 0);
assert.notEqual(turn(levels[5], fresh(), 3, false).mask, 0);
assert.deepEqual(turn(levels[5], fresh(), 29), turn(levels[5], fresh(), 38));
assert.equal(group(levels[5], 38), group(levels[5], 29));
// The ray returns to the same splitter. One branch closes the loop and another lights a receiver.
const loop = unpack([
  'loop',
  '',
  1,
  ['.......', '..1.2..', '.......', 'S.Y.1..', '.......', '..O....', '.......'],
]);
const cycled = trace(loop, 0);
assert.ok(cycled.repeated > 0 && cycled.win && cycled.segments.length <= 196);
const reef = unpack(['rock', '', 1, ['S.#.O..', ...Array(6).fill('.......')]]);
assert.equal(trace(reef, 0).lit.size, 0);
assert.throws(() => unpack(['bad', '', 1, ['S....O.']]));
assert.throws(() => unpack(['bad', '', 1, raw[0][3], [[9, 9]]]));
console.log(
  'PASS 6 normal + 6 night replays,',
  orientations,
  'orientations,',
  transitions,
  'mirror transitions',
);
console.log('PASS shortest paths, undo/reset, lock on final step, split loop, rocks, invalid input');
