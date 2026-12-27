/* A sample world for trying out js/64-ground.js without js/20-world.js: winding river, lake, woods, meadow, mountains, garden, and on
   the far side a dry steppe and a sea with islands. It is round: column 143 fits against column 0.
   G.groundMap(seed, {early: true}) fills G.S. early: the first morning, nothing trodden and only the garden seen. Not used by the game. */
G.groundMap = function (seed, opt) {
  opt = opt || {};
  var C = G.C, W = C.W, H = C.H, T = G.T || (G.T = { GRASS: 0, MEADOW: 1, WOODS: 2, SAND: 3, GRAVEL: 4, SHALLOW: 5, DEEP: 6, CLIFF: 7, HEDGE: 8, GARDEN: 9, ICE: 10, DRY: 11 });
  var gx = 72, gy = 41, rx = 11.3, ry = 8.3, side = seed % 2 ? 1 : -1, x, y, i;
  var m = { w: W, h: H, t: new Uint8Array(W * H), seen: new Uint8Array(W * H), wear: new Uint8Array(W * H), camp: { x: gx, y: gy + 1 }, garden: { x: gx, y: gy, rx: 11, ry: 8 }, bridgeSpot: { x: 0, y: 0 } };
  G.S = { v: 1, seed: seed, rng: seed, tick: 0, next: 1, map: m, sky: { kind: 'clear', until: 900 }, nodes: [], animals: [], builds: [], people: [], gone: [], stock: {}, known: {}, projects: [], custom: {}, pool: [], log: [] };
  function at(x, y) { return y * W + ((x % W) + W) % W; }
  function noise(x, y, size, s) {                                  // smooth noise in tiles, -1..1, joining up round the world
    var n = Math.round(W / size), ix, iy, fx, fy;
    function knot(i, j) { return G.hash(((i % n) + n) % n, j, seed * 31 + s) * 2 - 1; }
    x = x * n / W; y = y / size; ix = Math.floor(x); iy = Math.floor(y); fx = x - ix; fy = y - iy;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    return (knot(ix, iy) * (1 - fx) + knot(ix + 1, iy) * fx) * (1 - fy) + (knot(ix, iy + 1) * (1 - fx) + knot(ix + 1, iy + 1) * fx) * fy;
  }
  function river(y) { return gx + side * (17 + 3.4 * Math.sin(y / 7.3 + seed) + 1.6 * Math.sin(y / 3.1 + seed * 2)); }
  function inside(x, y) { return Math.pow((x - gx) / rx, 2) + Math.pow((y - gy) / ry, 2) < 1; }
  var fordA = 24 + seed % 5, fordB = 55 + seed % 4;
  for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
    var n = noise(x, y, 7, 1) * 3 + noise(x, y, 3, 2) * 1.3, t = T.GRASS, away = (x - gx) * side, far = Math.abs(x - gx);
    if (away < -20 + n * 1.6) t = T.WOODS;
    if (away > 24 + n * 1.6) t = T.MEADOW;
    if (far > 48 + n * 1.5) t = T.DRY;
    if (y < 17 + n) t = T.GRAVEL;
    if (y < 11 + n * 1.1 + 2 * noise(x, 0, 9, 5) && y > 4 + n * 0.4) t = T.CLIFF;
    if (y > 12 && y < 21 && noise(x, y, 4, 8) > 0.72) t = T.CLIFF;                                   // a few outcrops in the foothills
    var lake = Math.pow((x - 73) / 38, 2) + Math.pow((y - 79) / 11.5, 2) + n * 0.05;
    if (lake < 1.45) t = T.SAND;
    var rv = river(y), d = Math.abs(x - rv);
    if (d <= 1.5 && y > 8 && lake > 0.9) t = d <= 0.5 && y !== fordA && y !== fordA + 1 && y !== fordB && y !== fordB + 1 ? T.DEEP : T.SHALLOW;
    if (lake < 1.05) t = T.SHALLOW;
    if (lake < 0.78) t = T.DEEP;
    var sea = Math.pow(G.dx(gx + W / 2 + 6 * side, x) / 15, 2) + Math.pow((y - 52) / 16, 2) + n * 0.07 + (noise(x, y, 5, 15) > 0.42 ? 0.6 : 0);
    if (sea < 1.35 && t !== T.GRAVEL && t !== T.CLIFF) t = T.SAND;
    if (sea < 1.1) t = T.SHALLOW;
    if (sea < 0.8) t = T.DEEP;
    if (y < 3 + n * 0.5 || y > H - 4 + n * 0.5) t = T.ICE;
    if (inside(x, y)) t = T.GARDEN;
    else if (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1) || inside(x - 1, y - 1) || inside(x + 1, y - 1) || inside(x - 1, y + 1) || inside(x + 1, y + 1)) t = T.HEDGE;
    if (t === T.HEDGE && (Math.abs(x - gx) < 2 || Math.abs(y - gy) < 2)) t = T.GARDEN;
    m.t[at(x, y)] = t;
  }
  [[6, 3], [7, 3], [8, 3], [6, 4], [7, 4]].forEach(function (p) { m.t[at(gx + p[0], gy + p[1])] = T.SHALLOW; });
  m.bridgeSpot = { x: Math.round(river(gy)) - 2, y: gy };
  for (i = 0; i < W * H; i++) {
    x = i % W; y = (i / W) | 0;
    m.seen[i] = Math.pow((x - gx) / (opt.early ? 12 : 40), 2) + Math.pow((y - gy) / (opt.early ? 9.4 : 29), 2) < 1 + 0.35 * noise(x, y, 4, 12) ? 1 : 0;
  }
  function walk(pts, v) {                                          // a trodden way through a list of points
    for (var k = 0; k + 1 < pts.length; k++) {
      var a = pts[k], b = pts[k + 1], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])), j;
      for (j = 0; j <= n; j++) m.wear[at(Math.round(a[0] + (b[0] - a[0]) * j / n), Math.round(a[1] + (b[1] - a[1]) * j / n))] = v;
    }
  }
  if (!opt.early) {
    var rf = Math.round(river(fordB)), back = -side;
    walk([[gx, gy + 1], [gx, gy + 9], [gx + 1, gy + 13], [gx + 4 * side, fordB], [rf, fordB], [rf + 6 * side, fordB - 1], [rf + 11 * side, fordB - 5]], 170);
    walk([[gx, gy + 1], [gx + 11 * back, gy], [gx + 17 * back, gy - 3], [gx + 25 * back, gy - 2]], 140);
    walk([[gx, gy + 1], [gx + 1, gy - 9], [gx - 2, gy - 14], [gx + 3, gy - 21]], 120);
    walk([[gx, gy + 1], [gx + 2, gy + 3], [gx + 3, gy + 4]], 100);
    walk([[gx, gy + 11], [gx - 6, gy + 12], [gx - 12, gy + 12], [gx - 12, gy + 18]], 254);
    walk([[gx - 12, gy + 14], [gx - 4, gy + 14], [gx - 1, gy + 17]], 254);
    walk([[gx - 6, gy + 12], [gx - 6, gy + 20], [gx + 2, gy + 20], [gx + 6, gy + 16], [gx + 12, gy + 16]], 255);
    walk([[W - 9, 30], [W - 3, 27], [W + 4, 27], [W + 9, 31]], 160); walk([[W - 9, 33], [W + 1, 33], [W + 8, 36]], 255); walk([[W - 7, 24], [W + 7, 23]], 254);      // across the seam
  }
  return G.S;
};
