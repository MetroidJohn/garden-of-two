/* Garden of Two — large sheets in small pieces.
   The ground of a land is 2304 x 1280 art pixels. As one single canvas it is a burden: whenever a tile on it changes after it has been shown, the browser copies all of it,
   twelve megabytes, before it writes the first pixel. G._.quilt(w, h) looks like such a canvas to whoever paints on it (js/64-ground.js), but is made of patches of 256 x 256,
   and only those exist that something was ever painted on. js/70-view.js keeps its ground and its mist on these. */
(function () {
  'use strict';
  var S = 256;
  function Quilt(w, h) { this.width = w; this.height = h; this.cols = Math.ceil(w / S); this.rows = Math.ceil(h / S); this.parts = new Array(this.cols * this.rows).fill(null); this.count = 0; this.fillStyle = '#000'; }
  G._.quilt = function (w, h) { return new Quilt(w, h); };
  G._.quilt.SIZE = S;

  Quilt.prototype.part = function (i) {
    var c = this.parts[i]; if (c) return c;
    c = document.createElement('canvas'); c.width = Math.min(S, this.width - i % this.cols * S); c.height = Math.min(S, this.height - Math.floor(i / this.cols) * S);
    c.pen = c.getContext('2d'); this.count++; return (this.parts[i] = c);
  };
  /* Runs fn(number, x, y) for every patch that a rectangle touches; x, y is its corner on the sheet. */
  Quilt.prototype.each = function (x, y, w, h, fn) {
    var a0 = Math.max(0, Math.floor(x / S)), a1 = Math.min(this.cols - 1, Math.floor((x + w - 1) / S)), b0 = Math.max(0, Math.floor(y / S)), b1 = Math.min(this.rows - 1, Math.floor((y + h - 1) / S)), a, b;
    for (b = b0; b <= b1; b++) for (a = a0; a <= a1; a++) fn.call(this, b * this.cols + a, a * S, b * S);
  };
  /* Blank pixels to paint into. The same ones are handed out again: they are copied to the sheet at once, and every new block of them would have to be swept up later. */
  var blocks = new Map();
  Quilt.prototype.createImageData = function (w, h) {
    var k = w * 4096 + h, im = blocks.get(k); if (im) { im.blank = false; im.data.fill(0); return im; }
    if (blocks.size > 40) blocks.clear(); blocks.set(k, im = new ImageData(w, h)); return im;
  };
  Quilt.prototype.putImageData = function (im, x, y) {                          // im.blank: nothing but holes, so where nothing is nothing needs to be made
    this.each(x, y, im.width, im.height, function (i, u, v) { if (!im.blank || this.parts[i]) this.part(i).pen.putImageData(im, x - u, y - v); });
  };
  Quilt.prototype.clearRect = function (x, y, w, h) { this.each(x, y, w, h, function (i, u, v) { if (this.parts[i]) this.parts[i].pen.clearRect(x - u, y - v, w, h); }); };
  Quilt.prototype.fillRect = function (x, y, w, h) { this.each(x, y, w, h, function (i, u, v) { var g = this.part(i).pen; g.fillStyle = this.fillStyle; g.fillRect(x - u, y - v, w, h); }); };
  /* The same part of another sheet of this size, instead of what was here. */
  Quilt.prototype.take = function (from, x, y, w, h) {
    this.clearRect(x, y, w, h);
    this.each(x, y, w, h, function (i, u, v) {
      var c = from.parts[i], a = Math.max(0, x - u), b = Math.max(0, y - v), p, q; if (!c) return;
      p = Math.min(c.width, x + w - u) - a; q = Math.min(c.height, y + h - v) - b; if (p > 0 && q > 0) this.part(i).pen.drawImage(c, a, b, p, q, a, b, p, q);
    });
  };
  /* Shows the art pixels ax, ay to bx, by at Z device pixels each, the sheet's own corner at -left, -top. The patches meet exactly: each ends where the next begins. */
  Quilt.prototype.show = function (cx, ax, ay, bx, by, Z, left, top) {
    this.each(ax, ay, bx - ax, by - ay, function (i, u, v) {
      var c = this.parts[i], x0, y0, x1, y1, dx, dy; if (!c) return;
      x0 = Math.max(ax, u); y0 = Math.max(ay, v); x1 = Math.min(bx, u + c.width); y1 = Math.min(by, v + c.height); if (x1 <= x0 || y1 <= y0) return;
      dx = Math.round(x0 * Z) - left; dy = Math.round(y0 * Z) - top;
      cx.drawImage(c, x0 - u, y0 - v, x1 - x0, y1 - y0, dx, dy, Math.round(x1 * Z) - left - dx, Math.round(y1 * Z) - top - dy);
    });
  };
})();
