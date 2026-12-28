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
  // 起始版只画出发射器到首个物体之间的一段光路。下面四个接口由解题者补全。
  function slash(l, i, mask) {
    // TODO R2 根据所在镜组的位和初始方向计算当前朝向。
    return l.cells[i] === '1';
  }
  function trace(l, mask) {
    // TODO R2/R3 实现反射、分光、多方向穿越、防循环和同时点亮判定。
    const segments = [],
      lit = new Set(),
      active = new Set();
    const y = Math.floor(l.start / 7);
    for (let x = l.start % 7; x < 7; x++) {
      segments.push([x, y, x === 6 ? 6.5 : x + 1, y]);
      if (x === 6 || l.cells[y * 7 + x + 1] !== '.') break;
    }
    return { segments, lit, active, repeated: 0, win: false };
  }
  function solve(l, mask = 0, night = false) {
    // TODO R5/R6 返回合法的最短点击格序列，当前已通关返回 []，无解时返回 null。
    return null;
  }
  function turn(l, s, i, night = false) {
    // TODO R4/R6 实现原子转镜、步数限制、胜负锁定、撤销及重开。i 为格号、'reset' 或 'undo'。
    return s;
  }
  // 完成后将 starter 设成 false 以替换开发提示。UI 和验证程序消费同一组规则。
  return { levels, trace, solve, group, slash, turn, fresh, unpack, starter: true };
})();
if (typeof module === 'object') module.exports = Reef;
