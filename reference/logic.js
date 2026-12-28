// A level's first switches are coupled mirrors. Every later switch controls a single mirror.
const Reef = (() => {
  const library = typeof module === 'object' ? require('./maps.js') : TIDE_MAPS;
  function unpack([name, tip, limit, rows, links = []]) {
    const cells = rows.join(''),
      groups = links.map((a) => a.slice()),
      targets = [];
    if (
      rows.length !== 7 ||
      rows.some((row) => !/^[.SOY12#]{7}$/.test(row)) ||
      cells.split('S').length !== 2 ||
      !cells.includes('O')
    )
      throw Error('Bad board: ' + name);
    const connected = links.flat();
    if (
      new Set(connected).size !== connected.length ||
      connected.some((i) => !['1', '2'].includes(cells[i]))
    )
      throw Error('Bad coupling: ' + name);
    for (let i = 0; i < 49; i++) {
      if ('12'.includes(cells[i]) && !connected.includes(i)) groups.push([i]);
      if (cells[i] === 'O') targets.push(i);
    }
    return { name, tip, limit, cells, groups, targets, links: links.length, start: cells.indexOf('S') };
  }
  const levels = library.map(unpack);
  const group = (l, i) => l.groups.findIndex((g) => g.includes(i));
  const fresh = () => ({ mask: 0, history: [] });
  // 0,1,2,3 denote east, south, west and north. A segment ends at a cell centre or a board edge.
  const step = [
    [1, 0],
    [0, 1],
    [-1, 0],
    [0, -1],
  ];
  function slash(l, i, mask) {
    return (l.cells[i] === '1') !== Boolean(mask & (1 << group(l, i)));
  }
  function trace(l, mask) {
    const queue = [[l.start, 0]],
      seen = new Set(),
      lit = new Set(),
      active = new Set(),
      segments = [];
    let repeated = 0;
    // Crossing rays have different directions. Only identical outgoing states share a suffix.
    for (let p = 0; p < queue.length; p++) {
      const [i, d] = queue[p],
        tag = i * 4 + d;
      if (seen.has(tag)) {
        repeated++;
        continue;
      }
      seen.add(tag);
      const a = i % 7,
        b = Math.floor(i / 7),
        x = a + step[d][0],
        y = b + step[d][1];
      const outside = x < 0 || x > 6 || y < 0 || y > 6;
      segments.push([a, b, outside ? (x + a) / 2 : x, outside ? (y + b) / 2 : y]);
      if (outside) continue;
      const j = y * 7 + x,
        t = l.cells[j];
      if (t === 'O') lit.add(j);
      else if (t === 'Y') queue.push([j, (d + 1) % 4], [j, (d + 3) % 4]);
      else if (t === '1' || t === '2') {
        active.add(j);
        queue.push([j, d ^ (slash(l, j, mask) ? 3 : 1)]);
      } else if (t === '.') queue.push([j, d]);
    }
    return { lit, active, segments, repeated, win: lit.size === l.targets.length };
  }
  // Breadth-first search is necessary for night sailing: a mirror must be lit at the time of a move.
  function solve(l, mask = 0, night = false) {
    const queue = [[mask, []]],
      visited = new Set([mask]);
    for (let p = 0; p < queue.length; p++) {
      const [value, path] = queue[p],
        light = trace(l, value);
      if (light.win) return path;
      for (const [k, switches] of l.groups.entries()) {
        const choice = night ? switches.find((i) => light.active.has(i)) : switches[0];
        const next = value ^ (1 << k);
        if (choice === undefined || visited.has(next)) continue;
        visited.add(next);
        queue.push([next, path.concat(choice)]);
      }
    }
    return null;
  }
  function turn(l, s, i, night = false) {
    if (i === 'reset') return fresh();
    if (i === 'undo')
      return s.history.length ? { mask: s.history.at(-1), history: s.history.slice(0, -1) } : s;
    const k = group(l, i);
    if (k < 0 || s.history.length >= l.limit) return s;
    const info = trace(l, s.mask);
    if (info.win || (night && !info.active.has(i))) return s;
    return { mask: s.mask ^ (1 << k), history: s.history.concat(s.mask) };
  }
  return { levels, trace, solve, group, slash, turn, fresh, unpack, starter: false };
})();
if (typeof module === 'object') module.exports = Reef;
