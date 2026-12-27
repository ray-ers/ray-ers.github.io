/* Leaflight. Leaf-shadow design adapted from Komorebi by funclosure. */
(function () {
  "use strict";
  var D = document, root = D.documentElement, PI = Math.PI, TAU = PI * 2;
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function prng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function wrapA(t) { return Math.atan2(Math.sin(t), Math.cos(t)); }

  /* ======================= the plants =======================
     Leaf, arrangement and habit of each. */
  var PLANTS = [
    { id: "maple", en: "Japanese maple", latin: "Acer palmatum",
      leaf: "palmate", size: [15, 22], aspect: [0.9, 1], stem: [9, 14], arr: "opposite", spacing: 26, droop: [0.1, 0.3], spread: 0.95, child: [0.6, 0.8], depth: 5, weep: 0 },
    { id: "ginkgo", en: "Ginkgo", latin: "Ginkgo biloba",
      leaf: "fan", size: [11, 16], aspect: [1, 1], stem: [8, 13], arr: "spur", spacing: 30, droop: [0.2, 0.45], spread: 0.5, child: [0.62, 0.82], depth: 4, weep: 0 },
    { id: "willow", en: "Weeping willow", latin: "Salix babylonica",
      leaf: "lance", size: [16, 22], aspect: [0.16, 0.2], stem: [1.5, 3], arr: "alternate", spacing: 9, droop: [0.05, 0.15], spread: 0.7, child: [0.8, 0.98], depth: 4, weep: 0.6 },
    { id: "camphor", en: "Camphor", latin: "Cinnamomum camphora",
      leaf: "ovate", size: [13, 18], aspect: [0.42, 0.5], stem: [4, 7], arr: "alternate", spacing: 13, droop: [0.15, 0.35], spread: 0.65, child: [0.6, 0.8], depth: 5, weep: 0 },
    { id: "banyan", en: "Chinese banyan", latin: "Ficus microcarpa",
      leaf: "ovate", size: [8, 11], aspect: [0.45, 0.55], stem: [2, 4], arr: "alternate", spacing: 8, droop: [0.1, 0.3], spread: 0.6, child: [0.62, 0.8], depth: 5, weep: 0.08 },
    { id: "katsura", en: "Katsura", latin: "Cercidiphyllum japonicum",
      leaf: "heartRound", size: [8, 11], aspect: [0.95, 1.05], stem: [6, 10], arr: "opposite", spacing: 18, droop: [0.2, 0.45], spread: 0.75, child: [0.6, 0.82], depth: 5, weep: 0.05 },
    { id: "bauhinia", en: "Hong Kong orchid tree", latin: "Bauhinia × blakeana",
      leaf: "bilobed", size: [14, 19], aspect: [1.05, 1.15], stem: [7, 11], arr: "alternate", spacing: 22, droop: [0.25, 0.5], spread: 0.85, child: [0.6, 0.8], depth: 4, weep: 0.12 },
    { id: "oak", en: "Oak", latin: "Quercus",
      leaf: "lobed", size: [15, 21], aspect: [0.45, 0.55], stem: [2, 4], arr: "tips", spacing: 14, droop: [0.1, 0.3], spread: 0.8, child: [0.58, 0.78], depth: 5, weep: 0 },
    { id: "chestnut", en: "Horse chestnut", latin: "Aesculus",
      leaf: "palmateCompound", size: [17, 23], aspect: [0.28, 0.32], stem: [12, 18], arr: "opposite", spacing: 34, droop: [0.25, 0.5], spread: 0.7, child: [0.6, 0.78], depth: 4, weep: 0.1 },
    { id: "rowan", en: "Rowan", latin: "Sorbus",
      leaf: "pinnate", size: [18, 24], aspect: [0.17, 0.2], stem: [4, 7], arr: "alternate", spacing: 30, droop: [0.3, 0.55], spread: 0.65, child: [0.6, 0.8], depth: 4, weep: 0.15 },
    { id: "flame", en: "Flame tree", latin: "Delonix regia",
      leaf: "bipinnate", size: [20, 28], aspect: [0.2, 0.24], stem: [4, 7], arr: "alternate", spacing: 26, droop: [0.35, 0.6], spread: 1.1, child: [0.62, 0.84], depth: 4, weep: -0.05 },
    { id: "bamboo", en: "Bamboo", latin: "Phyllostachys",
      leaf: "blade", size: [18, 26], aspect: [0.12, 0.15], stem: [2, 4], arr: "tips", spacing: 16, droop: [0.3, 0.55], spread: 0.55, child: [0.7, 0.9], depth: 4, weep: 0.3 },
    { id: "coconut", en: "Coconut palm", latin: "Cocos nucifera",
      leaf: "frond", size: [80, 104], droop: [0.25, 0.5], depth: 0, weep: 0,
      crown: { mode: "frond", count: [12, 15], pairs: 30, reach: 0.25, half: 2.2, side: 1, sag: [0.25, 0.5], midrib: 2.4, flutter: 0.04, rate: 2.6, trunk: true } },
    { id: "wisteria", en: "Wisteria", latin: "Wisteria sinensis",
      leaf: "wisteria", size: [16, 22], aspect: [1, 1], stem: [3, 5], arr: "alternate", spacing: 30, droop: [0.35, 0.6], spread: 0.85, child: [0.7, 0.92], depth: 4, weep: 0.28,
      hang: { kind: "raceme", size: [19, 30], gap: 30, chance: 0.72 } },
    { id: "ivy", en: "Ivy", latin: "Hedera helix",
      leaf: "ivy", size: [9, 13], aspect: [0.9, 1.05], stem: [5, 9], arr: "alternate", spacing: 15, droop: [0.2, 0.5], spread: 0.55, child: [0.75, 0.98], depth: 4, weep: 0.78 },
    { id: "fern", en: "Boston fern", latin: "Nephrolepis exaltata",
      leaf: "frond", size: [50, 74], droop: [0.2, 0.9], depth: 0, weep: 0,
      crown: { mode: "frond", count: [18, 23], pairs: 22, reach: 0.15, half: 2.5, side: 1.3, sag: [0.2, 0.5], midrib: 1.5, flutter: 0.05, rate: 2.2, basket: true } },
    { id: "monstera", en: "Monstera", latin: "Monstera deliciosa",
      leaf: "monstera", size: [100, 160], droop: [0.2, 0.6], depth: 0, weep: 0,
      crown: { mode: "blade", count: [6, 8], blade: [50, 68], midrib: 3.2, floor: true } },
    { id: "cherry", en: "Cherry blossom", latin: "Prunus serrulata",
      leaf: "blossom", size: [9, 13], aspect: [1, 1], stem: [4, 7], arr: "spur", spacing: 26, droop: [0.1, 0.4], spread: 0.95, child: [0.62, 0.82], depth: 5, weep: 0.05, seed: 3 },
    { id: "magnolia", en: "Magnolia", latin: "Magnolia",
      leaf: "magnolia", size: [17, 23], aspect: [1, 1], stem: [2, 4], arr: "alternate", spacing: 46, droop: [-0.1, 0.2], spread: 0.75, child: [0.62, 0.82], depth: 5, weep: -0.05 },
    { id: "pine", en: "Pine", latin: "Pinus",
      leaf: "needles", size: [15, 21], aspect: [1, 1], stem: [1, 2], arr: "alternate", spacing: 10, droop: [0, 0.2], spread: 0.95, child: [0.6, 0.8], depth: 5, weep: -0.04, seed: 5 },
    { id: "eucalyptus", en: "Eucalyptus", latin: "Eucalyptus",
      leaf: "sickle", size: [17, 24], aspect: [0.3, 0.38], stem: [4, 7], arr: "alternate", spacing: 17, droop: [0.5, 0.9], spread: 0.7, child: [0.68, 0.9], depth: 4, weep: 0.35 },
    { id: "tuliptree", en: "Tulip tree", latin: "Liriodendron",
      leaf: "tulip", size: [13, 18], aspect: [1, 1], stem: [9, 14], arr: "alternate", spacing: 24, droop: [0.2, 0.5], spread: 0.8, child: [0.6, 0.8], depth: 5, weep: 0 },
    { id: "poplar", en: "Poplar", latin: "Populus",
      leaf: "deltoid", size: [10, 14], aspect: [0.95, 1.1], stem: [9, 13], arr: "alternate", spacing: 16, droop: [0.3, 0.6], spread: 0.55, child: [0.62, 0.84], depth: 5, weep: 0.05 },
    { id: "olive", en: "Olive", latin: "Olea europaea",
      leaf: "lance", size: [10, 14], aspect: [0.22, 0.28], stem: [1, 2], arr: "opposite", spacing: 14, droop: [0, 0.2], spread: 0.8, child: [0.62, 0.84], depth: 5, weep: 0.1 },
    { id: "sweetgum", en: "Sweetgum", latin: "Liquidambar",
      leaf: "star", size: [15, 21], aspect: [1, 1], stem: [10, 14], arr: "alternate", spacing: 24, droop: [0.2, 0.45], spread: 0.8, child: [0.6, 0.8], depth: 5, weep: 0 },
    { id: "holly", en: "Holly", latin: "Ilex",
      leaf: "holly", size: [12, 16], aspect: [0.6, 0.72], stem: [2, 4], arr: "alternate", spacing: 15, droop: [0, 0.25], spread: 0.75, child: [0.58, 0.78], depth: 5, weep: 0 },
    { id: "fig", en: "Fig", latin: "Ficus carica",
      leaf: "fig", size: [20, 27], aspect: [1, 1], stem: [10, 15], arr: "alternate", spacing: 32, droop: [0.25, 0.5], spread: 0.85, child: [0.6, 0.8], depth: 4, weep: 0 },
    { id: "lotus", en: "Lotus", latin: "Nelumbo nucifera",
      leaf: "lotus", size: [90, 170], droop: [0, 0.3], depth: 0, weep: 0,
      crown: { mode: "blade", shape: "lotus", count: [7, 9], blade: [42, 66], midrib: 2.4, floor: true } },
    { id: "banana", en: "Banana", latin: "Musa",
      leaf: "banana", size: [55, 100], droop: [0.1, 0.5], depth: 0, weep: 0,
      crown: { mode: "blade", shape: "banana", along: true, count: [7, 9], blade: [52, 70], midrib: 4.5, floor: true } },
    { id: "fanpalm", en: "Fan palm", latin: "Trachycarpus",
      leaf: "fanpalm", size: [90, 165], droop: [0.1, 0.5], depth: 0, weep: 0,
      crown: { mode: "blade", shape: "fanpalm", along: true, count: [7, 9], blade: [52, 72], midrib: 2.6, floor: true } },
    { id: "plum", en: "Plum blossom", latin: "Prunus mume",
      leaf: "plum", size: [11, 15], aspect: [1, 1], stem: [1, 2], arr: "alternate", spacing: 24, droop: [0, 0.3], spread: 0.9, child: [0.62, 0.86], depth: 5, weep: -0.03 },
    { id: "hibiscus", en: "Hibiscus", latin: "Hibiscus rosa-sinensis",
      leaf: "ovate", size: [12, 17], aspect: [0.5, 0.6], stem: [5, 8], arr: "alternate", spacing: 20, droop: [0.15, 0.4], spread: 0.8, child: [0.6, 0.82], depth: 4, weep: 0.05, bloom: { kind: "hibiscus", size: [27, 35], chance: 0.6 } },
    { id: "plumeria", en: "Frangipani", latin: "Plumeria",
      leaf: "ovate", size: [20, 27], aspect: [0.3, 0.36], stem: [4, 7], arr: "tips", spacing: 26, droop: [0.1, 0.35], spread: 0.85, child: [0.6, 0.8], depth: 4, weep: -0.03, bloom: { kind: "plumeria", size: [17, 22], chance: 0.8 } },
    { id: "peony", en: "Peony", latin: "Paeonia",
      leaf: "fig", size: [13, 18], aspect: [1, 1], stem: [6, 10], arr: "alternate", spacing: 26, droop: [0.15, 0.4], spread: 0.8, child: [0.6, 0.8], depth: 4, weep: 0.08, bloom: { kind: "peony", size: [28, 37], chance: 0.55 } },
    { id: "camellia", en: "Camellia", latin: "Camellia japonica",
      leaf: "ovate", size: [11, 15], aspect: [0.46, 0.56], stem: [2, 4], arr: "alternate", spacing: 15, droop: [0.05, 0.3], spread: 0.75, child: [0.6, 0.8], depth: 5, weep: 0.02, bloom: { kind: "camellia", size: [21, 27], chance: 0.35 } },
    { id: "mum", en: "Chrysanthemum", latin: "Chrysanthemum",
      leaf: "lobed", size: [10, 14], aspect: [0.5, 0.6], stem: [2, 4], arr: "alternate", spacing: 19, droop: [0.1, 0.35], spread: 0.7, child: [0.62, 0.84], depth: 4, weep: 0.1, bloom: { kind: "mum", size: [25, 33], chance: 0.6 } },
    { id: "jasmine", en: "Jasmine", latin: "Jasminum",
      leaf: "ovate", size: [8, 11], aspect: [0.42, 0.5], stem: [2, 3], arr: "opposite", spacing: 19, droop: [0.15, 0.4], spread: 0.65, child: [0.72, 0.94], depth: 4, weep: 0.4, bloom: { kind: "jasmine", size: [18, 23], chance: 0.9 } },
    { id: "lily", en: "Lily", latin: "Lilium",
      leaf: "lance", size: [15, 21], aspect: [0.16, 0.2], stem: [1, 2], arr: "alternate", spacing: 15, droop: [0.1, 0.35], spread: 0.65, child: [0.64, 0.86], depth: 4, weep: 0.15, bloom: { kind: "lily", size: [29, 38], chance: 0.55 } },
    { id: "dogwood", en: "Dogwood", latin: "Cornus",
      leaf: "ovate", size: [10, 14], aspect: [0.5, 0.6], stem: [2, 4], arr: "opposite", spacing: 32, droop: [0.1, 0.35], spread: 0.85, child: [0.62, 0.82], depth: 5, weep: 0, bloom: { kind: "dogwood", size: [17, 23], chance: 0.6 } },
    { id: "rose", en: "Rose", latin: "Rosa",
      leaf: "ovate", size: [9, 12], aspect: [0.6, 0.7], stem: [2, 4], arr: "alternate", spacing: 15, droop: [0.1, 0.35], spread: 0.75, child: [0.66, 0.88], depth: 4, weep: 0.2, bloom: { kind: "rose", size: [20, 26], chance: 0.6 } },
    { id: "cosmos", en: "Cosmos", latin: "Cosmos bipinnatus",
      leaf: "needles", size: [10, 14], aspect: [1, 1], stem: [1, 2], arr: "alternate", spacing: 24, droop: [0, 0.25], spread: 0.65, child: [0.7, 0.92], depth: 4, weep: 0.06, bloom: { kind: "cosmos", size: [22, 29], chance: 0.75 } },
    { id: "hydrangea", en: "Hydrangea", latin: "Hydrangea macrophylla",
      leaf: "ovate", size: [14, 19], aspect: [0.55, 0.65], stem: [3, 5], arr: "opposite", spacing: 34, droop: [0.1, 0.35], spread: 0.75, child: [0.6, 0.8], depth: 4, weep: 0.05, bloom: { kind: "hydrangea", size: [36, 46], chance: 0.5 } }
  ];
  var PLANT = {};
  PLANTS.forEach(function (p, i) { PLANT[p.id] = p; p.index = i; });

  /* ---- leaf silhouettes, in unit space (KomorebiLeafShape, and four more) ---- */
  var BASE = { palmate: 0.35, fan: 0.7, lance: 1.15, blade: 1.15, ovate: 1, lobed: 1, heartRound: 0.78, bilobed: 0.85,
               palmateCompound: 0.95, pinnate: 1.5, bipinnate: 1.55, wisteria: 1.5, ivy: 0.28, monstera: 0.4,
               blossom: 0.2, plum: 0.2, magnolia: 0.2, needles: 1, sickle: 1.15, tulip: 0.7, deltoid: 0.62, star: 0.3, holly: 1, fig: 0.4, lotus: 0.05, banana: 0.45, fanpalm: 0.1 };
  var EVEN = { palmateCompound: 1, pinnate: 1, bipinnate: 1, palmate: 1, fan: 1, wisteria: 1, monstera: 1, blossom: 1, plum: 1, magnolia: 1, needles: 1, tulip: 1, star: 1, fig: 1 };
  function polar(c, n, f) {
    c.beginPath();
    for (var k = 0; k <= n; k++) { var p = f(k / n * TAU); if (k) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }
    c.closePath(); c.fill();
  }
  function leaflet(c, x, y, rot, l, w) {
    var co = Math.cos(rot), si = Math.sin(rot);
    function X(px, py) { return x + px * co - py * si; }
    function Y(px, py) { return y + px * si + py * co; }
    c.beginPath(); c.moveTo(x, y);
    c.bezierCurveTo(X(l * 0.2, -w * 1.3), Y(l * 0.2, -w * 1.3), X(l * 1.2, -w * 1.1), Y(l * 1.2, -w * 1.1), X(l * 2, 0), Y(l * 2, 0));
    c.bezierCurveTo(X(l * 1.2, w * 1.1), Y(l * 1.2, w * 1.1), X(l * 0.2, w * 1.3), Y(l * 0.2, w * 1.3), x, y);
    c.fill();
  }
  /* A petal from r0 to r1, w half wide. Tip: 0 round, 1 pointed, -1 notched. */
  function petal(c, a, r0, r1, w, tip) {
    var l = r1 - r0; c.save(); c.rotate(a); c.beginPath(); c.moveTo(r0, 0);
    if (tip > 0) { c.bezierCurveTo(r0 + l * 0.25, -w * 1.2, r0 + l * 0.7, -w, r1, 0); c.bezierCurveTo(r0 + l * 0.7, w, r0 + l * 0.25, w * 1.2, r0, 0); }
    else {
      var e = tip < 0 ? w * 0.3 : 0;
      c.bezierCurveTo(r0 + l * 0.25, -w * 0.9, r1, -w * 1.5, r1, -e); if (tip < 0) c.lineTo(r1 - l * 0.13, 0); c.lineTo(r1, e);
      c.bezierCurveTo(r1, w * 1.5, r0 + l * 0.25, w * 0.9, r0, 0);
    }
    c.fill(); c.restore();
  }
  function ringOf(c, n, r0, r1, w, tip, turn) { for (var k = 0; k < n; k++) petal(c, k / n * TAU + (turn || 0), r0, r1, w, tip); }
  /* Light let through between petals: drawn, then taken away. */
  function light(c, f) { var op = c.globalCompositeOperation; c.globalCompositeOperation = "destination-out"; c.strokeStyle = c.fillStyle; c.lineCap = "round"; f(); c.globalCompositeOperation = op; }
  function folds(c, n, r, turn, w) { c.lineWidth = w || 0.075; for (var k = 0; k < n; k++) { var a = k / n * TAU + turn; c.beginPath(); c.arc(0, 0, r, a, a + TAU / n * 0.74); c.stroke(); } }
  function heart(c, r) { light(c, function () { c.beginPath(); c.arc(0, 0, r * 1.7, 0, TAU); c.fill(); }); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); }
  var SHAPES = {
    plum: function (c) { ringOf(c, 5, 0.1, 1, 0.5, 0, 0.3); heart(c, 0.14); },
    hibiscus: function (c) {
      ringOf(c, 5, 0.04, 1, 0.56, 0, 0.5);
      light(c, function () { c.lineWidth = 0.05; for (var k = 0; k < 5; k++) { var a = (k + 0.5) / 5 * TAU + 0.5; c.beginPath(); c.moveTo(Math.cos(a) * 0.2, Math.sin(a) * 0.2); c.lineTo(Math.cos(a) * 1.1, Math.sin(a) * 1.1); c.stroke(); } c.lineWidth = 0.27; c.beginPath(); c.moveTo(0, 0); c.lineTo(0.8, -0.25); c.stroke(); });
      c.strokeStyle = c.fillStyle; c.lineWidth = 0.08; c.beginPath(); c.moveTo(0, 0); c.lineTo(0.82, -0.26); c.stroke();
      for (var i = 0; i < 6; i++) { c.beginPath(); c.arc(0.5 + (i >> 1) * 0.15, -0.16 - (i >> 1) * 0.047 + (i % 2 ? 0.07 : -0.07), 0.045, 0, TAU); c.fill(); }
    },
    /* Frangipani: five petals, each leaning over the next like a pinwheel. */
    plumeria: function (c) {
      for (var k = 0; k < 5; k++) { c.save(); c.rotate(k / 5 * TAU); c.beginPath(); c.moveTo(0.02, 0); c.bezierCurveTo(0.2, -0.5, 0.85, -0.62, 1, -0.12); c.bezierCurveTo(1.02, 0.22, 0.5, 0.26, 0.02, 0); c.fill(); c.restore(); }
    },
    peony: function (c) {
      polar(c, 120, function (t) { var r = 0.86 + 0.14 * Math.abs(Math.sin(t * 4.5)) + 0.02 * Math.sin(t * 23); return [Math.cos(t) * r, Math.sin(t) * r]; });
      light(c, function () { folds(c, 6, 0.7, 0.2); folds(c, 5, 0.46, 0.9); folds(c, 3, 0.23, 0.4); });
    },
    camellia: function (c) { ringOf(c, 7, 0.1, 1, 0.42, 0, 0.1); light(c, function () { folds(c, 5, 0.6, 0.3); }); heart(c, 0.22); },
    mum: function (c) { ringOf(c, 19, 0.2, 1, 0.1, 0, 0); c.beginPath(); c.arc(0, 0, 0.5, 0, TAU); c.fill(); light(c, function () { folds(c, 9, 0.44, 0.1, 0.06); folds(c, 6, 0.23, 0.5, 0.06); }); },
    jasmine: function (c) { ringOf(c, 6, 0.06, 1, 0.23, 1, 0.2); c.beginPath(); c.arc(0, 0, 0.16, 0, TAU); c.fill(); },
    lily: function (c) {
      ringOf(c, 3, 0, 1, 0.3, 1, 0.2); ringOf(c, 3, 0, 0.95, 0.22, 1, 0.2 + PI / 3);
      c.strokeStyle = c.fillStyle; c.lineWidth = 0.035;
      for (var k = 0; k < 6; k++) { var a = k / 6 * TAU + 0.2 + PI / 6, x = Math.cos(a) * 0.52, y = Math.sin(a) * 0.52; c.beginPath(); c.moveTo(0, 0); c.lineTo(x, y); c.stroke(); c.beginPath(); c.ellipse(x, y, 0.045, 0.1, a, 0, TAU); c.fill(); }
    },
    dogwood: function (c) { ringOf(c, 4, 0.05, 1, 0.52, -1, 0.4); heart(c, 0.13); },
    rose: function (c) {
      polar(c, 90, function (t) { var r = 0.88 + 0.12 * Math.abs(Math.cos(t * 2.5)); return [Math.cos(t) * r, Math.sin(t) * r]; });
      light(c, function () { c.lineWidth = 0.08; c.beginPath(); for (var k = 0; k <= 60; k++) { var t = k / 60 * TAU * 2.1, r = 0.08 + k / 60 * 0.62; c.lineTo(Math.cos(t) * r, Math.sin(t) * r); } c.stroke(); folds(c, 5, 0.84, 0.3, 0.06); });
    },
    cosmos: function (c) { ringOf(c, 8, 0.16, 1, 0.3, -1, 0.1); heart(c, 0.16); },
    /* Hydrangea: a round head of small four-petalled flowers. */
    hydrangea: function (c) {
      for (var k = 0; k < 19; k++) {
        var ring = k ? k < 7 ? 1 : 2 : 0, a = ring === 1 ? k / 6 * TAU : k / 12 * TAU + 0.2;
        c.save(); c.translate(Math.cos(a) * ring * 0.385, Math.sin(a) * ring * 0.385); c.rotate(k * 1.3); c.scale(0.225, 0.225); ringOf(c, 4, 0.05, 1, 0.5, 0, 0); c.restore();
      }
    },
    palmate: function (c) {
      var lobes = [[0, 1], [0.78, 0.9], [-0.78, 0.9], [1.55, 0.72], [-1.55, 0.72], [2.3, 0.42], [-2.3, 0.42]];
      polar(c, 64, function (t) {
        var r = 0.2;
        for (var i = 0; i < 7; i++) r = Math.max(r, lobes[i][1] * Math.pow(Math.max(0, Math.cos(wrapA(t - lobes[i][0]) * 3.4)), 2.2));
        return [Math.cos(t) * r, Math.sin(t) * r];
      });
    },
    fan: function (c) {
      var bx = -0.7, radius = 1.3, span = 0.85, gap = 0.06, k, a;
      c.beginPath(); c.moveTo(bx, 0);
      for (k = 0; k <= 12; k++) { a = -span + (span - gap) * k / 12; c.lineTo(bx + Math.cos(a) * radius, Math.sin(a) * radius); }
      c.lineTo(bx + radius * 0.82, 0);
      for (k = 0; k <= 12; k++) { a = gap + (span - gap) * k / 12; c.lineTo(bx + Math.cos(a) * radius, Math.sin(a) * radius); }
      c.closePath(); c.fill();
    },
    lance: function (c) {
      var l = 1.15, w = 1.6;
      c.beginPath(); c.moveTo(-l, 0); c.quadraticCurveTo(-l * 0.15, -w, l, 0); c.quadraticCurveTo(-l * 0.15, w, -l, 0); c.fill();
    },
    ovate: function (c) {
      c.beginPath(); c.moveTo(-1, 0);
      c.bezierCurveTo(-0.6, -1.55, 0.3, -1.25, 0.75, -0.26);
      c.quadraticCurveTo(0.95, -0.05, 1.15, 0);
      c.quadraticCurveTo(0.95, 0.05, 0.75, 0.26);
      c.bezierCurveTo(0.3, 1.25, -0.6, 1.55, -1, 0);
      c.fill();
    },
    heartRound: function (c) {
      polar(c, 32, function (t) {
        var d = Math.abs(wrapA(t - PI)), r = d < 0.35 ? 0.78 + 0.22 * (d / 0.35) : 1;
        return [Math.cos(t) * r, Math.sin(t) * r];
      });
    },
    bilobed: function (c) {
      polar(c, 48, function (t) {
        var d = Math.abs(wrapA(t)), notch = d < 0.45 ? 0.5 + 0.5 * Math.pow(d / 0.45, 1.4) : 1;
        var base = Math.abs(wrapA(t - PI)) < 0.3 ? 0.85 : 1;
        return [Math.cos(t) * notch * base, Math.sin(t) * notch * base];
      });
    },
    lobed: function (c) {
      polar(c, 48, function (t) {
        var lobe = 0.78 + 0.22 * Math.cos(9 * t);
        return [Math.cos(t) * (0.92 + 0.08 * lobe), Math.sin(t) * 1.5 * lobe];
      });
    },
    palmateCompound: function (c) {
      for (var k = 0; k < 7; k++) { var f = k / 6 - 0.5, length = 0.95 - Math.abs(f) * 0.75; leaflet(c, -0.95, 0, f * 2 * 1.25, length * 0.55, 0.315); }
    },
    pinnate: function (c) {
      var l = 1.5, ll = 0.24, lw = 0.185 * 1.25;
      for (var k = 0; k < 6; k++) { var x = -l * 0.82 + (k / 5.6) * l * 1.55; leaflet(c, x, 0, -1.15, ll, lw); leaflet(c, x, 0, 1.15, ll, lw); }
      leaflet(c, l * 0.72, 0, 0, ll * 0.95, lw);
      c.fillRect(-l, -0.03, l * 1.75, 0.06);
    },
    bipinnate: function (c) {
      var l = 1.55;
      for (var k = 0; k < 7; k++) {
        var f = k / 7, x = -l * 0.85 + f * l * 1.7, len = 0.62 * (1 - f * 0.5);
        for (var s = -1; s <= 1; s += 2) {
          var co = Math.cos(s * 1.15), si = Math.sin(s * 1.15);
          c.beginPath(); c.moveTo(x, 0);
          c.quadraticCurveTo(x + len * 0.5 * co + 0.09 * si, len * 0.5 * si - 0.09 * co, x + len * co, len * si);
          c.quadraticCurveTo(x + len * 0.5 * co - 0.09 * si, len * 0.5 * si + 0.09 * co, x, 0);
          c.fill();
        }
      }
      c.fillRect(-l, -0.025, l * 1.75, 0.05);
    },
    /* Wisteria: eleven broad leaflets, paired along the stalk and one at the end. */
    wisteria: function (c) {
      var l = 1.5, ll = 0.31, lw = 0.25;
      for (var k = 0; k < 5; k++) { var x = -l * 0.8 + (k / 4.6) * l * 1.42; leaflet(c, x, 0, -1.05, ll, lw); leaflet(c, x, 0, 1.05, ll, lw); }
      leaflet(c, l * 0.62, 0, 0, ll * 1.05, lw);
      c.fillRect(-l, -0.03, l * 1.65, 0.06);
    },
    /* Ivy: three strong lobes and two small ones, with a heart at the stalk. */
    ivy: function (c) {
      var lobes = [[0, 1], [1.0, 0.86], [-1.0, 0.86], [2.05, 0.62], [-2.05, 0.62]];
      polar(c, 72, function (t) {
        var r = 0.46;
        for (var i = 0; i < 5; i++) r = Math.max(r, lobes[i][1] * Math.pow(Math.max(0, Math.cos(wrapA(t - lobes[i][0]) * 1.55)), 1.5));
        var d = Math.abs(wrapA(t - PI)); if (d < 0.5) r *= 0.62 + 0.38 * (d / 0.5);
        return [Math.cos(t) * r, Math.sin(t) * r * 0.95];
      });
    },
    /* Monstera: a broad heart, slit from the edge toward the midrib, with a
       few holes beside it. The slits are cut out of the filled outline. */
    monstera: function (c) {
      polar(c, 72, function (t) {
        var a = Math.abs(wrapA(t)), r = 1, w = 0.8 + 0.2 * (1 - Math.cos(t)) / 2;
        if (a < 0.45) r *= 1 + 0.14 * Math.pow(1 - a / 0.45, 1.5);
        var d = PI - a; if (d < 0.5) r *= 0.42 + 0.58 * Math.pow(d / 0.5, 0.7);
        return [Math.cos(t) * r, Math.sin(t) * r * w];
      });
      var op = c.globalCompositeOperation;
      c.globalCompositeOperation = "destination-out";
      var ang = [0.68, 1.12, 1.56, 2.02];
      for (var s = -1; s <= 1; s += 2) {
        for (var i = 0; i < 4; i++) {
          var ix = Math.cos(ang[i] + 0.3) * 0.46, iy = s * Math.sin(ang[i] + 0.3) * 0.4;
          c.beginPath(); c.moveTo(ix, iy);
          c.lineTo(Math.cos(ang[i] - 0.05) * 1.5, s * Math.sin(ang[i] - 0.05) * 1.5);
          c.lineTo(Math.cos(ang[i] + 0.045) * 1.5, s * Math.sin(ang[i] + 0.045) * 1.5);
          c.closePath(); c.fill();
          c.beginPath(); c.arc(ix, iy, 0.045, 0, TAU); c.fill();
        }
        for (var h = 0; h < 3; h++) {
          c.beginPath(); c.ellipse(0.42 - h * 0.3, s * 0.15, 0.07, 0.032, s * 0.7, 0, TAU); c.fill();
        }
      }
      c.globalCompositeOperation = op;
    },
    /* A wisteria raceme: florets crowding a hanging stalk, tapering to the tip. */
    raceme: function (c) {
      var r = prng(77);
      c.fillRect(0, -0.018, 1.95, 0.036);
      for (var i = 0; i < 38; i++) {
        var f = i / 37, x = 0.14 + f * 1.86, w = 0.36 * (1 - f * 0.86) + 0.02, y = (r() * 2 - 1) * w, rad = 0.11 * (1 - f * 0.55) + 0.028;
        c.beginPath(); c.ellipse(x, y, rad * 1.2, rad, 0, 0, TAU); c.fill();
      }
    },
    /* Five notched petals, open to the light. */
    blossom: function (c) {
      for (var k = 0; k < 5; k++) {
        c.save(); c.rotate(k / 5 * TAU + 0.3); c.beginPath(); c.moveTo(0.06, 0);
        c.bezierCurveTo(0.25, -0.5, 0.8, -0.56, 1, -0.14); c.lineTo(0.86, 0); c.lineTo(1, 0.14); c.bezierCurveTo(0.8, 0.56, 0.25, 0.5, 0.06, 0);
        c.fill(); c.restore();
      }
    },
    magnolia: function (c) {
      for (var k = 0; k < 7; k++) { var a = (k / 6 - 0.5) * 3.5; leaflet(c, -0.1, 0, a, 0.56 - Math.abs(a) * 0.05, 0.2); }
      c.beginPath(); c.arc(-0.05, 0, 0.2, 0, TAU); c.fill();
    },
    /* A brush of needles from one point on the twig. */
    needles: function (c) {
      for (var k = 0; k < 11; k++) {
        var a = (k / 10 - 0.5) * 1.9, l = 2 - Math.abs(a) * 0.45, co = Math.cos(a), si = Math.sin(a), w = 0.035;
        c.beginPath(); c.moveTo(-1 + si * w, -co * w); c.lineTo(-1 + co * l, si * l); c.lineTo(-1 - si * w, co * w); c.closePath(); c.fill();
      }
    },
    /* A long leaf with a bend in it, like a sickle. */
    sickle: function (c) {
      c.beginPath(); c.moveTo(-1.15, 0); c.bezierCurveTo(-0.6, -1, 0.5, -0.9, 1.3, 0.75); c.bezierCurveTo(0.5, 0.35, -0.4, 0.6, -1.15, 0); c.fill();
    },
    /* The tulip tree's leaf has no tip: it is cut off square, with a notch. */
    tulip: function (c) {
      var half = [[-0.7, 0], [-0.62, 0.42], [-0.3, 0.92], [0.04, 0.6], [0.26, 0.5], [0.88, 0.76], [0.74, 0.3], [0.58, 0]], i;
      c.beginPath(); c.moveTo(half[0][0], 0);
      for (i = 1; i < half.length; i++) c.lineTo(half[i][0], half[i][1]);
      for (i = half.length - 2; i > 0; i--) c.lineTo(half[i][0], -half[i][1]);
      c.closePath(); c.fill(); c.lineWidth = 0.1; c.lineJoin = "round"; c.strokeStyle = "#fff"; c.stroke();
    },
    deltoid: function (c) {
      c.beginPath(); c.moveTo(-0.62, 0); c.bezierCurveTo(-0.85, -0.75, -0.55, -1.02, -0.2, -0.8); c.quadraticCurveTo(0.45, -0.45, 1.1, 0);
      c.quadraticCurveTo(0.45, 0.45, -0.2, 0.8); c.bezierCurveTo(-0.55, 1.02, -0.85, 0.75, -0.62, 0); c.fill();
    },
    star: function (c) {
      var lobes = [[0, 1], [1.12, 0.92], [-1.12, 0.92], [2.15, 0.66], [-2.15, 0.66]];
      polar(c, 90, function (t) {
        var r = 0.3;
        for (var i = 0; i < 5; i++) { var d = Math.abs(wrapA(t - lobes[i][0])); r = Math.max(r, lobes[i][1] * (1 - Math.min(1, d / 0.62) * 0.7)); }
        return [Math.cos(t) * r, Math.sin(t) * r];
      });
    },
    /* Holly: the edge is scooped between spines. */
    holly: function (c) {
      var top = [[-1, 0], [-0.62, 0.72], [-0.02, 0.95], [0.58, 0.72], [1.15, 0]], i;
      c.beginPath(); c.moveTo(-1, 0);
      for (i = 1; i < 5; i++) c.quadraticCurveTo((top[i - 1][0] + top[i][0]) / 2, (top[i - 1][1] + top[i][1]) / 2 * 0.62, top[i][0], top[i][1]);
      for (i = 3; i >= 0; i--) c.quadraticCurveTo((top[i + 1][0] + top[i][0]) / 2, -(top[i + 1][1] + top[i][1]) / 2 * 0.62, top[i][0], -top[i][1]);
      c.fill();
    },
    /* Fig: five blunt fingers with deep bays between. */
    fig: function (c) {
      var lobes = [[0, 1], [0.92, 0.88], [-0.92, 0.88], [1.9, 0.6], [-1.9, 0.6]];
      polar(c, 90, function (t) {
        var r = 0.4;
        for (var i = 0; i < 5; i++) { var d = Math.abs(wrapA(t - lobes[i][0])) / 0.47; if (d < 1) r = Math.max(r, lobes[i][1] * Math.pow(1 - d * d * d * d, 0.6)); }
        return [Math.cos(t) * r, Math.sin(t) * r];
      });
    },
    /* Lotus: a round leaf held up from its middle, its rim gently waved. */
    lotus: function (c) {
      polar(c, 90, function (t) { var r = 1 + 0.035 * Math.sin(t * 7) + 0.025 * Math.sin(t * 11 + 1); return [Math.cos(t) * r, Math.sin(t) * r]; });
      var op = c.globalCompositeOperation; c.globalCompositeOperation = "destination-out";
      for (var k = 0; k < 13; k++) { var a = k / 13 * TAU; c.beginPath(); c.moveTo(Math.cos(a) * 0.16, Math.sin(a) * 0.16); c.lineTo(Math.cos(a - 0.018) * 0.88, Math.sin(a - 0.018) * 0.88); c.lineTo(Math.cos(a + 0.018) * 0.88, Math.sin(a + 0.018) * 0.88); c.fill(); }
      c.globalCompositeOperation = op;
    },
    /* Banana: one long blade, torn by the wind along its ribs. */
    banana: function (c) {
      c.beginPath(); c.moveTo(-0.45, 0); c.bezierCurveTo(-0.1, -0.72, 1.7, -0.7, 2.7, 0); c.bezierCurveTo(1.7, 0.7, -0.1, 0.72, -0.45, 0); c.fill();
      var op = c.globalCompositeOperation, r = prng(41); c.globalCompositeOperation = "destination-out";
      for (var s = -1; s <= 1; s += 2) for (var k = 0; k < 7; k++) {
        var x = 0.1 + k * 0.33 + r() * 0.16, w = 0.02 + r() * 0.05, y0 = 0.08 + r() * 0.2;
        c.beginPath(); c.moveTo(x, s * y0); c.lineTo(x + 0.3 - w, s * 0.9); c.lineTo(x + 0.3 + w, s * 0.9); c.closePath(); c.fill();
      }
      c.globalCompositeOperation = op;
    },
    /* Fan palm: a pleated round of blades, split at their tips. */
    fanpalm: function (c) {
      for (var k = 0; k < 23; k++) {
        var a = (k / 22 - 0.5) * 4.5, l = 1.35 - Math.abs(a) * 0.17, h = 0.115;
        c.beginPath(); c.moveTo(-0.05, 0); c.lineTo(Math.cos(a - h) * l * 0.6, Math.sin(a - h) * l * 0.6); c.lineTo(Math.cos(a) * l, Math.sin(a) * l);
        c.lineTo(Math.cos(a + h) * l * 0.6, Math.sin(a + h) * l * 0.6); c.closePath(); c.fill();
      }
    },
    /* One leaflet of a frond, from its base. */
    pinna: function (c) { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(0.5, -1, 1, 0); c.quadraticCurveTo(0.5, 1, 0, 0); c.fill(); },
    basket: function (c) { c.beginPath(); c.moveTo(-1, -0.12); c.lineTo(1, -0.12); c.quadraticCurveTo(0.95, 0.85, 0, 0.9); c.quadraticCurveTo(-0.95, 0.85, -1, -0.12); c.fill(); },
    spot: function (c) {
      var g = c.createRadialGradient(0, 0, 0.55, 0, 0, 1);
      g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(1, "rgba(255,255,255,0)");
      var keep = c.fillStyle; c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.fill(); c.fillStyle = keep;
    },
    dot: function (c) { c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.fill(); }
  };
  SHAPES.blade = SHAPES.lance;

  function stemOf(pl) { return pl.stem ? (pl.stem[0] + pl.stem[1]) / (pl.size[0] + pl.size[1]) : 0; }
  function leafDrawer(kind, stemU) {
    return function (c) {
      SHAPES[kind](c);
      if (stemU > 0) c.fillRect(-(BASE[kind] + stemU), -0.036, stemU + 0.08, 0.072);
    };
  }

  /* Where a silhouette has ink, measured once: sprites are cut tight to it. */
  var scratch = D.createElement("canvas"); scratch.width = scratch.height = 288;
  var sctx = scratch.getContext("2d", { willReadFrequently: true });
  var BOXES = {};
  function measure(key, draw) {
    if (BOXES[key]) return BOXES[key];
    var N = 288, S = 44, c = 144;
    sctx.setTransform(1, 0, 0, 1, 0, 0); sctx.globalCompositeOperation = "source-over"; sctx.clearRect(0, 0, N, N);
    sctx.setTransform(S, 0, 0, S, c, c); sctx.fillStyle = "#fff"; draw(sctx);
    var d = sctx.getImageData(0, 0, N, N).data, x0 = N, y0 = N, x1 = -1, y1 = -1;
    for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) {
      if (d[(y * N + x) * 4 + 3] > 6) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
    if (x1 < 0) { x0 = y0 = c - 1; x1 = y1 = c + 1; }
    return (BOXES[key] = [(x0 - 1 - c) / S, (y0 - 1 - c) / S, (x1 + 2 - c) / S, (y1 + 2 - c) / S]);
  }

  /* ======================= growing a canopy =======================
     KomorebiCanopy's order, kept: the skeleton alone, fitted to its box, then
     leaves placed on the fitted limbs at the profile's spacing. Limbs are
     quadratic curves; everything attaches to the curve's point and tangent. */
  function poseLimbs(st, time, amp, wind) {
    var n = st.n, C = st.curves, lp = st.lp, la = st.la, lang = st.lang, llen = st.llen, lbow = st.lbow, lph = st.lph, ld = st.ld;
    var weep = st.weep, wa, wv;
    if (wind) { wa = st.wa || (st.wa = new Float32Array(n)); wv = st.wv || (st.wv = new Float32Array(n)); }
    for (var i = 0; i < n; i++) {
      var p = lp[i], sx, sy, base;
      if (p >= 0) {
        var q = p * 6, t = la[i], u = 1 - t;
        sx = u * u * C[q] + 2 * u * t * C[q + 2] + t * t * C[q + 4];
        sy = u * u * C[q + 1] + 2 * u * t * C[q + 3] + t * t * C[q + 5];
        base = Math.atan2(2 * u * (C[q + 3] - C[q + 1]) + 2 * t * (C[q + 5] - C[q + 3]), 2 * u * (C[q + 2] - C[q]) + 2 * t * (C[q + 4] - C[q + 2]));
      } else { sx = st.ox; sy = st.oy; base = st.baseAngle; }
      var a = base + lang[i], d = ld[i], ph = lph[i];
      /* Gravity is a + k·cos(a): continuous, so nothing flips as a limb sways
         across vertical. */
      if (d > 0 && weep !== 0) a += weep * Math.cos(a);
      if (amp > 0) {
        var reach = 0.35 + d * 0.55;
        a += amp * reach * (0.016 * Math.sin(time * 0.55 + ph) + 0.009 * Math.sin(time * 1.5 + ph * 2.1) + 0.005 * Math.sin(time * 3.7 + ph * 0.6));
      }
      if (wind) {
        /* the air across the middle of the limb; parents carry their children */
        var mid = llen[i] * 0.55;
        a += spring(wa, wv, i, across(sx + Math.cos(a) * mid, sy + Math.sin(a) * mid, a) * (0.35 + d * 0.55) * 0.05, 30, 3.8);
      }
      var len = llen[i], co = Math.cos(a), si = Math.sin(a), ex = sx + co * len, ey = sy + si * len, bow = lbow[i], k = i * 6;
      C[k] = sx; C[k + 1] = sy; C[k + 2] = (sx + ex) / 2 - si * bow; C[k + 3] = (sy + ey) / 2 + co * bow; C[k + 4] = ex; C[k + 5] = ey;
    }
  }

  function specFor(layer, pl, W, H) {
    var wide = W / H >= 1, near = layer === "near";
    if (pl.crown && pl.crown.floor) {
      return near ? { floor: true, cx: W * (wide ? 0.84 : 0.8), cy: H + 34, fan: -PI / 2 - 0.22, leafScale: 1, salt: 12, width: 5 }
                  : { floor: true, cx: W * (wide ? 0.16 : 0.16), cy: H + 40, fan: -PI / 2 + 0.26, leafScale: 1.45, salt: 11, width: 8 };
    }
    if (near) {
      return wide ? { x: W + 10, y: -30, baseAngle: 2.58, length: 290, width: 7, leafScale: 1, salt: 12, box: [0.3 * W, -0.02 * H, 1.05 * W, 0.86 * H] }
                  : { x: W - 10, y: -20, baseAngle: 2.4, length: 270, width: 6, leafScale: 1, salt: 12, box: [0.06 * W, 0.02 * H, 1.06 * W, 0.56 * H] };
    }
    return wide ? { x: -40, y: -40, baseAngle: 0.66, length: 350, width: 11, leafScale: 1.8, salt: 11, box: [-0.08 * W, -0.06 * H, 0.64 * W, 0.98 * H] }
                : { x: -40, y: -30, baseAngle: 0.95, length: 340, width: 11, leafScale: 1.8, salt: 11, box: [-0.14 * W, -0.04 * H, 0.84 * W, 0.74 * H] };
  }

  function typed(limbs) {
    var n = limbs.length, st = {
      n: n, lp: new Int16Array(n), la: new Float32Array(n), lang: new Float32Array(n), llen: new Float32Array(n),
      lw: new Float32Array(n), lbow: new Float32Array(n), lph: new Float32Array(n), ld: new Uint8Array(n), curves: new Float32Array(n * 6)
    };
    for (var i = 0; i < n; i++) {
      var l = limbs[i];
      st.lp[i] = l.parent; st.la[i] = l.att; st.lang[i] = l.angle; st.llen[i] = l.length; st.lw[i] = l.width; st.lbow[i] = l.bow; st.lph[i] = l.phase; st.ld[i] = l.depth;
    }
    return st;
  }
  /* The trunk runs back out of the frame, however the fit moved its root. */
  function stub(st, W, H) {
    var x = st.ox, y = st.oy, a = st.baseAngle + PI, guard = 0;
    while (x > -220 && x < W + 220 && y > -220 && y < H + 220 && guard++ < 60) { x += Math.cos(a) * 30; y += Math.sin(a) * 30; }
    st.stub = [x, y];
  }
  function bucketLimbs(st) {
    var by = {}, MIN_TWIG = 1.5;
    for (var i = 0; i < st.n; i++) { var w = Math.round(Math.max(st.lw[i], MIN_TWIG) * 2) / 2; (by[w] || (by[w] = [])).push(i); }
    st.buckets = Object.keys(by).map(Number).sort(function (a, b) { return b - a; }).map(function (w) { return { w: w, ids: by[w] }; });
  }

  function grow(pl, layer, W, H) {
    var spec = specFor(layer, pl, W, H);
    var seed = (pl.index + 1) * 7919 + spec.salt * 104729 + (pl.seed || 0);
    if (pl.crown) return growCrown(pl, spec, seed, W, H);
    var r = prng(seed);
    function between(lo, hi) { return lo + (hi - lo) * r(); }
    var maxDepth = pl.depth, limbs = [];
    (function g(parent, att, angle, length, width, depth) {
      var index = limbs.length;
      limbs.push({ parent: parent, att: att, angle: angle, length: length, width: width, bow: between(-0.22, 0.22) * length, phase: r() * TAU, depth: depth });
      if (depth >= maxDepth) return;
      var n = depth < 2 ? (r() < 0.6 ? 3 : 2) : (r() < 0.75 ? 2 : 1);
      for (var c = 0; c < n; c++) {
        var ca = between(0.4, 0.95), cg = between(-pl.spread, pl.spread), cl = length * between(pl.child[0], pl.child[1]);
        g(index, ca, cg, cl, width * 0.62, depth + 1);
      }
    })(-1, 0, 0, spec.length, spec.width, 0);

    var st = typed(limbs);
    st.plant = pl; st.weep = pl.weep; st.ox = spec.x; st.oy = spec.y; st.baseAngle = spec.baseAngle; st.leafScale = spec.leafScale;

    /* Fit the still skeleton's outer limbs to the box: one uniform scale and
       a shift, by the 3rd–97th percentile so a stray twig cannot decide it. */
    poseLimbs(st, 0, 0, null);
    var xs = [], ys = [], i, C = st.curves;
    for (i = 0; i < st.n; i++) {
      if (st.ld[i] < Math.max(1, maxDepth - 2)) continue;
      var q = i * 6;
      xs.push(0.25 * C[q] + 0.5 * C[q + 2] + 0.25 * C[q + 4], C[q + 4]);
      ys.push(0.25 * C[q + 1] + 0.5 * C[q + 3] + 0.25 * C[q + 5], C[q + 5]);
    }
    var num = function (a, b) { return a - b; }; xs.sort(num); ys.sort(num);
    var pc = function (v, f) { return v[clamp(Math.floor(f * (v.length - 1)), 0, v.length - 1)]; };
    var bx0 = pc(xs, 0.03), bx1 = pc(xs, 0.97), by0 = pc(ys, 0.03), by1 = pc(ys, 0.97), B = spec.box;
    var k = Math.min((B[2] - B[0]) / Math.max(1, bx1 - bx0), (B[3] - B[1]) / Math.max(1, by1 - by0));
    var rootK = Math.sqrt(k);
    for (i = 0; i < st.n; i++) { st.llen[i] *= k; st.lbow[i] *= k; st.lw[i] *= rootK; }
    st.ox = spec.x * k + (B[0] + B[2]) / 2 - (bx0 + bx1) / 2 * k;
    st.oy = spec.y * k + (B[1] + B[3]) / 2 - (by0 + by1) / 2 * k;
    stub(st, W, H); bucketLimbs(st);

    /* Leaves, on the fitted limbs. */
    if (pl.bloom) poseLimbs(st, 0, 0, null);
    var lr = prng(seed * 40503 + 977), scale = spec.leafScale, leaves = [];
    function lb(lo, hi) { return lo + (hi - lo) * lr(); }
    var even = !!EVEN[pl.leaf];
    function make(limb, along, angle) {
      var d = lb(pl.droop[0], pl.droop[1]), length = lb(pl.size[0], pl.size[1]) * scale, aspect = lb(pl.aspect[0], pl.aspect[1]), turn = lb(0.4, 1);
      leaves.push({ limb: limb, along: along, angle: angle, droop: d, len: length, sy: (even ? length : length * aspect) * turn,
                    phase: lr() * TAU, keep: lr(), kind: 0 });
    }
    var step = pl.spacing * scale;
    for (i = 0; i < st.n; i++) {
      var length = st.llen[i], depth = st.ld[i], along, side, n, j;
      if (depth < Math.max(1, maxDepth - 3)) continue;
      if (pl.arr === "alternate" || pl.arr === "opposite") {
        side = lr() < 0.5 ? 1 : -1; along = 0.22;
        while (along < 0.97) {
          if (pl.arr === "opposite") { var sp = lb(0.7, 1.1); make(i, along, sp); make(i, along, -sp); }  /* a pair mirrors itself */
          else { make(i, along, side * lb(0.55, 1.05)); side = -side; }
          along += step / length * lb(0.85, 1.15);
        }
      } else if (pl.arr === "spur") {
        along = 0.25;
        while (along < 0.97) {
          n = 3 + Math.floor(lr() * 3); side = lr() < 0.5 ? 1 : -1;
          for (j = 0; j < n; j++) make(i, along, side * 0.9 + (j / Math.max(1, n - 1) - 0.5) * 1.5);
          along += step / length * lb(0.8, 1.2);
        }
      }
      if (depth === maxDepth) {
        var tips = pl.arr === "tips";
        n = tips ? 4 + Math.floor(lr() * 3) : pl.arr === "spur" ? 0 : 2 + Math.floor(lr() * 2);
        for (j = 0; j < n; j++) make(i, lb(0.9, 1), (j / Math.max(1, n - 1) - 0.5) * (tips ? 1.9 : 1.2));
        if (tips) { along = 0.62; while (along < 0.9) { side = lr() < 0.5 ? 1 : -1; make(i, along, side * lb(0.6, 1.1)); along += step / length; } }
      }
    }
    /* Wisteria flowers hang from the vine itself, straight down. */
    if (pl.hang) {
      for (i = 0; i < st.n; i++) {
        if (st.ld[i] < 2) continue;
        var at = 0.3;
        while (at < 0.98) {
          if (lr() < pl.hang.chance) {
            var hl = lb(pl.hang.size[0], pl.hang.size[1]) * scale;
            leaves.push({ limb: i, along: at, angle: 0, droop: 0, len: hl, sy: hl * lb(0.9, 1.15), phase: lr() * TAU, keep: lr() * 0.9, kind: 1 });
          }
          at += pl.hang.gap * scale / st.llen[i] * lb(0.8, 1.3);
        }
      }
    }
    /* Flowers open near the ends of the twigs, each with room of its own. */
    if (pl.bloom) {
      var held = [];
      for (i = st.n - 1; i >= 0; i--) {
        if (st.ld[i] < maxDepth - 1 || lr() > pl.bloom.chance) continue;
        var fl = lb(pl.bloom.size[0], pl.bloom.size[1]) * scale, ft = lb(0.75, 1), fu = 1 - ft, fq = i * 6;
        var fx = fu * fu * C[fq] + 2 * fu * ft * C[fq + 2] + ft * ft * C[fq + 4], fy = fu * fu * C[fq + 1] + 2 * fu * ft * C[fq + 3] + ft * ft * C[fq + 5];
        if (held.some(function (h) { var dx = h[0] - fx, dy = h[1] - fy, far = (h[2] + fl) * 1.02; return dx * dx + dy * dy < far * far; })) continue;
        held.push([fx, fy, fl]);
        leaves.push({ limb: i, along: ft, angle: lr() * TAU, droop: 0, len: fl, sy: fl * lb(0.74, 1), phase: lr() * TAU, keep: lr() * 0.5, kind: 2 });
      }
    }
    /* Thinning is nested: each leaf carries one fixed draw, and a sparser
       canopy is a subset of a denser one. Sorted, so a frame can stop early. */
    leaves.sort(function (a, b) { return a.keep - b.keep; });
    var m = leaves.length;
    st.m = m; st.fLimb = new Int16Array(m); st.fAlong = new Float32Array(m); st.fAngle = new Float32Array(m); st.fDroop = new Float32Array(m);
    st.fLen = new Float32Array(m); st.fSy = new Float32Array(m); st.fPhase = new Float32Array(m); st.fKeep = new Float32Array(m); st.fKind = new Uint8Array(m);
    st.cen = new Float32Array(Math.max(2, m * 2));
    for (i = 0; i < m; i++) {
      var f = leaves[i];
      st.fLimb[i] = f.limb; st.fAlong[i] = f.along; st.fAngle[i] = f.angle; st.fDroop[i] = f.droop; st.fLen[i] = f.len; st.fSy[i] = f.sy; st.fPhase[i] = f.phase; st.fKeep[i] = f.keep; st.fKind[i] = f.kind;
    }
    spotsFor(st, seed, Math.max(1, Math.floor(m * 0.3)), scale);
    return st;
  }

  /* Palm, fern, monstera: everything radiates from one crown. */
  function growCrown(pl, spec, seed, W, H) {
    var r = prng(seed), cfg = pl.crown, scale = spec.leafScale, limb, cx, cy;
    function between(lo, hi) { return lo + (hi - lo) * r(); }
    if (spec.floor) {
      cx = spec.cx; cy = spec.cy;
      limb = { parent: -1, att: 0, angle: 0, length: 120, width: spec.width, bow: 0, phase: r() * TAU, depth: 0 };
    } else if (cfg.basket) {
      cx = spec.box[0] + 0.56 * (spec.box[2] - spec.box[0]); cy = spec.box[1] + 0.36 * (spec.box[3] - spec.box[1]);
      limb = { parent: -1, att: 0, angle: 0, length: cy + 90, width: 1.3, bow: 0, phase: r() * TAU, depth: 0 };
    } else {
      cx = spec.box[0] + 0.62 * (spec.box[2] - spec.box[0]); cy = spec.box[1] + 0.32 * (spec.box[3] - spec.box[1]);
      limb = { parent: -1, att: 0, angle: 0, length: spec.length * 0.7, width: spec.width, bow: between(-0.22, 0.22) * spec.length * 0.7, phase: r() * TAU, depth: 0 };
    }
    var st = typed([limb]);
    st.plant = pl; st.weep = 0; st.leafScale = scale; st.m = 0;
    if (spec.floor) { st.baseAngle = -PI / 2; st.ox = cx; st.oy = cy + 120; }
    else if (cfg.basket) { st.baseAngle = PI / 2; st.ox = cx; st.oy = -90; }
    else { st.baseAngle = spec.baseAngle; st.ox = cx - Math.cos(spec.baseAngle) * limb.length; st.oy = cy - Math.sin(spec.baseAngle) * limb.length; }
    stub(st, W, H); bucketLimbs(st);
    var n = cfg.count[0] + Math.floor(r() * (cfg.count[1] - cfg.count[0] + 1)), fr = [];
    for (var f = 0; f < n; f++) {
      var ang = spec.floor ? spec.fan + ((f + 0.5) / n - 0.5) * 2.1 + between(-0.12, 0.12) : f / n * TAU + between(-0.15, 0.15);
      fr.push({ ang: ang, len: between(pl.size[0], pl.size[1]) * scale * 2, sag: between(pl.droop[0], pl.droop[1]),
                turn: between(spec.floor ? 0.72 : 0.4, 1), phase: r() * TAU, keep: r(),
                blade: cfg.blade ? between(cfg.blade[0], cfg.blade[1]) * scale : 0 });
    }
    fr.sort(function (a, b) { return a.keep - b.keep; });
    st.crown = { cfg: cfg, n: n, fr: fr };
    st.cen = new Float32Array(n * 2); st.Q = new Float32Array(n * 4);
    spotsFor(st, seed, n, scale);
    return st;
  }

  /* Sun spots belong to leaves: each is hung on one leaf at a fixed offset
     and moves with it. */
  function spotsFor(st, seed, pool, scale) {
    var g = prng(seed * 31 + 7), spots = [];
    for (var i = 0; i < 150; i++) {
      spots.push({ leaf: Math.min(pool - 1, Math.floor(g() * pool)), x: (g() * 32 - 16) * scale, y: (g() * 32 - 16) * scale, radius: 6 + g() * 8, alpha: 0.5 + g() * 0.45, t: 0.22 + g() * 0.7 });
    }
    st.spots = spots;
  }

  /* ======================= the scene ======================= */
  /* Only the plants change from word to word. The rest is the original design as
     it opens: cream paper, ink shadows, an open sky. */
  function anyOf(a) { return a[Math.floor(Math.random() * a.length)]; }
  /* The near tree is dealt like a card from a shuffled pack, so every plant
     has its turn before one comes back. The rest is left to chance. */
  function dealScene(pack) {
    if (!pack.length) {
      PLANTS.forEach(function (p) { pack.push(p.id); });
      for (var i = pack.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = pack[i]; pack[i] = pack[j]; pack[j] = t; }
      if (scene && pack[pack.length - 1] === scene.near) pack.unshift(pack.pop());
    }
    var s = { near: pack.pop() };
    s.far = anyOf(PLANTS.filter(function (p) { return p.id !== s.near && !(scene && p.id === scene.far); })).id;
    return s;
  }
  function goodScene(s) { return !!(s && PLANT[s.near] && PLANT[s.far]); }
  var scene = null;

  var WALL = [247, 243, 234], INK = [60, 55, 49], SUN = { x: 0, y: 22 };   /* plain white light from above, so the paper keeps its own colour */
  function css3(c) { return "rgb(" + Math.round(c[0]) + "," + Math.round(c[1]) + "," + Math.round(c[2]) + ")"; }

  /* ======================= the layers ======================= */
  var reduce = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  var BLEED = 72, vw = 0, vh = 0, U = 1, W = 390, H = 844;
  var shadeHost = D.getElementById("shade");
  function makeLayer(name, res, fps) {
    var canvas = D.createElement("canvas"); shadeHost.appendChild(canvas);
    return { name: name, canvas: canvas, ctx: canvas.getContext("2d"), res: res, fps: fps, S: 1, cw: 0, ch: 0,
             stand: null, plantId: null, want: null, fade: reduce ? 1 : 0, time: name === "far" ? 17 : 0, last: -1e9,
             white: D.createElement("canvas"), atlas: D.createElement("canvas"), cells: null, inkKey: "", ink: INK,
             shownOpacity: -1, shownBlur: -1, dirty: true, cand: -1, candAt: null };
  }
  /* Neither layer is drawn at the display's density. Both are blurred, so a
     layer only needs pixels about as fine as its own blur: the softer it is,
     the smaller its canvas (sizeLayer). */
  var far = makeLayer("far", 0.4, 15), near = makeLayer("near", 0.7, 30), layers = [far, near];
  var governor = 1;

  var cur = { density: 0.6, spots: 48, amp: 1.15, rate: 0.7, gusty: 0.2, presN: 0.28, presF: 0.15, blurN: 4.2, blurF: 12,
              sx: 18, sy: 10, sit: 0, spotSize: 1 };
  var tgt = {};
  var cache = {};

  function measureView() {
    vw = Math.max(200, window.innerWidth || root.clientWidth); vh = Math.max(200, window.innerHeight || root.clientHeight);
    U = clamp(Math.min(vw, vh) / 520, 1, 1.7);
    W = vw / U; H = vh / U;
    air = null; airOn = false; airCalm = 0;
    layers.forEach(function (L) { sizeLayer(L, L.res); });
  }

  /* A canvas is laid out at its own pixel size and scaled up by a transform,
     so its blur is computed on the small surface, not the screen's. */
  function sizeLayer(L, res) {
    L.res = res; L.S = U * res; L.cw = Math.ceil((vw + BLEED * 2) * res); L.ch = Math.ceil((vh + BLEED * 2) * res);
    L.canvas.width = L.cw; L.canvas.height = L.ch;
    L.canvas.style.width = L.cw + "px"; L.canvas.style.height = L.ch + "px";
    L.canvas.style.left = L.canvas.style.top = -BLEED + "px";
    L.canvas.style.transform = "scale(" + (1 / res) + ")";
    L.shownBlur = -1; L.dirty = true;
    if (L.stand) buildAtlas(L);
  }
  function resFor(L, sigma) {
    var r = L === near ? clamp(1.15 / sigma, 0.34, 0.7) : clamp(1.15 / sigma, 0.2, 0.4);
    return Math.max(0.2, Math.round(r * governor * 20) / 20);
  }
  /* Sharper is taken at once; coarser waits until the blur has grown to hide it. */
  function fitRes() {
    layers.forEach(function (L) {
      var isNear = L === near, c = isNear ? cur.blurN : cur.blurF, t = isNear ? tgt.blurN : tgt.blurF, want = resFor(L, t);
      if (want > L.res + 0.01 || (want < L.res - 0.01 && c >= t * 0.92)) sizeLayer(L, want);
    });
  }
  function standFor(L, id) {
    var key = id + "|" + L.name + "|" + Math.round(W / 8) + "|" + Math.round(H / 8);
    if (!cache[key]) {
      var keys = Object.keys(cache); if (keys.length > 14) delete cache[keys[0]];
      cache[key] = grow(PLANT[id], L.name, W, H);
    }
    return cache[key];
  }
  function setStand(L, id) { L.stand = standFor(L, id); L.plantId = id; L.cand = -1; buildAtlas(L); L.dirty = true; }

  /* ---- sprites: each silhouette drawn once, small, and stamped ---- */
  function buildAtlas(L) {
    var st = L.stand, pl = st.plant, S = L.S, ls = st.leafScale, defs = [];
    function add(key, draw, psx, psy) { var b = measure(key, draw); defs.push({ b: b, draw: draw, psx: clamp(psx, 4, 150), psy: clamp(psy, 4, 150) }); }
    if (st.crown) {
      var cfg = st.crown.cfg, big = pl.size[1] * ls * 2;
      if (cfg.mode === "frond") add("pinna", SHAPES.pinna, big * cfg.reach * S * 1.05, cfg.half * ls * S * 2.2);
      else { var bp = cfg.blade[1] * ls * S * 1.05; var bs = cfg.shape || "monstera"; add(bs, SHAPES[bs], bp, bp); }
      if (cfg.basket) add("basket", SHAPES.basket, 21 * ls * S, 21 * ls * S); else add("dot", SHAPES.dot, 4, 4);
    } else {
      var su = stemOf(pl), ps = pl.size[1] * ls * S * 1.08;
      add(pl.leaf + "|" + su.toFixed(3), leafDrawer(pl.leaf, su), ps, ps);
      if (pl.hang) { var hp = pl.hang.size[1] * ls * S * 1.08; add("raceme", SHAPES.raceme, hp, hp); }
      else if (pl.bloom) { var fp = pl.bloom.size[1] * ls * S * 1.08; add(pl.bloom.kind, SHAPES[pl.bloom.kind], fp, fp); } else add("dot", SHAPES.dot, 4, 4);
    }
    add("spot", SHAPES.spot, 16 * S, 16 * S);
    var x = 2, h = 0, i, d;
    for (i = 0; i < defs.length; i++) {
      d = defs[i]; d.w = Math.ceil((d.b[2] - d.b[0]) * d.psx) + 2; d.h = Math.ceil((d.b[3] - d.b[1]) * d.psy) + 2; d.x = x; x += d.w + 3; if (d.h > h) h = d.h;
    }
    var a = L.white; a.width = x + 2; a.height = h + 4;
    var c = a.getContext("2d"); c.fillStyle = "#fff";
    L.cells = defs.map(function (d) {
      c.save(); c.beginPath(); c.rect(d.x, 2, d.w, d.h); c.clip();
      c.setTransform(d.psx, 0, 0, d.psy, d.x + 1 - d.b[0] * d.psx, 3 - d.b[1] * d.psy);
      c.fillStyle = "#fff"; d.draw(c); c.restore();
      /* source rect, and the unit rect it lands on */
      return { sx: d.x, sy: 2, sw: d.w, sh: d.h, ux: d.b[0] - 1 / d.psx, uy: d.b[1] - 1 / d.psy, uw: d.w / d.psx, uh: d.h / d.psy };
    });
    L.atlas.width = a.width; L.atlas.height = a.height; L.inkKey = "";
  }
  function tintAtlas(L) {
    var key = css3(L.ink); if (key === L.inkKey) return;
    var c = L.atlas.getContext("2d");
    c.globalCompositeOperation = "copy"; c.drawImage(L.white, 0, 0);
    c.globalCompositeOperation = "source-in"; c.fillStyle = key; c.fillRect(0, 0, L.atlas.width, L.atlas.height);
    L.inkKey = key;
  }

  /* ---- the wind ---- */
  /* The air is a small fluid of its own: a coarse grid of moving air that
     carries itself along, spreads, curls back on either side of wherever it
     was pushed, and slows over a few seconds. A drag only stirs the air;
     nothing takes hold of a leaf. Each limb and leaf feels the air where it
     hangs and answers through a spring, so it leans, sways past, and comes
     home, after the stroke has gone by. */
  var clockT = 0, WX = 0, WY = 0, VREF = 600, AOX = 0, AOY = 0, SDT = 0, windNow = false;
  var air = null, stirs = [], airOn = false, airCalm = 0, airAcc = 0, airPeak = 0;
  function airGrid() {
    var M = 110, cs = Math.max(28, Math.sqrt((W + 2 * M) * (H + 2 * M) / 900));
    var nx = Math.ceil((W + 2 * M) / cs) + 1, ny = Math.ceil((H + 2 * M) / cs) + 1, n = nx * ny;
    air = { nx: nx, ny: ny, cs: cs, x0: -M, y0: -M, u: new Float32Array(n), v: new Float32Array(n),
            u2: new Float32Array(n), v2: new Float32Array(n), p: new Float32Array(n), dv: new Float32Array(n) };
    airOn = false; airCalm = 0; airPeak = 0;
  }
  /* the air at a point of the layer being drawn (bilinear, into WX, WY) */
  function airAt(px, py) {
    var A = air, nx = A.nx, gx = (px + AOX - A.x0) / A.cs, gy = (py + AOY - A.y0) / A.cs;
    if (gx < 0) gx = 0; else if (gx > nx - 1.001) gx = nx - 1.001;
    if (gy < 0) gy = 0; else if (gy > A.ny - 1.001) gy = A.ny - 1.001;
    var i = gx | 0, j = gy | 0, fx = gx - i, fy = gy - j, k = j * nx + i, u = A.u, v = A.v;
    var a = (1 - fx) * (1 - fy), b = fx * (1 - fy), c = (1 - fx) * fy, d = fx * fy;
    WX = u[k] * a + u[k + 1] * b + u[k + nx] * c + u[k + nx + 1] * d;
    WY = v[k] * a + v[k + 1] * b + v[k + nx] * c + v[k + nx + 1] * d;
  }
  /* how hard that air pushes across something pointing along a; softened, so
     a hard wind bends things far but never round */
  function across(px, py, a) {
    airAt(px, py);
    var c = (WY * Math.cos(a) - WX * Math.sin(a)) / VREF;
    return c / (1 + 0.4 * Math.abs(c));
  }
  function airSpeed() { var s = Math.sqrt(WX * WX + WY * WY) / VREF; return s / (1 + 0.5 * s); }
  /* a lean that lags its wind: stiffness k, damping c, one step of SDT */
  function spring(x, v, i, target, k, c) { v[i] += ((target - x[i]) * k - v[i] * c) * SDT; x[i] += v[i] * SDT; return x[i]; }
  function samp(F, nx, ny, gx, gy) {
    if (gx < 0 || gy < 0 || gx > nx - 1 || gy > ny - 1) return 0;   /* still air beyond the edge */
    var i = gx | 0, j = gy | 0; if (i > nx - 2) i = nx - 2; if (j > ny - 2) j = ny - 2;
    var fx = gx - i, fy = gy - j, k = j * nx + i;
    return (F[k] * (1 - fx) + F[k + 1] * fx) * (1 - fy) + (F[k + nx] * (1 - fx) + F[k + nx + 1] * fx) * fy;
  }
  function airStep(dt) {
    var A = air, nx = A.nx, ny = A.ny, cs = A.cs, u = A.u, v = A.v, u2 = A.u2, v2 = A.v2, p = A.p, dv = A.dv, i, j, k, s, q;
    /* 1. the finger's strokes, laid in as moving air along the whole path */
    var R = Math.max(46, cs * 1.5), R2 = R * R, reach = Math.ceil(R * 1.8 / cs);
    for (s = 0; s < stirs.length; s++) {
      var st = stirs[s], ex = st[2] - st[0], ey = st[3] - st[1], steps = Math.max(1, Math.ceil(Math.sqrt(ex * ex + ey * ey) / (cs * 0.5)));
      for (q = 1; q <= steps; q++) {
        var cx = st[0] + ex * q / steps, cy = st[1] + ey * q / steps, gi = Math.round((cx - A.x0) / cs), gj = Math.round((cy - A.y0) / cs);
        for (j = Math.max(0, gj - reach); j <= Math.min(ny - 1, gj + reach); j++) for (i = Math.max(0, gi - reach); i <= Math.min(nx - 1, gi + reach); i++) {
          var dx = A.x0 + i * cs - cx, dy = A.y0 + j * cs - cy, w = 0.45 * Math.exp(-(dx * dx + dy * dy) / R2);
          if (w < 0.01) continue;
          k = j * nx + i; u[k] += (st[4] - u[k]) * w; v[k] += (st[5] - v[k]) * w;
        }
      }
    }
    stirs.length = 0;
    /* 2. the air carries itself along, losing a little to the room */
    var h = dt / cs, keep = Math.exp(-dt / 2);
    for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) {
      k = j * nx + i; var bx = i - u[k] * h, by = j - v[k] * h;
      u2[k] = samp(u, nx, ny, bx, by) * keep; v2[k] = samp(v, nx, ny, bx, by) * keep;
    }
    /* 3. and spreads, like anything poured */
    var nu = Math.min(0.4, dt * 4);
    for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) {
      k = j * nx + i;
      var su = (i > 0 ? u2[k - 1] : 0) + (i < nx - 1 ? u2[k + 1] : 0) + (j > 0 ? u2[k - nx] : 0) + (j < ny - 1 ? u2[k + nx] : 0);
      var sv = (i > 0 ? v2[k - 1] : 0) + (i < nx - 1 ? v2[k + 1] : 0) + (j > 0 ? v2[k - nx] : 0) + (j < ny - 1 ? v2[k + nx] : 0);
      u[k] = u2[k] + nu * (su * 0.25 - u2[k]); v[k] = v2[k] + nu * (sv * 0.25 - v2[k]);
    }
    /* 4. air can't pile up or thin out, so a push turns into a stream with
          the air curling back round on either side of it */
    for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) {
      k = j * nx + i;
      dv[k] = 0.5 * ((i < nx - 1 ? u[k + 1] : 0) - (i > 0 ? u[k - 1] : 0) + (j < ny - 1 ? v[k + nx] : 0) - (j > 0 ? v[k - nx] : 0));
    }
    for (q = 0; q < 14; q++) for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) {
      k = j * nx + i;
      p[k] = ((i > 0 ? p[k - 1] : 0) + (i < nx - 1 ? p[k + 1] : 0) + (j > 0 ? p[k - nx] : 0) + (j < ny - 1 ? p[k + nx] : 0) - dv[k]) * 0.25;
    }
    var peak = 0, m;
    for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) {
      k = j * nx + i;
      u[k] -= 0.5 * ((i < nx - 1 ? p[k + 1] : 0) - (i > 0 ? p[k - 1] : 0));
      v[k] -= 0.5 * ((j < ny - 1 ? p[k + nx] : 0) - (j > 0 ? p[k - nx] : 0));
      m = u[k] * u[k] + v[k] * v[k]; if (m > peak) peak = m;
    }
    airPeak = Math.sqrt(peak);
  }
  /* Run the air at about 40 steps a second while it moves; once it has all
     but stopped, let it go still, and give the springs a moment to come home. */
  function airTick(dt) {
    if (airOn) {
      airAcc += dt;
      if (airAcc >= 0.025) {
        airStep(Math.min(airAcc, 0.06)); airAcc = 0;
        if (airPeak < 8 && !stirs.length && !(press && press.dragged)) {
          airOn = false; airCalm = 2.5; air.u.fill(0); air.v.fill(0); air.p.fill(0);
        }
        /* a hard enough wind takes a leaf with it */
        if (airPeak > 420 && !fall && !reduce) fallDue = Math.min(fallDue || 1e9, clockT + 0.5);
      }
    } else if (airCalm > 0) airCalm -= dt;
    if (fall) {
      /* a falling leaf rides whatever air it is in */
      var fvx = 0, fvy = 0;
      if (airOn && fall.px !== undefined) { AOX = AOY = 0; airAt(fall.px, fall.py); fvx = WX * 0.9; fvy = WY * 0.65; }
      var fk = Math.min(1, dt * 1.8);
      fall.vx += (fvx - fall.vx) * fk; fall.vy += (fvy - fall.vy) * fk;
      fall.wx += fall.vx * dt; fall.wy += fall.vy * dt;
    }
  }
  function breath(t) { return Math.sin(t * 0.31) * Math.sin(t * 0.17 + 2) + 0.5 * Math.sin(t * 0.071 + 0.6); }

  /* ---- one frame of one layer ---- */
  var fall = null, fallDue = 0;
  function drawLayer(L) {
    var ctx = L.ctx, st = L.stand, S = L.S, res = L.res;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, L.cw, L.ch);
    L.dirty = false;
    if (!st) return;
    var isNear = L === near, depthK = isNear ? 1 : 1.7;
    var ox = (BLEED + cur.sx * depthK * U) * res, oy = (BLEED + cur.sy * depthK * U) * res;
    var time = L.time;
    windNow = !!air && (airOn || airCalm > 0);
    AOX = isNear ? 0 : cur.sx * 0.7; AOY = isNear ? 0 : cur.sy * 0.7;   /* the far layer sits further over; the air is the near layer's */
    SDT = Math.min(0.067, L.dt || 0);
    var amp = reduce ? 0 : cur.amp * (isNear ? 1 : 0.7) * (1 + cur.gusty * breath(time * 0.9 + (isNear ? 0 : 5)));
    if (amp < 0) amp = 0;
    tintAtlas(L);
    poseLimbs(st, time, amp, windNow);
    var C = st.curves, i, j, q, b, ids, cells = L.cells, atlas = L.atlas, cell, c2;

    ctx.setTransform(S, 0, 0, S, ox, oy);
    ctx.strokeStyle = L.inkKey; ctx.lineCap = "round";
    for (b = 0; b < st.buckets.length; b++) {
      ids = st.buckets[b].ids; ctx.lineWidth = st.buckets[b].w; ctx.beginPath();
      for (i = 0; i < ids.length; i++) { q = ids[i] * 6; ctx.moveTo(C[q], C[q + 1]); ctx.quadraticCurveTo(C[q + 2], C[q + 3], C[q + 4], C[q + 5]); }
      if (b === 0) { ctx.moveTo(st.stub[0], st.stub[1]); ctx.lineTo(C[0], C[1]); }
      ctx.stroke();
    }

    var cen = st.cen, shown = 0, dens = cur.density, co, si, a, px, py, len, sy, grow, t, u, tx, ty;
    if (st.crown) shown = drawCrown(L, ctx, st, time, amp, ox, oy);
    else {
      var fLimb = st.fLimb, fAlong = st.fAlong, fAngle = st.fAngle, fDroop = st.fDroop, fLen = st.fLen, fSy = st.fSy, fPhase = st.fPhase, fKeep = st.fKeep, fKind = st.fKind, ld = st.ld;
      var open = null, m = st.m, pl = st.plant, off = BASE[pl.leaf] + stemOf(pl), cand = L.cand, fwa, fwv;
      if (windNow) { fwa = st.fwa || (st.fwa = new Float32Array(m)); fwv = st.fwv || (st.fwv = new Float32Array(m)); }
      cell = cells[0]; c2 = cells[1];
      for (j = 0; j < m; j++) {
        var keep = fKeep[j]; if (keep >= dens) break;
        grow = (dens - keep) * 22; if (grow > 1) grow = 1;
        q = fLimb[j] * 6; t = fAlong[j]; u = 1 - t;
        px = u * u * C[q] + 2 * u * t * C[q + 2] + t * t * C[q + 4];
        py = u * u * C[q + 1] + 2 * u * t * C[q + 3] + t * t * C[q + 5];
        if (fKind[j] === 2) {
          a = fAngle[j] + amp * 0.05 * Math.sin(time * 1.4 + fPhase[j]);
          if (windNow) a += spring(fwa, fwv, j, across(px, py, a) * 0.12, 50, 4.5);
          (open || (open = [])).push(a, px, py, fLen[j] * (0.35 + 0.65 * grow), fSy[j] * (0.35 + 0.65 * grow), grow);
          cen[j * 2] = px; cen[j * 2 + 1] = py; if (j === cand) L.cand = -1;
          continue;
        }
        if (fKind[j] === 1) {
          a = PI / 2 + amp * 0.07 * Math.sin(time * 1.25 + fPhase[j]) + amp * 0.03 * Math.sin(time * 2.9 + fPhase[j] * 1.7);
          if (windNow) a += spring(fwa, fwv, j, across(px, py, a) * 0.16, 36, 3.6) + airSpeed() * 0.08 * Math.sin(clockT * 6.1 + fPhase[j] * 3);
        } else {
          tx = 2 * u * (C[q + 2] - C[q]) + 2 * t * (C[q + 4] - C[q + 2]);
          ty = 2 * u * (C[q + 3] - C[q + 1]) + 2 * t * (C[q + 5] - C[q + 3]);
          a = Math.atan2(ty, tx) + fAngle[j];
          a += fDroop[j] * Math.cos(a);
          if (amp > 0) a += amp * (1 + (ld[fLimb[j]] + 2) * 0.15) * 0.07 * Math.sin(time * 2.2 + fPhase[j]);
          if (windNow) a += spring(fwa, fwv, j, across(px, py, a) * 0.2, 80, 5) + airSpeed() * 0.14 * Math.sin(clockT * 8.3 + fPhase[j] * 3);
        }
        co = Math.cos(a); si = Math.sin(a);
        len = fLen[j] * (0.35 + 0.65 * grow); sy = fSy[j] * (0.35 + 0.65 * grow);
        if (grow < 1) ctx.globalAlpha = grow;
        ctx.setTransform(co * len * S, si * len * S, -si * sy * S, co * sy * S, px * S + ox, py * S + oy);
        if (fKind[j] === 1) { ctx.drawImage(atlas, c2.sx, c2.sy, c2.sw, c2.sh, c2.ux, c2.uy, c2.uw, c2.uh); cen[j * 2] = px; cen[j * 2 + 1] = py + len; }
        else {
          ctx.drawImage(atlas, cell.sx, cell.sy, cell.sw, cell.sh, cell.ux + off, cell.uy, cell.uw, cell.uh);
          cen[j * 2] = px + off * len * co; cen[j * 2 + 1] = py + off * len * si;
          if (j === cand) L.candAt = [cen[j * 2], cen[j * 2 + 1], a, fLen[j], fSy[j]];
        }
        if (grow < 1) ctx.globalAlpha = 1;
      }
      shown = j;
      /* Flowers lie over the leaves. A petal is thin, so its shadow is paler,
         with a rim of light that keeps it apart from the leaves behind. */
      if (open) for (var pass = 0; pass < 2; pass++) {
        ctx.globalCompositeOperation = pass ? "source-over" : "destination-out";
        for (i = 0; i < open.length; i += 6) {
          var wide = pass ? 1 : 1.16; co = Math.cos(open[i]) * wide * S; si = Math.sin(open[i]) * wide * S;
          ctx.globalAlpha = open[i + 5] * (pass ? 0.86 : 1);
          ctx.setTransform(co * open[i + 3], si * open[i + 3], -si * open[i + 4], co * open[i + 4], open[i + 1] * S + ox, open[i + 2] * S + oy);
          ctx.drawImage(atlas, c2.sx, c2.sy, c2.sw, c2.sh, c2.ux, c2.uy, c2.uw, c2.uh);
        }
        ctx.globalAlpha = 1;
      }
    }
    L.shown = shown;

    /* One leaf lets go, now and then. */
    if (isNear && fall) {
      var ft = clockT - fall.t0, fy = fall.y + ft * 30 + 5 * Math.sin(ft * 3.1) + fall.wy, fx = fall.x + 24 * Math.sin(ft * 1.5 + fall.ph) + ft * fall.drift + fall.wx;
      fall.px = fx; fall.py = fy;
      var fa = fall.a + 0.9 * Math.sin(ft * 1.5 + fall.ph) + ft * 0.35, fal = Math.min(1, ft * 2.5);
      if (fy > H + 60 || ft > 26 || fx < -90 || fx > W + 90 || fy < -140) fall = null;
      else {
        co = Math.cos(fa); si = Math.sin(fa); sy = fall.sy * Math.cos(ft * 2.1 + fall.ph); cell = cells[0];
        ctx.globalAlpha = fal;
        ctx.setTransform(co * fall.len * S, si * fall.len * S, -si * sy * S, co * sy * S, fx * S + ox, fy * S + oy);
        ctx.drawImage(atlas, cell.sx, cell.sy, cell.sw, cell.sh, cell.ux, cell.uy, cell.uw, cell.uh);
        ctx.globalAlpha = 1;
      }
    }

    /* Sun spots: light let through, cut out of the leaves they hang on. */
    var ns = isNear ? cur.spots : 0;
    if (ns > 0.5 && shown > 0) {
      var sp = st.spots, cs = cells[2], whole = Math.floor(ns), rs = cur.spotSize, kx, ky;
      var fronds = st.crown && st.crown.cfg.mode === "frond", FQ = st.Q;
      if (st.crown && !fronds && ns > shown * 2) { ns = shown * 2; whole = Math.floor(ns); }   /* a broad leaf has room for one or two */
      ctx.globalCompositeOperation = "destination-out";
      for (i = 0; i < whole + 1 && i < sp.length; i++) {
        var s = sp[i], li = s.leaf % shown, al = s.alpha * (i < whole ? 1 : ns - whole);
        if (al <= 0.01) continue;
        ctx.globalAlpha = al;
        var rx = s.radius * 1.25 * rs * S, ry = s.radius * 0.95 * rs * S;
        if (fronds) {
          t = s.t; u = 1 - t; q = li * 4;
          kx = u * u * st.ccx + 2 * u * t * FQ[q] + t * t * FQ[q + 2] + s.x * 0.4; ky = u * u * st.ccy + 2 * u * t * FQ[q + 1] + t * t * FQ[q + 3] + s.y * 0.4;
        } else { kx = cen[li * 2] + s.x; ky = cen[li * 2 + 1] + s.y; }
        ctx.setTransform(rx * 0.8776, rx * 0.4794, -ry * 0.4794, ry * 0.8776, kx * S + ox, ky * S + oy);
        ctx.drawImage(atlas, cs.sx, cs.sy, cs.sw, cs.sh, cs.ux, cs.uy, cs.uw, cs.uh);
      }
      ctx.globalAlpha = 1;
    }
  }

  function drawCrown(L, ctx, st, time, amp, ox, oy) {
    var cr = st.crown, cfg = cr.cfg, C = st.curves, S = L.S, cells = L.cells, atlas = L.atlas, cell = cells[0], cen = st.cen;
    var cx = C[4], cy = C[5], n = Math.max(3, Math.round(cr.n * (0.45 + 0.55 * cur.density))), f, k;
    if (n > cr.n) n = cr.n;
    var lean = Math.atan2(C[5] - C[3], C[4] - C[2]) - st.baseAngle;
    ctx.lineWidth = cfg.midrib * (st.leafScale > 1 ? 1.3 : 1); ctx.beginPath();
    var Q = st.Q; st.ccx = cx; st.ccy = cy;
    if (windNow && !st.cwa) { st.cwa = new Float32Array(cr.n); st.cwv = new Float32Array(cr.n); st.bwa = new Float32Array(cr.n); st.bwv = new Float32Array(cr.n); st.csp = new Float32Array(cr.n); }
    for (f = 0; f < n; f++) {
      var fr = cr.fr[f], len = fr.len;
      var dir = fr.ang + lean + amp * 0.05 * Math.sin(time * 0.9 + fr.phase) + amp * 0.02 * Math.sin(time * 2.3 + fr.phase * 1.7);
      if (windNow) { var fm = len * 0.6; dir += spring(st.cwa, st.cwv, f, across(cx + Math.cos(dir) * fm, cy + Math.sin(dir) * fm, dir) * 0.16, 20, 2.7); st.csp[f] = airSpeed(); }
      var mx, my, ex, ey;
      if (cfg.mode === "blade") {
        mx = cx + Math.cos(dir) * len * 0.5 + Math.cos(dir + PI / 2) * len * 0.06; my = cy + Math.sin(dir) * len * 0.5 - len * 0.05;
        ex = cx + Math.cos(dir) * len; ey = cy + Math.sin(dir) * len + len * 0.1 * fr.sag;
      } else {
        var sag = cfg.sag[0] + fr.sag * cfg.sag[1];
        mx = cx + Math.cos(dir) * len * 0.55; my = cy + Math.sin(dir) * len * 0.55 - len * 0.08;
        ex = cx + Math.cos(dir) * len * 0.85; ey = cy + Math.sin(dir) * len * 0.85 + len * sag;
      }
      ctx.moveTo(cx, cy); ctx.quadraticCurveTo(mx, my, ex, ey);
      Q[f * 4] = mx; Q[f * 4 + 1] = my; Q[f * 4 + 2] = ex; Q[f * 4 + 3] = ey;
    }
    ctx.setTransform(S, 0, 0, S, ox, oy); ctx.stroke();
    for (f = 0; f < n; f++) {
      var r = cr.fr[f], mx2 = Q[f * 4], my2 = Q[f * 4 + 1], ex2 = Q[f * 4 + 2], ey2 = Q[f * 4 + 3], t, u, px, py, d, a, co, si;
      if (cfg.mode === "blade") {
        d = Math.cos(r.ang) >= 0 ? 0.62 + (r.turn - 0.86) * 1.6 : PI - 0.62 - (r.turn - 0.86) * 1.6;
        if (cfg.along) d = r.ang + (Math.cos(r.ang) >= 0 ? 1 : -1) * r.sag * 0.5;   /* the blade carries on the way its stalk points */
        a = d + amp * 0.045 * Math.sin(time * 1.1 + r.phase);
        if (windNow) a += spring(st.bwa, st.bwv, f, across(ex2, ey2, a) * 0.14, 36, 3.6) + airSpeed() * 0.06 * Math.sin(clockT * 6.7 + r.phase * 3);
        co = Math.cos(a); si = Math.sin(a);
        var bl = r.blade, bw = r.blade * r.turn, off = BASE[cfg.shape || "monstera"];
        ctx.setTransform(co * bl * S, si * bl * S, -si * bw * S, co * bw * S, ex2 * S + ox, ey2 * S + oy);
        ctx.drawImage(atlas, cell.sx, cell.sy, cell.sw, cell.sh, cell.ux + off, cell.uy, cell.uw, cell.uh);
        cen[f * 2] = ex2 + co * bl * 0.5; cen[f * 2 + 1] = ey2 + si * bl * 0.5;
        continue;
      }
      for (k = 0; k < cfg.pairs; k++) {
        t = 0.1 + k / cfg.pairs * 0.88; u = 1 - t;
        px = u * u * cx + 2 * u * t * mx2 + t * t * ex2; py = u * u * cy + 2 * u * t * my2 + t * t * ey2;
        d = Math.atan2(2 * u * (my2 - cy) + 2 * t * (ey2 - my2), 2 * u * (mx2 - cx) + 2 * t * (ex2 - mx2));
        var reach = r.len * cfg.reach * Math.sin(PI * (0.12 + t * 0.8)) * r.turn, fl = amp > 0 ? cfg.flutter * Math.sin(time * cfg.rate + k + r.phase) * amp : 0;
        if (windNow) fl += st.csp[f] * 0.16 * Math.sin(clockT * 7.9 + k * 1.3 + r.phase * 2);
        var half = cfg.half * (st.leafScale > 1 ? 1.4 : 1);
        for (var side = 1; side >= -1; side -= 2) {
          a = d + side * cfg.side; a += 0.35 * Math.cos(a); a += fl;
          co = Math.cos(a); si = Math.sin(a);
          ctx.setTransform(co * reach * S, si * reach * S, -si * half * S, co * half * S, px * S + ox, py * S + oy);
          ctx.drawImage(atlas, cell.sx, cell.sy, cell.sw, cell.sh, cell.ux, cell.uy, cell.uw, cell.uh);
        }
      }
      cen[f * 2] = 0.2025 * cx + 0.495 * mx2 + 0.3025 * ex2; cen[f * 2 + 1] = 0.2025 * cy + 0.495 * my2 + 0.3025 * ey2;
    }
    if (cfg.basket) {
      var bc = cells[1], bs = 21 * st.leafScale, la = lean;
      ctx.setTransform(Math.cos(la) * bs * S, Math.sin(la) * bs * S, -Math.sin(la) * bs * S, Math.cos(la) * bs * S, cx * S + ox, cy * S + oy);
      ctx.drawImage(atlas, bc.sx, bc.sy, bc.sw, bc.sh, bc.ux, bc.uy, bc.uw, bc.uh);
    }
    return n;
  }

  /* ======================= look: knobs → targets ======================= */
  var grainEl = D.getElementById("grain"), grainMade = false, booted = false;
  function applyLook(instant) {
    root.style.setProperty("--wall", css3(WALL));
    root.style.setProperty("--sun-x", "50.0%"); root.style.setProperty("--sun-y", "4.0%");
    var ub = Math.pow(U, 0.8);
    tgt.sx = SUN.x; tgt.sy = SUN.y; tgt.density = 0.6; tgt.spots = 48; tgt.spotSize = 1.08;
    tgt.presN = 0.318; tgt.presF = 0.1802;              /* how dark the near and the far shadow are */
    tgt.blurN = 2.4 * ub; tgt.blurF = 7 * ub;
    tgt.amp = 1.15; tgt.rate = 0.7; tgt.gusty = 0.2;    /* the breeze */
    if (booted) setGrain();
    layers.forEach(function (L) {
      var id = L === near ? scene.near : scene.far;
      if (L.plantId !== id) L.want = id;
    });
    if (instant || reduce) {
      for (var k in tgt) cur[k] = tgt[k];
      fitRes();
      layers.forEach(function (L) { if (L.want) { setStand(L, L.want); L.want = null; } L.fade = 1; L.dirty = true; });
    }
    wake();
  }

  /* ---- the paper: a small tile of specks and fibres, drawn once, laid under the light ---- */
  function setGrain() {
    if (grainMade) return; grainMade = true;
    var N = 384, c = D.createElement("canvas"); c.width = c.height = N;
    var x = c.getContext("2d"), r = prng(4997), i, a, b;
    var dark = "rgba(52,44,34,", light = "rgba(255,255,255,";
    for (i = 0; i < 3200; i++) { x.fillStyle = (r() < 0.6 ? dark : light) + (0.015 + r() * 0.045).toFixed(3) + ")"; a = 0.5 + r() * 1.3; x.fillRect(r() * N, r() * N, a, a); }
    for (i = 0; i < 14; i++) {
      var fx = r() * N, fy = r() * N, an = r() * TAU, l = 6 + r() * 10, bend = (r() - 0.5) * l * 0.6;
      x.strokeStyle = (r() < 0.5 ? dark : light) + (0.03 * (0.5 + r())).toFixed(3) + ")"; x.lineWidth = 0.5 + r() * 0.9;
      for (a = -N; a <= N; a += N) for (b = -N; b <= N; b += N) {   /* wrap, so the tile has no seam */
        x.beginPath(); x.moveTo(fx + a, fy + b);
        x.quadraticCurveTo(fx + a + Math.cos(an) * l / 2 - Math.sin(an) * bend, fy + b + Math.sin(an) * l / 2 + Math.cos(an) * bend, fx + a + Math.cos(an) * l, fy + b + Math.sin(an) * l);
        x.stroke();
      }
    }
    grainEl.style.opacity = 1;
    try { grainEl.style.backgroundImage = "url(" + c.toDataURL("image/png") + ")"; } catch (e) { /* a plain wall, then */ }
  }

  /* ======================= the loop ======================= */
  var running = false, lastTick = 0, visible = true, idleFor = 0;
  function approach(k, tau, dt, eps) {
    var v = cur[k], t = tgt[k], f = 1 - Math.exp(-dt / tau), d = t - v;
    if (Math.abs(d) <= eps) { cur[k] = t; return false; }
    cur[k] = v + d * f; return true;
  }
  function step(dt) {
    var m = false;
    m = approach("density", 0.5, dt, 0.002) || m; m = approach("spots", 0.5, dt, 0.2) || m; m = approach("spotSize", 0.5, dt, 0.004) || m;
    m = approach("amp", 0.9, dt, 0.004) || m; m = approach("rate", 0.9, dt, 0.004) || m; m = approach("gusty", 0.9, dt, 0.004) || m;
    m = approach("presN", 0.45, dt, 0.002) || m; m = approach("presF", 0.45, dt, 0.002) || m;
    m = approach("blurN", 0.45, dt, 0.03) || m; m = approach("blurF", 0.45, dt, 0.03) || m;
    m = approach("sx", 0.8, dt, 0.05) || m; m = approach("sy", 0.8, dt, 0.05) || m;
    m = approach("sit", 0.9, dt, 0.004) || m;
    fitRes();
    layers.forEach(function (L) {
      /* A change of tree: the old shadow thins away, the new one gathers. */
      if (L.want) { L.fade -= dt / 0.45; if (L.fade <= 0) { L.fade = 0; setStand(L, L.want); L.want = null; } m = true; }
      else if (L.fade < 1) { L.fade = Math.min(1, L.fade + dt / 0.9); m = true; }
    });
    return m;
  }
  function styleLayers() {
    layers.forEach(function (L) {
      var isNear = L === near, o = (isNear ? cur.presN : cur.presF) * (1 + 0.3 * cur.sit) * L.fade * (2 - L.fade), bl = (isNear ? cur.blurN : cur.blurF) * L.res;
      if (Math.abs(o - L.shownOpacity) > 0.002) { L.canvas.style.opacity = o.toFixed(3); L.shownOpacity = o; }
      if (Math.abs(bl - L.shownBlur) > 0.03) { L.canvas.style.filter = "blur(" + bl.toFixed(2) + "px)"; L.shownBlur = bl; }
    });
  }
  function paint(L, now) {
    var dtl = Math.min(0.12, (now - L.last) / 1000); if (L.last < 0) dtl = 0;
    L.time += dtl * cur.rate * (L === near ? 1 : 0.57);
    L.last = now; L.dt = dtl; drawLayer(L); L.dt = 0;
  }
  function tick(now) {
    if (!running) return;
    requestAnimationFrame(tick);
    if (D.hidden || !visible) { lastTick = now; return; }
    var dt = Math.min(0.1, (now - lastTick) / 1000); lastTick = now;
    clockT += dt;
    var moving = step(dt);
    airTick(dt);
    leafFall();
    var alive = moving || (!reduce && cur.amp > 0.004) || airOn || airCalm > 0 || !!fall;
    if (alive) govern(dt);
    styleLayers();
    if (alive) idleFor = 0; else idleFor += dt;
    var drew = false;
    if ((alive || near.dirty) && now - near.last >= 1000 / near.fps - 3) { paint(near, now); drew = true; }
    /* The two layers take turns, so no frame carries both. */
    if ((alive || far.dirty) && (now - far.last >= 1000 / far.fps - 3) && (!drew || now - far.last > 150)) paint(far, now);
    if (!alive && !near.dirty && !far.dirty && idleFor > 0.4) running = false;
  }
  /* If frames keep arriving late, the page gives ground quietly: smaller
     canvases first, then fewer frames. It never asks for them back. */
  var gFrames = 0, gSlow = 0, gLevel = 0, gRest = 3;
  function govern(dt) {
    if (gRest > 0) { gRest -= dt; return; }
    gFrames++; if (dt > 0.045) gSlow++;     /* slower than the near tree's own 30 a second; a steady 30 Hz display is not late */
    if (gFrames < 90) return;
    var late = gSlow / gFrames; gFrames = gSlow = 0;
    if (late < 0.35 || gLevel >= 3) return;
    gLevel++; gRest = 2.5;
    if (gLevel === 1) governor = 0.75; else if (gLevel === 2) governor = 0.55; else { near.fps = 24; far.fps = 10; }
    fitRes();
  }
  function wake() {
    if (running) return;
    running = true; idleFor = 0; lastTick = performance.now(); near.last = far.last = -1e9;
    requestAnimationFrame(tick);
  }
  function leafFall() {
    if (reduce || fall || near.want || !near.stand || near.stand.crown || near.stand.plant.hang) return;
    if (!fallDue) fallDue = clockT + 20 + Math.random() * 14;
    if (near.cand < 0 && near.shown > 4) { near.cand = Math.floor(Math.random() * near.shown); near.candAt = null; }
    if (clockT < fallDue || !near.candAt || (cur.amp < 0.01 && !airOn)) return;
    var c = near.candAt;
    fall = { t0: clockT, x: c[0], y: c[1], a: c[2], len: c[3], sy: c[4], ph: Math.random() * TAU, drift: (Math.random() - 0.3) * 9 * cur.amp, vx: 0, vy: 0, wx: 0, wy: 0 };
    near.cand = -1; near.candAt = null; fallDue = 0;
  }

  /* ======================= words ======================= */
  function $(id) { return D.getElementById(id); }

  var page = $("page");

  /* ======================= the words =======================
     The words and what is said about them are in files of their own, in "words".
     The level being learned comes first, so the page opens quickly; the rest
     follow while the first word is being read. Each file says what is in it. */
  var LEVELS = [1, 2, 3, 4, 5, 6], KEY_STATE = "word-a-day", KEY_PEOPLE = "word-a-day-people";
  var VERSION = "20261228";   /* change it here and in index.html whenever a file changes, so browsers fetch the new one */
  var DATA = {}, coming = {};
  window.leaf = function (name, what) { DATA[name] = what; };
  function need(name) {
    return coming[name] || (coming[name] = new Promise(function (ok, no) {
      var s = D.createElement("script"); s.src = "words/" + name + ".js?v=" + VERSION;
      function over() { s.remove(); if (DATA[name]) ok(); else { delete coming[name]; no(new Error("Could not load " + name)); } }
      s.onload = s.onerror = over; D.head.appendChild(s);
    }));
  }

  /* ---- what the browser remembers ---- */
  var canSave = true;
  function load(key) { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } }
  function save(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); canSave = true; } catch (e) { canSave = false; } }
  function obj(v) { return v && typeof v === "object" && !Array.isArray(v) ? v : {}; }
  /* Several people can share one browser. The first keeps the original place in
     its memory, so nothing marked before is lost. */
  function readPeople() {
    var r = obj(load(KEY_PEOPLE)), l = (Array.isArray(r.list) ? r.list : []).filter(function (p) { return p && typeof p.id === "string" && typeof p.name === "string"; });
    if (!l.length) l = [{ id: "", name: "" }];
    return { list: l, cur: l.some(function (p) { return p.id === r.cur; }) ? r.cur : l[0].id };
  }
  var people = readPeople(), who = people.cur;
  function placeOf(id) { return id ? KEY_STATE + "-p-" + id : KEY_STATE; }
  function savePeople() { people.cur = who; save(KEY_PEOPLE, people); }
  var DATE = /^\d{4}-\d\d-\d\d$/;
  function readState(id) {
    var r = obj(load(placeOf(id == null ? who : id))), later = {}, old = obj(r.later);
    Object.keys(old).forEach(function (s) {
      var l = old[s]; if (!l || typeof l !== "object") return;
      /* an earlier version kept the day a word was put aside */
      later[s] = DATE.test(l.due) ? { n: Math.min(2, Math.max(0, l.n | 0)), due: l.due } : { n: 0, due: DATE.test(l.day) ? plusDays(l.day, 1) : today() };
    });
    var tab = /^(about|daily|poem|)$/.test(r.tab) ? r.tab : "about"; if (r.v !== 2 && tab === "poem") tab = "daily";
    return { v: 2, lang: r.lang === "vi" || (!r.lang && !r.cur && /^vi/i.test(navigator.language || "")) ? "vi" : "en", script: r.script === "s" ? "s" : "t", day: r.day || "", cur: r.cur || "", kind: r.kind || "new", tab: tab, test: r.test === 1 ? 1 : 0, level: LEVELS.indexOf(r.level) >= 0 ? r.level : 1,
             scene: r.scene, pack: Array.isArray(r.pack) ? r.pack.filter(function (id) { return !!PLANT[id]; }) : [],
             seen: obj(r.seen), known: obj(r.known), later: later };
  }
  /* words: the chosen level. lists: every level that has arrived. order: all words, once every level is here. */
  var words = [], byWord = {}, lists = {}, order = [];
  function getLevel(n) {
    return need("hsk" + n).then(function () {
      if (lists[n]) return;
      lists[n] = DATA["hsk" + n].map(function (a) { var w = { s: a[0], t: a[1] || a[0], p: a[2], m: a[3], x: a[4], v: a[5], vy: a[6], tabs: a[7], lv: n }; byWord[w.s] = w; return w; });
    });
  }
  /* Progress is saved and moved in the order of all the words, so these wait for every level. */
  function allLevels() {
    return Promise.all(LEVELS.map(getLevel)).then(function () {
      if (!order.length) LEVELS.forEach(function (n) { lists[n].forEach(function (w) { order.push(w.s); }); });
    });
  }
  var me = readState();
  function remember() { save(placeOf(who), me); }
  function isoDay(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function plusDays(day, n) { var a = day.split("-"); return isoDay(new Date(+a[0], a[1] - 1, +a[2] + n, 12)); }
  function today() { return isoDay(new Date()); }

  /* ======================= two languages =======================
     Everything the page itself says, once in English and once in Vietnamese. */
  var TEXT = {
    en: {
      nowBy: "The sentence for the word now on the page:",
      listen: "Listen",
      listenWord: "Listen to the word",
      listenLine: "Listen to the sentence",
      noSound: "The recording could not be played. Check the internet connection, then try again.",
      loading: "Loading\u2026",
      noWords: "This part could not be loaded. Check the internet connection, then try again.",
      noVoice: "There is no Chinese voice on this device yet. You can add one in the device’s settings for spoken text.",
      stop: "Stop",
      test: "Test yourself",
      answer: "Show the answer",
      mine: "Your progress",
      remembered: "I remembered",
      forgot: "I forgot",
      saidDays: "Good. It comes back in {0} days.",
      saidDone: "Remembered three times, so it is now saved as known.",
      saidForgot: "No matter. It comes back tomorrow.",
      strokeBig: "{0}, drawn stroke by stroke",
      mineNote: "Your progress is kept in this browser, on this device. It is not sent anywhere, and other visitors cannot see it. Clearing the browser’s data, or using a private window, loses it, so save a backup now and then.",
      peopleHead: "Who is learning",
      peopleNote: "People who share this device can each have their own progress.",
      me: "Me",
      addPerson: "Add a person",
      rename: "Change this name",
      removePerson: "Remove this person",
      nameLabel: "Name",
      saveName: "Save",
      cancel: "Cancel",
      sureRemove: "Remove {0} and all of their progress from this browser? This cannot be undone.",
      yesRemove: "Remove",
      countsHead: "{0} so far",
      counts: "HSK {0}: {1} of {2} known",
      moveHead: "Keep it safe, or move it to another device",
      saveFile: "Save a backup file",
      loadFile: "Load a backup file",
      copyLink: "Copy my progress link",
      moveNote: "The file and the link are copies of this moment. Anyone you give them to can see this progress, but cannot change yours. Later changes need a new copy.",
      linkLocal: "The link works only when this page is on a website. Here, use the backup file.",
      linkCopied: "Copied. Send it to yourself and open it on the other device.",
      linkManual: "Copy this link, then open it on the other device:",
      fileSaved: "The backup file is in your downloads.",
      badFile: "This is not a Leaflight backup, or it is damaged. Nothing was changed.",
      badLink: "This progress link is incomplete or damaged. Nothing was changed.",
      found: "Progress found: {0}. {1} words known, {2} to review.",
      addTo: "Add it to {0}",
      asNew: "Keep it as a new person",
      added: "Done. The progress was added.",
      about: "About", aboutHead: "About Leaflight", close: "Close", chars: "Characters", trad: "Traditional", simp: "Simplified", level: "HSK level",
      retry: "Try again", next: "Next word", know: "I know this", later: "Review later", tabAbout: "About this word", tabLit: "In literature", tabDaily: "In a sentence", dailyBy: "Chinese by {0}, English by {1}.", dailyAI: "",
      sitHint: "Drag for wind. Tap to bring the words back.",
      today: "Today\u2019s word", "new": "New word", review: "Back for review", again: "Seen before",
      tally: "HSK {0}: {1} of {2} words known. Reviews: {3} for today, {4} for later days.", noSave: "This browser is not letting the page save, so your progress will be lost when you close it.",
      also: "It can also mean: {0}.", meaningPart: "{0} points to the meaning", soundPart: "{0} points to the sound", built: "How it is built: {0}",
      inTrad: "In Traditional characters: ", inSimp: "In Simplified characters: ",
      noLit: "None of the sentences, poems and books kept here uses this word.",
      by: ", \u201c{0}\u201d, by {1} ", free: " The English is free, not word for word.", oneChar: " The poem has the character {0}, sometimes in an older sense.",
      noWhole: "The whole word was not found in the poems, books and sentences kept here, so this is a poem with one of its characters.",
      helpHead: "Words in this sentence:", noTrans: " No free translation was found, so none is shown. These are dictionary meanings and may not all fit the sentence.", tang: " Tang poem.",
      how: "How to write it", inkFail: "The stroke drawing for {0} could not be reached. Drawings you have already opened still work. ", inkWait: "Fetching the strokes\u2026",
      inkShow: "Show how to write {0}", stroke1: "{0} stroke", strokes: "{0} strokes", redraw: "Draw it again", strokeN: "Stroke {0}",
      unmark: "Mark removed.", saidKnow: "Saved as known.", saidLater: "Saved. It comes back tomorrow, then after 3 days, then after a week."
    },
    vi: {
      nowBy: "Câu ví dụ đang hiện trên trang:",
      listen: "Nghe",
      listenWord: "Nghe từ này",
      listenLine: "Nghe câu này",
      noSound: "Chưa phát được bản ghi âm. Bạn kiểm tra kết nối mạng rồi thử lại nhé.",
      loading: "Đang tải\u2026",
      noWords: "Chưa tải được phần này. Bạn kiểm tra kết nối mạng rồi thử lại nhé.",
      noVoice: "Thiết bị này chưa có giọng tiếng Trung. Bạn có thể thêm trong phần cài đặt giọng đọc của thiết bị.",
      stop: "Dừng",
      test: "Tự kiểm tra",
      answer: "Xem đáp án",
      mine: "Tiến độ của bạn",
      remembered: "Tôi nhớ",
      forgot: "Tôi quên",
      saidDays: "Tốt lắm. Từ sẽ trở lại sau {0} ngày.",
      saidDone: "Bạn đã nhớ ba lần, nên từ này được lưu là đã biết.",
      saidForgot: "Không sao. Từ sẽ trở lại vào ngày mai.",
      strokeBig: "{0}, vẽ từng nét",
      mineNote: "Tiến độ được lưu trong trình duyệt này, trên thiết bị này. Nó không được gửi đi đâu, và người khác vào trang không thấy được. Nếu xóa dữ liệu trình duyệt hoặc dùng cửa sổ ẩn danh thì tiến độ sẽ mất, nên thỉnh thoảng hãy lưu một bản sao.",
      peopleHead: "Ai đang học",
      peopleNote: "Những người dùng chung thiết bị này có thể có tiến độ riêng.",
      me: "Tôi",
      addPerson: "Thêm người",
      rename: "Đổi tên này",
      removePerson: "Xóa người này",
      nameLabel: "Tên",
      saveName: "Lưu",
      cancel: "Hủy",
      sureRemove: "Xóa {0} và toàn bộ tiến độ khỏi trình duyệt này? Không thể khôi phục lại.",
      yesRemove: "Xóa",
      countsHead: "Đến nay: {0}",
      counts: "HSK {0}: đã biết {1} trên {2}",
      moveHead: "Giữ an toàn, hoặc chuyển sang thiết bị khác",
      saveFile: "Lưu tệp dự phòng",
      loadFile: "Mở tệp dự phòng",
      copyLink: "Chép liên kết tiến độ",
      moveNote: "Tệp và liên kết là bản sao ở thời điểm này. Ai nhận được đều xem được tiến độ này nhưng không thay đổi được của bạn. Thay đổi về sau cần bản sao mới.",
      linkLocal: "Liên kết chỉ dùng được khi trang này nằm trên một trang web. Ở đây, hãy dùng tệp dự phòng.",
      linkCopied: "Đã chép. Hãy gửi cho chính bạn rồi mở trên thiết bị kia.",
      linkManual: "Hãy chép liên kết này rồi mở trên thiết bị kia:",
      fileSaved: "Tệp dự phòng nằm trong thư mục tải xuống.",
      badFile: "Đây không phải bản sao của Leaflight, hoặc đã bị hỏng. Không có gì thay đổi.",
      badLink: "Liên kết tiến độ này bị thiếu hoặc hỏng. Không có gì thay đổi.",
      found: "Tìm thấy tiến độ: {0}. {1} từ đã biết, {2} từ cần ôn.",
      addTo: "Gộp vào {0}",
      asNew: "Lưu thành người mới",
      added: "Xong. Tiến độ đã được thêm vào.",
      about: "Giới thiệu", aboutHead: "Giới thiệu Leaflight", close: "Đóng", chars: "Kiểu chữ", trad: "Phồn thể", simp: "Giản thể", level: "Cấp HSK",
      retry: "Thử lại", next: "Từ tiếp theo", know: "Đã biết", later: "Ôn lại sau", tabAbout: "Về từ này", tabLit: "Trong văn học", tabDaily: "Trong câu", dailyBy: "Tiếng Trung: {0}. Tiếng Việt: {1}.", dailyAI: "Tiếng Trung: {0}. Tiếng Việt: AI (Claude) dịch.",
      sitHint: "Kéo để tạo gió. Chạm để hiện lại chữ.",
      today: "Từ hôm nay", "new": "Từ mới", review: "Ôn lại", again: "Đã gặp",
      tally: "HSK {0}: đã biết {1} trên {2} từ. Ôn lại: hôm nay {3}, những ngày sau {4}.", noSave: "Trình duyệt không cho trang lưu dữ liệu, nên tiến độ của bạn sẽ mất khi đóng trang.",
      also: "Nghĩa khác: {0}.", meaningPart: "{0} chỉ nghĩa", soundPart: "{0} chỉ âm đọc", built: "Cấu tạo: {0}",
      inTrad: "Chữ phồn thể: ", inSimp: "Chữ giản thể: ",
      noLit: "Không có câu, bài thơ hay cuốn sách nào ở đây dùng từ này.",
      by: ", \u201c{0}\u201d, {1} ", free: " Bản dịch nghĩa từng câu do AI (Claude) thực hiện.", oneChar: " Bài thơ có chữ {0}, đôi khi mang nghĩa cổ hơn.",
      noWhole: "Không tìm thấy cả từ này trong thơ, sách và câu ở đây, nên đây là bài thơ có một chữ của từ.",
      helpHead: "Các từ trong câu:", noTrans: " Không tìm được bản dịch miễn phí nên không có bản dịch. Đây là nghĩa trong từ điển, có thể không hoàn toàn hợp với câu.", tang: " Thơ Đường.",
      how: "Cách viết", inkFail: "Không tải được hình nét chữ của {0}. Các hình đã mở trước đây vẫn dùng được. ", inkWait: "Đang tải nét chữ\u2026",
      inkShow: "Xem cách viết {0}", stroke1: "{0} nét", strokes: "{0} nét", redraw: "Vẽ lại", strokeN: "Nét {0}",
      unmark: "Đã bỏ đánh dấu.", saidKnow: "Đã lưu là từ đã biết.", saidLater: "Đã lưu. Từ sẽ trở lại vào ngày mai, rồi sau 3 ngày, rồi sau một tuần."
    }
  };
  function tr(k) { var a = arguments; return TEXT[me.lang][k].replace(/\{(\d)\}/g, function (_, i) { return a[+i + 1]; }); }
  function setLang() {
    root.lang = me.lang;
    D.querySelectorAll("[data-t]").forEach(function (n) { n.textContent = tr(n.getAttribute("data-t")); });
    D.querySelectorAll("[data-l]").forEach(function (n) { n.setAttribute("aria-label", tr(n.getAttribute("data-l"))); });
    ["en", "vi"].forEach(function (k) { $("lang-" + k).setAttribute("aria-pressed", me.lang === k ? "true" : "false"); $("about-" + k).hidden = me.lang !== k; });
  }
  /* A word's meaning, and its other senses, in the chosen language. */
  function meaningOf(w) { return me.lang === "vi" && w.v || w.m; }
  function sensesOf(w) { return me.lang === "vi" ? w.vy : w.x; }

  /* ---- which word comes next ---- */
  /* A word put aside comes back tomorrow, then 3 days later, then a week later;
     remembered all three times, it counts as known. */
  var WAITS = [1, 3, 7];
  function isDue(s) { var l = me.later[s]; return !!l && l.due <= today(); }
  function dueWords() { return Object.keys(me.later).filter(function (s) { return byWord[s] && isDue(s); }).sort(function (a, b) { return me.later[a].due < me.later[b].due ? -1 : me.later[a].due > me.later[b].due ? 1 : 0; }); }
  function asking() { return me.kind === "review" && isDue(me.cur); }
  function firstNew() { for (var i = 0; i < words.length; i++) if (!me.seen[words[i].s]) return words[i].s; return ""; }
  /* A word brings its own scene, and keeps it until the next word. */
  function show(s, kind) {
    if (me.cur) { scene = dealScene(me.pack); applyLook(); }
    me.scene = scene; me.cur = s; answered = false; hush();
    me.kind = kind; me.seen[s] = 1; remember();
  }
  function nextWord() {
    var cur = me.cur, after = me.kind === "review";
    if (asking()) me.later[cur].due = plusDays(today(), 1);   /* passed over without an answer: ask again tomorrow */
    function other(s) { return s !== cur; }
    /* Reviews and new words take turns, so reviews never hold back new words. */
    var due = dueWords().filter(other), n = firstNew();
    if (due.length && !(after && n)) return show(due[0], "review");
    if (n) return show(n, "new");
    /* Every word has been seen: go round the ones not marked as known, then all. */
    var pool = words.map(function (w) { return w.s; }), open = pool.filter(function (s) { return !me.known[s]; });
    if (open.filter(other).length) pool = open;
    var at = pool.indexOf(cur); show(pool[(at + 1) % pool.length], "again");
  }
  /* A new day brings one new word; the same day keeps the word you left. */
  function settleDay() {
    if (!words.length) return;
    if (me.day !== today()) {
      me.day = today();
      var n = firstNew(); if (n) show(n, "today"); else nextWord();
    } else if (!byWord[me.cur]) nextWord();
  }

  /* ---- the card ---- */
  var answered = false;   /* testing yourself: has the answer been shown? */
  function renderCard() {
    var w = byWord[me.cur], has = !!w;
    setLang();
    $("script-t").setAttribute("aria-pressed", me.script === "t" ? "true" : "false");
    $("script-s").setAttribute("aria-pressed", me.script === "s" ? "true" : "false");
    markListen(); 
    var hide = !!(has && me.test && !answered), ask = asking();
    $("wordBox").hidden = !has;
    $("answer").hidden = !hide; $("pinyinRow").hidden = $("meaning").hidden = hide;
    $("test").setAttribute("aria-pressed", me.test ? "true" : "false"); $("foot").hidden = !has;
    ["next", "know", "later"].forEach(function (id) { $(id).disabled = !has; });
    $("wordActs").hidden = !has;
    if (has) {
      $("word").textContent = me.script === "s" ? w.s : w.t; $("word").lang = me.script === "s" ? "zh-Hans" : "zh-Hant";
      $("pinyin").textContent = w.p; $("meaning").textContent = meaningOf(w);
      /* A returning word asks a question, so its two buttons are answers. */
      $("know").textContent = tr(ask ? "remembered" : "know"); $("later").textContent = tr(ask ? "forgot" : "later");
      if (ask) { $("know").removeAttribute("aria-pressed"); $("later").removeAttribute("aria-pressed"); }
      else { $("know").setAttribute("aria-pressed", me.known[w.s] ? "true" : "false"); $("later").setAttribute("aria-pressed", me.later[w.s] ? "true" : "false"); }
    }
    LEVELS.forEach(function (n) { $("level-" + n).setAttribute("aria-pressed", n === me.level ? "true" : "false"); });
    $("kind").textContent = has ? tr(TEXT.en[me.kind] ? me.kind : "new") + ", HSK " + w.lv : "";
    renderPanel(hide ? null : w);
    var known = words.filter(function (x) { return me.known[x.s]; }).length, lat = Object.keys(me.later).length, now = Object.keys(me.later).filter(isDue).length;
    $("tally").textContent = has ? tr("tally", me.level, known, words.length, now, lat - now) : "";
    notice(canSave ? "" : tr("noSave"));
  }

  /* ---- listening: a recording of each word and sentence, kept beside the page in
     "sound"; if one cannot be had, the device's own voice reads the Chinese ---- */
  var tape = D.createElement("audio"); tape.preload = "none";
  var talk = window.speechSynthesis && window.SpeechSynthesisUtterance ? window.speechSynthesis : null, voice = null, saying = null;
  function findVoice() {
    var best = -1; voice = null;
    (talk ? talk.getVoices() : []).forEach(function (v) {
      var l = (v.lang || "").replace("_", "-");
      if (!/^(zh|cmn)/i.test(l) || /HK|MO|yue/i.test(l)) return;
      var n = (/CN|Hans/i.test(l) ? 4 : 1) + (v.localService ? 2 : 0) + (/ting-?ting|li-?mu|yu-?shu|xiaoxiao|premium|enhanced|siri/i.test(v.name) ? 3 : 0) - (/eddy|flo|grand|reed|rocko|sandy|shelley/i.test(v.name) ? 2 : 0);
      if (n > best) { best = n; voice = v; }
    });
  }
  /* Alone, some characters are read aloud in another of their readings, so the
     voice is given a character that has only the reading shown. */
  var SOUNDS = { "个": "各", "喂": "围", "为": "位", "教": "交", "只": "指", "弹": "谈", "背": "被", "倒": "到", "挨": "癌", "铺": "扑", "盛": "成", "数": "暑", "地": "的", "干": "赣", "卷": "锩", "晕": "氲" };
  var MUTE = { "拧": 1, "哄": 1 };   /* no character has only this reading, and voices tend to say another */
  function markListen() { D.querySelectorAll(".listen").forEach(function (b) { b.textContent = tr(saying && saying.b === b ? "stop" : "listen"); }); }
  function hush() {
    if (!saying) return;
    clearTimeout(saying.timer); saying = null; tape.pause(); if (talk) talk.cancel(); markListen();
  }
  function play(file, text, b) {
    if (saying && saying.b === b) return hush();
    hush(); say("");
    var job = saying = { b: b }, done = false; markListen();
    function end() { if (saying !== job) return; clearTimeout(job.timer); saying = null; markListen(); }
    function other() {   /* no recording: ask the device */
      if (done || saying !== job) return; done = true; end(); tape.pause();
      if (text && talk) speak(text, b); else say(tr("noSound"));
    }
    tape.onended = function () { done = true; end(); };
    tape.onerror = other;
    tape.onplaying = function () { clearTimeout(job.timer); };
    job.timer = setTimeout(other, 7000);
    tape.src = "sound/" + file + ".mp3";
    var p = tape.play(); if (p && p.catch) p.catch(function (e) { if (e && e.name !== "AbortError") other(); });
  }
  function wordFile(s) { return "w/" + s.split("").map(function (c) { return c.charCodeAt(0).toString(16); }).join("-"); }
  /* The voice must be heard to start; if it does not, the page says so. */
  function speak(text, b) {
    if (saying && saying.b === b) return hush();
    var wait = saying || talk.speaking || talk.pending ? 120 : 0, job = { b: b }; hush(); say(""); findVoice();
    if (!voice && talk.getVoices().length) return say(tr("noVoice"));
    saying = job; markListen(); if (wait) talk.cancel();
    function over(failed) { if (saying !== job) return; saying = null; clearTimeout(job.timer); markListen(); if (failed) say(tr("noSound")); }
    function go() {
      if (saying !== job) return;
      var u = job.u = new SpeechSynthesisUtterance(text), t = performance.now(), begun = false;
      if (voice) u.voice = voice; u.lang = voice ? voice.lang : "zh-CN"; u.rate = 0.85;
      u.onstart = function () { begun = true; };
      u.onend = function () { over(!begun && performance.now() - t < 250); };
      u.onerror = function (e) { over(!/cancel|interrupt/.test(e.error || "")); };
      job.timer = setTimeout(function () { if (!begun && !talk.speaking) over(true); }, 4000);
      if (talk.paused) talk.resume();
      talk.speak(u);
    }
    /* A browser can lose a sentence asked for in the same instant as a stop. */
    if (wait) setTimeout(go, wait); else go();
  }
  function listenButton(label, file, text) {
    var b = el("button", "quiet-btn listen", tr("listen")); b.type = "button"; b.setAttribute("aria-label", tr(label));
    b.addEventListener("click", function () { play(file, text, b); }); return b;
  }
  $("hear").hidden = false;
  D.addEventListener("visibilitychange", function () { if (D.hidden) hush(); });
  if (talk) { findVoice(); if (talk.addEventListener) talk.addEventListener("voiceschanged", findVoice); else talk.onvoiceschanged = findVoice; }
  /* ======================= about the word ======================= */
  var SIMP = {}; (function (a) { for (var i = 0; i < a.length; i += 2) SIMP[a[i]] = a[i + 1]; })(Array.from("丟丢並并乾干亂乱亙亘亞亚佈布佔占併并來来侖仑侶侣係系倆俩倉仓個个們们倫伦偉伟側侧偵侦偽伪傑杰傘伞備备傢家傳传債债傷伤傾倾僅仅僑侨僕仆僥侥價价儀仪億亿儉俭儘尽償偿優优儲储兇凶兒儿內内兩两冊册凈净凍冻凱凯別别刪删則则剎刹剛刚剝剥創创劃划劇剧劉刘劍剑劑剂勁劲動动務务勝胜勞劳勢势勵励勸劝勻匀區区協协卻却卽即厭厌厲厉參参叢丛吳吴員员問问啓启啞哑啟启喚唤喪丧喫吃喬乔單单嗇啬嗎吗嗚呜嘆叹嘔呕嘖啧嘗尝嘮唠嘯啸噓嘘噴喷噸吨嚇吓嚕噜嚨咙嚮向嚴严囈呓囌苏囑嘱國国圍围園园圓圆圖图團团執执堅坚堯尧報报場场塊块塗涂塚冢塵尘墊垫墜坠墮堕墳坟壇坛壓压壞坏壟垄壯壮壺壶壽寿夠够夢梦夥伙夾夹奪夺奮奋娛娱婁娄婦妇媽妈嫋袅嬌娇嬰婴孫孙學学宮宫寢寝實实寧宁審审寫写寬宽寵宠寶宝將将專专尋寻對对導导屆届屜屉屢屡層层屬属島岛崗岗嶄崭嶺岭嶽岳帥帅師师帳帐帶带幃帏幫帮幹干幾几庫库廁厕廂厢廈厦廚厨廝厮廟庙廠厂廢废廣广廳厅弔吊張张強强彈弹彌弥彎弯彙汇彿佛後后徑径從从復复徵征徹彻恆恒恥耻悅悦悶闷悽凄惡恶惱恼愛爱態态慘惨慚惭慣惯慮虑慶庆慾欲憂忧憊惫憐怜憑凭憚惮憤愤憲宪憶忆懇恳應应懲惩懶懒懷怀懸悬懺忏懼惧戀恋戰战戲戏戶户拋抛拚拼捨舍捲卷掃扫掙挣掛挂採采揀拣揚扬換换揮挥損损搖摇搗捣搶抢摟搂摯挚撈捞撐撑撓挠撝㧑撥拨撫抚撲扑撿捡擁拥擇择擊击擋挡擔担據据擠挤擬拟擰拧擱搁擴扩擺摆擻擞擾扰攔拦攙搀攛撺攜携攝摄攢攒攤摊攬揽敗败敘叙敵敌數数斂敛斬斩斷断於于旣既時时晉晋晝昼暈晕暉晖暢畅暫暂曆历曉晓曖暧曬晒書书會会朧胧東东桿杆條条棄弃棗枣棟栋棧栈楊杨業业極极榮荣構构槍枪槳桨樂乐樑梁樓楼標标樞枢樣样樸朴樹树橋桥機机橢椭橫横檔档檢检檣樯檯台檳槟櫃柜欄栏權权欽钦歎叹歐欧歡欢歲岁歷历歸归殘残殮殓殺杀殼壳毀毁毆殴氣气氾泛汎泛決决沒没況况涼凉淒凄淚泪淨净淩凌淵渊淺浅減减測测渾浑湊凑湯汤準准溝沟溫温滅灭滌涤滬沪滯滞滾滚滿满漁渔漢汉漲涨漸渐漿浆潑泼潔洁潛潜潤润潯浔潰溃澆浇澤泽濁浊濃浓濕湿濟济濤涛濫滥濱滨濺溅瀉泻瀰弥灑洒灘滩灣湾災灾為为烏乌無无煉炼煙烟煥焕煩烦熱热燈灯燉炖燒烧燙烫營营燦灿燭烛爍烁爐炉爛烂爭争爲为爺爷爾尔牀床牆墙牘牍牠它牽牵犧牺狀状狹狭狽狈猶犹獄狱獅狮獎奖獨独獲获獵猎獸兽獻献現现琿珲瑣琐環环瓊琼產产畢毕畫画異异當当疊叠瘋疯瘓痪瘧疟癆痨癡痴癢痒癮瘾癱瘫發发皺皱盜盗盡尽監监盤盘盧卢眾众睏困睜睁瞞瞒確确碼码磚砖礎础礙碍祕秘禍祸禮礼禿秃稅税稟禀種种稱称穀谷積积穎颖穢秽穩稳穫获窩窝窮穷窺窥竄窜竊窃競竞筆笔節节範范築筑簡简簽签簾帘籃篮籌筹籟籁籠笼籬篱糞粪糧粮糰团糾纠紀纪約约紅红紋纹納纳純纯紙纸級级紛纷紡纺紮扎細细紳绅紹绍終终組组絆绊結结絕绝絡络給给絨绒統统絲丝絳绛綁绑綑捆經经綠绿維维綱纲網网綴缀綸纶綻绽綿绵緊紧緋绯緒绪緘缄線线緞缎締缔緣缘編编緩缓緯纬練练緻致縉缙縛缚縣县縫缝縮缩縱纵總总績绩繆缪織织繚缭繞绕繡绣繩绳繪绘繫系繳缴繹绎繼继續续纏缠纔才罰罚罵骂罷罢羅罗羨羡義义習习翹翘聖圣聞闻聯联聰聪聲声聳耸職职聽听肅肃脈脉脩修脫脱脹胀腦脑腫肿腳脚腸肠膚肤膠胶膩腻膽胆臉脸臟脏臥卧臨临臺台與与興兴舉举舊旧艙舱艱艰芻刍茲兹荊荆莊庄莖茎華华萊莱萬万葉叶著着葷荤蒼苍蓆席蓋盖蔣蒋蔭荫蕩荡蕭萧薑姜薔蔷薦荐薩萨藍蓝藝艺藥药藹蔼蘆芦蘇苏蘊蕴蘋苹蘭兰處处虛虚虜虏號号虧亏蝕蚀蝨虱蟬蝉蟲虫蠅蝇蠟蜡蠱蛊衆众術术衛卫衝冲袞衮裏里補补裝装裡里製制複复褲裤襖袄襪袜襯衬襲袭見见規规覓觅視视親亲覺觉覽览觀观觴觞觸触訂订訃讣計计訊讯訌讧討讨訐讦訓训託托記记訝讶訟讼訣诀訪访設设許许訴诉診诊註注詔诏評评詞词詠咏詢询試试詩诗詫诧詰诘話话該该詳详誇夸誌志認认誕诞誘诱語语誠诚誡诫誣诬誤误誦诵誨诲說说誰谁課课誹诽誼谊調调談谈請请諑诼諒谅論论諜谍諦谛諧谐諭谕諱讳諷讽諸诸諺谚諾诺謀谋謁谒謂谓謊谎謎谜謗谤謙谦講讲謝谢謠谣謨谟謫谪謬谬謹谨證证譏讥識识譚谭譜谱譯译議议護护譽誉譾谫讀读變变讓让讚赞谿溪豈岂豎竖豐丰豔艳豬猪貓猫貝贝貞贞負负財财貢贡貧贫貨货販贩貪贪貫贯責责貴贵貶贬買买費费貼贴貽贻貿贸賀贺賂赂賃赁賄贿資资賈贾賊贼賓宾賜赐賞赏賠赔賢贤賣卖賦赋質质賬账賭赌賴赖賺赚購购賽赛贈赠贊赞贏赢趕赶趙赵趨趋跡迹踐践踴踊蹤踪躊踌躍跃軀躯車车軌轨軍军軒轩軟软較较載载輔辅輕轻輛辆輝辉輩辈輪轮輯辑輸输輿舆轄辖轅辕轉转轎轿轟轰辦办辭辞辮辫辯辩農农迴回這这連连週周進进遊游運运過过達达違违遙遥遜逊遞递遠远適适遲迟遷迁選选遺遗遼辽邁迈還还邊边邏逻郵邮鄉乡鄭郑鄰邻醜丑醞酝醫医醬酱釀酿釁衅釋释釗钊釘钉針针釣钓釵钗鈔钞鈕钮鈴铃鉛铅鉤钩銀银銅铜銓铨銘铭銳锐銷销鋒锋鋪铺鋼钢錄录錘锤錢钱錦锦錫锡錮锢錯错錶表鍊炼鍋锅鍛锻鍥锲鍵键鎖锁鎮镇鏗铿鏘锵鏟铲鏡镜鐘钟鐮镰鐵铁鑄铸鑒鉴鑰钥鑽钻長长門门閂闩閃闪閉闭開开閒闲間间閘闸閡阂閣阁閨闺閱阅閻阎闆板闈闱闊阔闌阑闕阙闖闯關关闢辟陞升陣阵陰阴陳陈陸陆陽阳隊队階阶際际隨随險险隱隐隸隶隻只雖虽雙双雜杂雞鸡離离難难雲云電电霑沾霧雾霽霁靈灵靜静韉鞯韋韦韓韩韜韬響响頁页頂顶頃顷項项順顺須须頌颂頎颀預预頑顽頒颁頓顿頗颇領领頡颉頭头頰颊頸颈顆颗題题額额顏颜願愿顛颠類类顧顾顫颤顯显顱颅風风颳刮飄飘飛飞飢饥飪饪飭饬飯饭飲饮飼饲飽饱飾饰餃饺餉饷養养餑饽餓饿餘余餞饯餡馅館馆餵喂饅馒饋馈饑饥饒饶饞馋馬马馭驭馮冯馳驰馴驯駁驳駐驻駕驾駙驸駛驶駝驼駡骂駢骈駱骆騎骑騙骗騰腾騷骚驅驱驕骄驗验驚惊驟骤驢驴驪骊髒脏體体髮发鬆松鬍胡鬚须鬥斗鬧闹鬱郁魚鱼魯鲁鮮鲜鱗鳞鳥鸟鳳凤鳴鸣鴉鸦鴨鸭鴻鸿鴿鸽鵲鹊鶚鹗鶴鹤鹵卤鹹咸鹽盐麗丽麥麦麵面麼么黃黄點点黨党齊齐齋斋齒齿齡龄龍龙龐庞龔龚"));

  function el(tag, cls, text, lang) { var n = D.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; if (lang) n.lang = lang; return n; }
  function zhLang() { return me.script === "s" ? "zh-Hans" : "zh-Hant"; }
  function shown(w) { return me.script === "s" ? w.s : w.t; }
  function eachChar(str) { return Array.from(str).filter(function (c, i, a) { return a.indexOf(c) === i; }); }

  function aboutPanel(w, box) {
    var more = sensesOf(w), vi = me.lang === "vi"; if (more.length) box.appendChild(el("p", "", tr("also", more.join("; "))));
    var ul = el("ul", "chars");
    eachChar(shown(w)).forEach(function (c) {
      var d = DATA.characters.en[c]; if (!d) return;
      var li = el("li"), t = el("div"), note = vi ? DATA.characters.notesVi[c] : "", how = note || d[1] || "";
      li.appendChild(el("b", "", c, zhLang()));
      t.appendChild(el("span", "", vi && DATA.characters.vi[c] || d[0]));
      if (d.length > 2) {
        var a = [];
        if (d[2]) a.push(tr("meaningPart", d[2] + (d[3] ? " (" + (note || d[3]) + ")" : "")));
        if (d[4]) a.push(tr("soundPart", d[4]));
        how = a.join(", ");
      }
      if (how) t.appendChild(el("i", "", tr("built", how) + (/[.!?]$/.test(how) ? "" : ".")));
      li.appendChild(t); ul.appendChild(li);
    });
    box.appendChild(ul);
    if (w.s !== w.t) {
      var p = el("p", "small", tr(me.script === "s" ? "inTrad" : "inSimp"));
      p.appendChild(el("span", "", me.script === "s" ? w.t : w.s, me.script === "s" ? "zh-Hant" : "zh-Hans")); box.appendChild(p);
    }
  }

  /* The same character can be printed in more than one form. */
  var FORMS = { "裏": "裡", "爲": "為", "著": "着", "牀": "床", "却": "卻", "閑": "閒", "臺": "台" };
  function plainForm(s) { return Array.from(s).map(function (c) { return FORMS[c] || c; }).join(""); }
  /* The whole word if a poem has it, else one of its characters. The apple's
     first character is only a water weed in the poems, so it is left out. */
  function findPoem(w) {
    var t = plainForm(w.t), tries = [t].concat(Array.from(t).filter(function (c) { return "子們蘋".indexOf(c) < 0; }));
    if (t.length === 1) tries = [t];
    for (var i = 0; i < tries.length; i++) {
      var hits = DATA.literature.poems.filter(function (p) { return p[6].some(function (l) { return plainForm(l).indexOf(tries[i]) >= 0; }); });
      if (!hits.length) continue;
      var short = hits.filter(function (p) { return p[6].length === 4; }); if (short.length) hits = short;
      return { p: hits[w.s.charCodeAt(0) % hits.length], key: tries[i], whole: tries[i] === t };
    }
    return null;
  }
  /* Literature: a poem with the whole word first, then a line from a book. A poem
     with only one of its characters is the last resort, when no everyday sentence has the word. */
  function tabsOf(w) { var a = ["about"]; if (w.tabs & 1) a.push("daily"); if (w.tabs & 2) a.push("poem"); return a; }
  /* The tab the reader likes, or the nearest one this word has. */
  function tabOf(w) { var a = tabsOf(w); return !me.tab || a.indexOf(me.tab) >= 0 ? me.tab : a[1]; }
  function poemPanel(w, box) {
    var f = findPoem(w);
    if (!(f && f.whole) && DATA.literature.at[w.s] != null) return linePanel(w, box);
    if (!f) { box.appendChild(el("p", "", tr("noLit"))); return; }
    if (!f.whole) box.appendChild(el("p", "small", tr("noWhole")));
    var p = f.p, all = DATA.literature, vi = me.lang === "vi" ? all.poemsVi[all.poems.indexOf(p)] : null, simp = me.script === "s", key = "", g = el("div", "poem");
    p[6].forEach(function (line, i) {
      var at = plainForm(line).indexOf(f.key), text = simp ? p[7][i] : line, z = el("span", "", null, zhLang());
      if (at < 0) z.textContent = text;
      else {
        key = text.substr(at, f.key.length);
        z.appendChild(D.createTextNode(text.slice(0, at))); z.appendChild(el("mark", "", key)); z.appendChild(D.createTextNode(text.slice(at + f.key.length)));
      }
      g.appendChild(z); g.appendChild(el("span", "en", vi ? vi[1][i] : p[8][i]));
    });
    box.appendChild(g);
    var by = el("p", "small"); by.appendChild(el("span", "", p[simp ? 1 : 0], zhLang()));
    by.appendChild(D.createTextNode(tr("by", vi ? vi[0] : p[5], vi && all.names[p[2]] ? all.names[p[2]][1] : p[4])));
    by.appendChild(el("span", "", p[simp ? 3 : 2], zhLang())); by.appendChild(D.createTextNode("."));
    by.appendChild(D.createTextNode((!f.whole || f.key.length === 1 ? tr("oneChar", key) : "") + tr("free")));
    box.appendChild(by);
  }
  /* An everyday sentence with its translation, and who wrote each. */
  function dailyPanel(w, box) {
    var n = DATA.sentences.at[w.s], at = n % 64, d = DATA.sentences.list[(n - at) / 64], vi = me.lang === "vi", text = me.script === "s" && d[1] || d[0], len = w.t.length;
    var q = el("p", "quote", null, zhLang());
    q.appendChild(D.createTextNode(text.slice(0, at))); q.appendChild(el("mark", "", text.substr(at, len))); q.appendChild(D.createTextNode(text.slice(at + len)));
    q.appendChild(D.createTextNode(" ")); q.appendChild(listenButton("listenLine", "s/" + d[4], d[1] || d[0]));
    box.appendChild(q); box.appendChild(el("p", "line-py", d[8], "zh-Latn-pinyin")); box.appendChild(el("p", "said-as", vi ? d[3] : d[2]));
  }
  /* Who wrote the sentence on the page: shown in "About". */
  function creditNow() {
    var w = byWord[me.cur], all = DATA.sentences, p = $("about-" + me.lang).querySelector(".now-by"); p.hidden = true; if (!w || !(w.tabs & 1)) return;
    if (!all) { need("sentences").then(creditNow, function () { /* the names are listed below in any case */ }); return; }
    p.hidden = false;
    var n = all.at[w.s], at = n % 64, d = all.list[(n - at) / 64], vi = me.lang === "vi", a = el("a", "", "Tatoeba " + d[4]); p.textContent = tr("nowBy") + " ";
    p.appendChild(el("span", "", me.script === "s" && d[1] || d[0], zhLang()));
    p.appendChild(D.createTextNode(" " + (vi && d[7] < 0 ? tr("dailyAI", all.by[d[5]]) : tr("dailyBy", all.by[d[5]], all.by[d[vi ? 7 : 6]])) + " "));
    a.href = "https://tatoeba.org/en/sentences/show/" + d[4]; a.target = "_blank"; a.rel = "noopener"; p.appendChild(a); p.appendChild(D.createTextNode("."));
  }
  /* One line from a book or a longer poem, with help for its words. */
  function linePanel(w, box) {
    var all = DATA.literature, n = all.at[w.s], at = n % 64, one = all.lines[(n - at) / 64], k = all.books[one[1]], simp = me.script === "s", by = el("p", "small"), q = el("p", "quote", null, zhLang());
    var text = simp ? one[3] || toSimp(one[0]) : one[0], len = w.t.length, who = all.authors[k[2]], name = all.names[who];
    q.appendChild(D.createTextNode(text.slice(0, at))); q.appendChild(el("mark", "", text.substr(at, len))); q.appendChild(D.createTextNode(text.slice(at + len)));
    box.appendChild(q);
    by.appendChild(el("span", "", "\u300a" + k[simp ? 1 : 0] + "\u300b", zhLang()));
    by.appendChild(D.createTextNode(" " + (name ? name[me.lang === "vi" ? 1 : 0] + " " : ""))); by.appendChild(el("span", "", simp ? toSimp(who) : who, zhLang()));
    by.appendChild(D.createTextNode("." + (k[3] ? tr("tang") : ""))); box.appendChild(by);
    var help = one[2].split(" ").filter(function (s) { return s !== w.s && byWord[s]; });
    if (help.length) {
      var dl = el("dl", "help");
      help.forEach(function (s) {
        var o = byWord[s], dd = el("dd"); dl.appendChild(el("dt", "", simp ? s : o.t, zhLang()));
        dd.appendChild(el("span", "", o.p, "zh-Latn-pinyin")); dd.appendChild(D.createTextNode("  " + meaningOf(o))); dl.appendChild(dd);
      });
      box.appendChild(el("p", "small", tr("helpHead"))); box.appendChild(dl);
    }
    box.appendChild(el("p", "small", tr("noTrans").trim()));
  }
  function toSimp(t) { return Array.from(t).map(function (c) { return SIMP[c] || c; }).join(""); }

  /* ---- how to write it: stroke drawings, fetched once and then kept ---- */
  var STROKE_BASE = "https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0.1/", KEY_STROKES = "word-a-day-strokes";
  var ink = obj(load(KEY_STROKES)), inkFor = "", inkPick = 0, clipN = 0, inkFailed = {}, inkAsked = {};
  function goodInk(d) {
    return d && Array.isArray(d.strokes) && Array.isArray(d.medians) && d.strokes.length > 0 && d.strokes.length === d.medians.length &&
      d.strokes.every(function (s) { return typeof s === "string" && /^[MLQCZ\d\s.,-]+$/.test(s); }) &&
      d.medians.every(function (m) { return Array.isArray(m) && m.length > 1 && m.every(function (q) { return Array.isArray(q) && isFinite(q[0]) && isFinite(q[1]); }); });
  }
  function keepInk(c, d) {
    ink[c] = { strokes: d.strokes, medians: d.medians };
    var ks = Object.keys(ink); while (ks.length > 300) delete ink[ks.shift()];
    try { localStorage.setItem(KEY_STROKES, JSON.stringify(ink)); } catch (e) { /* drawn now, fetched again next time */ }
  }
  function fetchInk(c) {
    if (inkAsked[c]) return;
    inkAsked[c] = 1; delete inkFailed[c];
    var stop = window.AbortController ? new AbortController() : null, timer = setTimeout(function () { if (stop) stop.abort(); }, 15000);
    fetch(STROKE_BASE + encodeURIComponent(c) + ".json", stop ? { signal: stop.signal } : {})
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (d) { if (!goodInk(d)) throw new Error("The stroke drawing is not in the expected form"); keepInk(c, d); })
      .catch(function (e) { inkFailed[c] = 1; if (window.console) console.warn("Strokes:", e); })
      .then(function () { clearTimeout(timer); delete inkAsked[c]; if (me.tab === "about" && inkBox.isConnected) renderInk(byWord[me.cur]); });
  }
  function sv(tag, attrs, into) { var n = D.createElementNS("http://www.w3.org/2000/svg", tag); for (var k in attrs) n.setAttribute(k, attrs[k]); if (into) into.appendChild(n); return n; }
  function sheet(cls, label) {
    var s = sv("svg", { viewBox: "0 0 1024 1024", "class": cls, role: "img", "aria-label": label });
    if (cls) sv("path", { d: "M512 0V1024M0 512H1024", "class": "guide" }, s);
    return { svg: s, g: sv("g", { transform: "translate(0,900) scale(1,-1)" }, s) };   /* the drawings count upward from the baseline */
  }
  function bigSheet(c, d) {
    var s = sheet("big", tr("strokeBig", c)), at = 0.35;
    d.strokes.forEach(function (p) { sv("path", { d: p, "class": reduce ? "done" : "ghost" }, s.g); });
    if (!reduce) d.strokes.forEach(function (p, i) {
      var id = "ink" + (++clipN), m = d.medians[i], len = 0;
      for (var k = 1; k < m.length; k++) len += Math.hypot(m[k][0] - m[k - 1][0], m[k][1] - m[k - 1][1]);
      sv("path", { d: p }, sv("clipPath", { id: id }, s.g));
      len = Math.ceil(len); var secs = 0.22 + len / 1300;
      var b = sv("path", { d: "M" + m.map(function (q) { return q[0] + " " + q[1]; }).join("L"), "class": "brush", "clip-path": "url(#" + id + ")", "stroke-dasharray": len + " " + (len + 400), "stroke-dashoffset": len + 2 }, s.g);
      b.style.animationDuration = secs.toFixed(2) + "s"; b.style.animationDelay = at.toFixed(2) + "s";
      at += secs + 0.28;
    });
    return s.svg;
  }
  function writePanel(w, box) {
    var cs = eachChar(shown(w)), word = shown(w);
    if (inkFor !== word) { inkFor = word; inkPick = 0; inkFailed = {}; }
    var c = cs[inkPick], d = ink[c], bar = el("div", "pick");
    if (cs.length > 1) cs.forEach(function (x, i) {
      var b = el("button", "quiet-btn", x, zhLang()); b.type = "button"; b.setAttribute("aria-pressed", i === inkPick ? "true" : "false");
      b.setAttribute("aria-label", tr("inkShow", x));
      b.addEventListener("click", function () { inkPick = i; renderInk(w); var again = $("panel").querySelectorAll(".pick [lang]")[i]; if (again) again.focus(); }); bar.appendChild(b);
    });
    if (!goodInk(d)) {
      if (cs.length > 1) box.appendChild(bar);
      if (inkFailed[c]) {
        var p = el("p", "", tr("inkFail", c)), r = el("button", "quiet-btn", tr("retry")); r.type = "button";
        r.addEventListener("click", function () { delete inkFailed[c]; renderInk(w); }); p.appendChild(r); box.appendChild(p);
      } else { box.appendChild(el("p", "small", tr("inkWait"))); fetchInk(c); }
      return;
    }
    var n = d.strokes.length, row = el("div", "write"), big = el("div"), ol = el("ol", "steps");
    bar.appendChild(el("span", "small", tr(n === 1 ? "stroke1" : "strokes", n)));
    if (!reduce) {
      var again = el("button", "quiet-btn", tr("redraw")); again.type = "button";
      again.addEventListener("click", function () { big.replaceChild(bigSheet(c, d), big.firstChild); }); bar.appendChild(again);
    }
    box.appendChild(bar);
    big.appendChild(bigSheet(c, d)); row.appendChild(big);
    d.strokes.forEach(function (_, i) {
      var li = el("li"), s = sheet("", tr("strokeN", i + 1));
      for (var k = 0; k <= i; k++) sv("path", { d: d.strokes[k], "class": k === i ? "fresh" : "done" }, s.g);
      li.appendChild(s.svg); ol.appendChild(li);
    });
    row.appendChild(ol); box.appendChild(row);
  }

  var panelKey = "";
  var inkBox = el("div");
  function renderInk(w) { inkBox.textContent = ""; if (w) writePanel(w, inkBox); }
  /* What each tab needs before it can be shown; a line from a book explains words of any level. */
  var KIT = { about: ["characters"], daily: ["sentences"], poem: ["literature"].concat(LEVELS.map(function (n) { return "hsk" + n; })) }, kitFailed = "";
  function kitHere(tab) { return KIT[tab].every(function (f) { return DATA[f]; }) && (tab !== "poem" || !!order.length); }
  function getKit(tab) { return Promise.all(KIT[tab].map(need)).then(function () { if (tab === "poem") return allLevels(); }); }
  function failNote(box, again) {
    var p = el("p", "", tr("noWords") + " "), b = el("button", "quiet-btn", tr("retry")); b.type = "button";
    b.addEventListener("click", again); p.appendChild(b); box.appendChild(p);
  }
  function renderPanel(w) {
    var box = $("panel"), tab = w ? tabOf(w) : "", has = w ? tabsOf(w) : [], key = w ? [tab, me.lang, me.script, w.s, !tab || kitHere(tab), kitFailed].join("|") : "";
    $("tabs").hidden = !w;
    ["about", "daily", "poem"].forEach(function (k) { $("tab-" + k).hidden = has.indexOf(k) < 0; $("tab-" + k).setAttribute("aria-expanded", tab === k ? "true" : "false"); });
    if (key === panelKey) return;   /* marking a word does not restart the drawing */
    panelKey = key; box.textContent = ""; box.hidden = !tab;
    if (tab && !kitHere(tab)) {
      if (kitFailed === tab) failNote(box, function () { kitFailed = ""; renderPanel(w); });
      else {
        box.appendChild(el("p", "small", tr("loading")));
        getKit(tab).then(function () { kitFailed = ""; }, function () { kitFailed = tab; }).then(function () { renderCard(); });
      }
      return;
    }
    if (tab === "daily") dailyPanel(w, box);
    if (tab === "poem") poemPanel(w, box);
    if (tab === "about") {
      var two = el("div", "both"), left = el("div"), right = el("section"), h = el("h2", "", tr("how"));
      h.id = "inkHead"; right.setAttribute("aria-labelledby", "inkHead");
      aboutPanel(w, left); right.appendChild(h); right.appendChild(inkBox); two.appendChild(left); two.appendChild(right); box.appendChild(two); renderInk(w);
    }
  }
  ["about", "daily", "poem"].forEach(function (k) {
    $("tab-" + k).addEventListener("click", function () { me.tab = tabOf(byWord[me.cur]) === k ? "" : k; remember(); renderPanel(byWord[me.cur]); });
  });
  function say(s) { $("said").textContent = s; }

  $("next").addEventListener("click", function () {
    if (me.day !== today()) settleDay(); else nextWord();
    say(""); renderCard();
  });
  $("know").addEventListener("click", function () {
    var s = me.cur, l = me.later[s];
    if (asking()) {
      if (l.n + 1 < WAITS.length) { l.n++; l.due = plusDays(today(), WAITS[l.n]); say(tr("saidDays", WAITS[l.n])); }
      else { delete me.later[s]; me.known[s] = 1; say(tr("saidDone")); }
      answered = true;
    } else if (me.known[s]) { delete me.known[s]; say(tr("unmark")); }
    else { me.known[s] = 1; delete me.later[s]; say(tr("saidKnow")); }
    remember(); keepSafe(); renderCard();
  });
  $("later").addEventListener("click", function () {
    var s = me.cur;
    if (asking()) { me.later[s] = { n: 0, due: plusDays(today(), 1) }; answered = true; say(tr("saidForgot")); }
    else if (me.later[s]) { delete me.later[s]; say(tr("unmark")); }
    else { me.later[s] = { n: 0, due: plusDays(today(), 1) }; delete me.known[s]; say(tr("saidLater")); }
    remember(); keepSafe(); renderCard();
  });
  /* Ask the browser not to clear this page's memory when space runs short.
     Firefox would interrupt with a question, so it is left alone. */
  var asked = false;
  function keepSafe() {
    if (asked || /firefox/i.test(navigator.userAgent) || !navigator.storage || !navigator.storage.persist) return;
    asked = true; navigator.storage.persist().catch(function () { /* saving still works */ });
  }
  $("hear").addEventListener("click", function () { var w = byWord[me.cur]; if (w) play(wordFile(w.s), MUTE[w.s] ? "" : SOUNDS[w.s] || w.s, this); });
  $("test").addEventListener("click", function () { me.test = me.test ? 0 : 1; answered = false; hush(); say(""); remember(); renderCard(); });
  $("answer").addEventListener("click", function () { answered = true; renderCard(); $("next").focus({ preventScroll: true }); });
  ["t", "s"].forEach(function (k) { $("script-" + k).addEventListener("click", function () { me.script = k; remember(); renderCard(); }); });
  ["en", "vi"].forEach(function (k) { $("lang-" + k).addEventListener("click", function () { me.lang = k; remember(); say(""); renderCard(); }); });
  /* ---- the two windows over the page ---- */
  function openBox(box) { if (box.open) return; if (box.showModal) box.showModal(); else box.setAttribute("open", ""); box.scrollTop = 0; }
  function closeBox(box) { if (box.close) box.close(); else box.removeAttribute("open"); }
  [["about", "aboutBtn", "aboutClose"], ["mine", "mineBtn", "mineClose"]].forEach(function (a) {
    var box = $(a[0]);
    $(a[1]).addEventListener("click", function () { if (a[0] === "mine") { note = ""; form = ""; renderMine(); } else creditNow(); openBox(box); });
    $(a[2]).addEventListener("click", function () { closeBox(box); });
    box.addEventListener("click", function (e) {   /* a tap beside the window closes it */
      var r = box.getBoundingClientRect();
      if (e.target === box && box.close && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) box.close();
    });
  });

  /* ======================= each person's progress =======================
     Everything stays in this browser. A backup file or a link carries a copy to
     another device; the link holds the progress itself, after the #, which a
     browser never sends to the website. */
  var note = "", form = "", incoming = null, linkText = "";
  function nameOf(id) { var p = people.list.filter(function (x) { return x.id === id; })[0]; return p && p.name || tr("me"); }
  function ownName() { return people.list.filter(function (x) { return x.id === who; })[0].name; }
  function tidyName(s) { return String(s == null ? "" : s).replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, 24); }
  function useMe() {
    words = lists[me.level]; answered = false;
    if (goodScene(me.scene)) { scene = me.scene; applyLook(); } else me.scene = scene;
    settleDay(); say(""); renderCard();
  }
  function switchTo(id, fresh) {
    remember(); var was = me; who = id; me = fresh || readState();
    if (!me.cur) { me.lang = was.lang; me.script = was.script; }
    savePeople(); remember(); useMe();
  }
  function addPerson(name, fresh) {
    var id = Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
    var base = tidyName(name) || tr("me"), n = base, k = 2;
    while (people.list.some(function (p) { return (p.name || tr("me")) === n; })) n = base.slice(0, 20) + " " + k++;   /* no two people with one name */
    people.list.push({ id: id, name: n }); switchTo(id, fresh);
  }
  function removePerson() {
    if (people.list.length < 2) return;
    var gone = who; people.list = people.list.filter(function (p) { return p.id !== gone; });
    who = people.list[0].id; try { localStorage.removeItem(placeOf(gone)); } catch (e) { /* nothing kept */ }
    me = readState(); savePeople(); useMe();
  }
  /* Progress as plain data: the marked words themselves. */
  function packed() {
    var l = {}; Object.keys(me.later).forEach(function (s) { l[s] = [me.later[s].n, me.later[s].due]; });
    return { app: "leaflight", v: 1, name: ownName(), saved: today(), level: me.level, known: Object.keys(me.known), later: l, seen: Object.keys(me.seen) };
  }
  function unpacked(d) {
    if (!d || d.app !== "leaflight" || d.v !== 1 || !Array.isArray(d.known) || !Array.isArray(d.seen)) return null;
    var r = { name: tidyName(d.name), level: LEVELS.indexOf(d.level) >= 0 ? d.level : 1, known: {}, seen: {}, later: {} }, l = obj(d.later);
    d.seen.concat(d.known).forEach(function (s) { if (byWord[s]) r.seen[s] = 1; });
    d.known.forEach(function (s) { if (byWord[s]) r.known[s] = 1; });
    Object.keys(l).forEach(function (s) { var a = l[s]; if (byWord[s] && !r.known[s] && Array.isArray(a) && DATE.test(a[1])) { r.later[s] = { n: Math.min(2, Math.max(0, a[0] | 0)), due: a[1] }; r.seen[s] = 1; } });
    return r;
  }
  /* The same, small enough for a link: two bits for each word in the page's
     order, then the reviews, then a check number against a cut-off link. */
  function checkOf(b) { var h = 2166136261; for (var i = 0; i < b.length; i++) h = Math.imul(h ^ b[i], 16777619); return h >>> 0; }
  function dayNumber(d) { var a = d.split("-"); return Math.round(Date.UTC(+a[0], a[1] - 1, +a[2]) / 864e5); }
  function dayText(n) { return new Date(n * 864e5).toISOString().slice(0, 10); }
  function toCode() {
    var b = [1, me.level], name = unescape(encodeURIComponent(ownName())).slice(0, 96), back = Object.keys(me.later).filter(function (s) { return byWord[s]; }), at = {};
    b.push(name.length); for (var i = 0; i < name.length; i++) b.push(name.charCodeAt(i));
    order.forEach(function (s, i) { if (at[s] == null) at[s] = i; });
    b.push(back.length >> 8, back.length & 255);
    back.forEach(function (s) { var d = dayNumber(me.later[s].due); b.push(at[s] >> 8, at[s] & 255, me.later[s].n, d >> 8, d & 255); });
    var bits = []; for (var k = 0; k < Math.ceil(order.length / 4); k++) bits.push(0);
    order.forEach(function (s, i) { if (at[s] === i) bits[i >> 2] |= ((me.known[s] ? 2 : 0) | (me.seen[s] ? 1 : 0)) << (i & 3) * 2; });
    while (bits.length && !bits[bits.length - 1]) bits.pop();
    b = b.concat(bits); var h = checkOf(b); b.push(h >>> 24, h >>> 16 & 255, h >>> 8 & 255, h & 255);
    var t = ""; b.forEach(function (x) { t += String.fromCharCode(x); });
    return btoa(t).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function fromCode(c) {
    try {
      var t = atob(c.replace(/-/g, "+").replace(/_/g, "/")), b = []; for (var i = 0; i < t.length; i++) b.push(t.charCodeAt(i));
      var h = b.splice(-4); if (checkOf(b) !== ((h[0] << 24 | h[1] << 16 | h[2] << 8 | h[3]) >>> 0) || b[0] !== 1) return null;
      var p = 3, name = ""; while (name.length < b[2]) name += String.fromCharCode(b[p++]);
      try { name = decodeURIComponent(escape(name)); } catch (e) { name = ""; }
      var d = { app: "leaflight", v: 1, name: name, level: b[1], known: [], seen: [], later: {} }, n = b[p] << 8 | b[p + 1]; p += 2;
      for (; n > 0; n--, p += 5) d.later[order[b[p] << 8 | b[p + 1]]] = [b[p + 2], dayText(b[p + 3] << 8 | b[p + 4])];
      order.forEach(function (s, i) { var v = (b[p + (i >> 2)] || 0) >> (i & 3) * 2; if (v & 1) d.seen.push(s); if (v & 2) d.known.push(s); });
      return unpacked(d);
    } catch (e) { return null; }
  }
  /* Two sets of progress put together: nothing marked on either side is lost. */
  function mergeIn(d) {
    Object.keys(d.seen).forEach(function (s) { me.seen[s] = 1; });
    Object.keys(d.known).forEach(function (s) { me.known[s] = 1; delete me.later[s]; });
    Object.keys(d.later).forEach(function (s) { var l = me.later[s], o = d.later[s]; if (!me.known[s] && (!l || o.n > l.n || o.n === l.n && o.due < l.due)) me.later[s] = o; });
    remember(); renderCard();
  }
  var onSite = /^https?:$/.test(location.protocol) && !/^(localhost|127\.|\[::1\])/.test(location.hostname);
  function button(label, fn, cls) { var b = el("button", cls || "pill", label); b.type = "button"; b.addEventListener("click", fn); return b; }
  function redo(text) { note = text || ""; form = ""; renderMine(); }
  function renderMine() {
    var box = $("mineBody"); box.textContent = "";
    function row() { var r = el("div", "row"); for (var i = 0; i < arguments.length; i++) if (arguments[i]) r.appendChild(arguments[i]); box.appendChild(r); return r; }
    $("mineSaid").textContent = note;
    if (!order.length) {
      box.appendChild(el("p", "", tr("loading")));
      allLevels().then(renderMine, function () { box.textContent = ""; failNote(box, renderMine); });
      return;
    }
    if (incoming) {
      var got = incoming; box.appendChild(el("p", "", tr("found", got.name || tr("me"), Object.keys(got.known).length, Object.keys(got.later).length)));
      row(button(tr("addTo", nameOf(who)), function () { incoming = null; mergeIn(got); redo(tr("added")); }, "pill main"),
        button(tr("asNew"), function () {
          incoming = null; var f = readState("none"); f.lang = me.lang; f.script = me.script; f.level = got.level; f.known = got.known; f.seen = got.seen; f.later = got.later;
          addPerson(got.name, f); redo(tr("added"));
        }), button(tr("cancel"), function () { incoming = null; redo(); }));
      return;
    }
    box.appendChild(el("p", "", tr("mineNote")));
    box.appendChild(el("h3", "", tr("countsHead", nameOf(who))));
    var ul = el("ul", "counts"); LEVELS.forEach(function (n) { ul.appendChild(el("li", "", tr("counts", n, lists[n].filter(function (w) { return me.known[w.s]; }).length, lists[n].length))); }); box.appendChild(ul);
    box.appendChild(el("h3", "", tr("peopleHead"))); box.appendChild(el("p", "", tr("peopleNote")));
    var ppl = row(); ppl.setAttribute("role", "group"); ppl.setAttribute("aria-label", tr("peopleHead"));
    people.list.forEach(function (p) {
      var b = button(p.name || tr("me"), function () { if (p.id !== who) { switchTo(p.id); redo(); var on = $("mineBody").querySelector('[aria-pressed="true"]'); if (on) on.focus(); } });
      b.setAttribute("aria-pressed", p.id === who ? "true" : "false"); ppl.appendChild(b);
    });
    if (form === "add" || form === "rename") {
      var f = el("form", "row"), lab = el("label", "", tr("nameLabel")), inp = el("input"), ok = el("button", "pill main", tr("saveName")), kind = form;
      inp.type = "text"; inp.maxLength = 24; inp.autocomplete = "off"; if (form === "rename") inp.value = nameOf(who); lab.appendChild(inp); ok.type = "submit";
      f.appendChild(lab); f.appendChild(ok); f.appendChild(button(tr("cancel"), function () { redo(); }));
      f.addEventListener("submit", function (e) {
        e.preventDefault(); var v = tidyName(inp.value); if (!v) { inp.focus(); return; }
        if (kind === "add") addPerson(v); else { people.list.forEach(function (p) { if (p.id === who) p.name = v; }); savePeople(); }
        redo();
      });
      box.appendChild(f); inp.focus();
    } else if (form === "remove") {
      box.appendChild(el("p", "", tr("sureRemove", nameOf(who))));
      var no = button(tr("cancel"), function () { redo(); }); row(button(tr("yesRemove"), function () { removePerson(); redo(); }), no); no.focus();
    } else row(button(tr("addPerson"), function () { note = ""; form = "add"; renderMine(); }, "quiet-btn"), button(tr("rename"), function () { note = ""; form = "rename"; renderMine(); }, "quiet-btn"),
      people.list.length > 1 && button(tr("removePerson"), function () { note = ""; form = "remove"; renderMine(); }, "quiet-btn"));
    box.appendChild(el("h3", "", tr("moveHead")));
    row(button(tr("saveFile"), saveFile), button(tr("loadFile"), function () { $("filePick").value = ""; $("filePick").click(); }), onSite && button(tr("copyLink"), copyLink));
    if (linkText) { var a = el("textarea"); a.readOnly = true; a.rows = 3; a.value = linkText; a.setAttribute("aria-label", tr("linkManual")); box.appendChild(a); a.focus(); a.select(); linkText = ""; }
    box.appendChild(el("p", "", tr("moveNote") + (onSite ? "" : " " + tr("linkLocal"))));
  }
  function saveFile() {
    var a = el("a"), url = URL.createObjectURL(new Blob([JSON.stringify(packed(), null, 1)], { type: "application/json" }));
    a.href = url; a.download = "leaflight-" + (nameOf(who).replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "progress") + "-" + today() + ".json";
    D.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 4000); redo(tr("fileSaved"));
  }
  $("filePick").addEventListener("change", function () {
    var f = this.files && this.files[0]; if (!f) return;
    if (f.size > 2e6) return redo(tr("badFile"));
    var r = new FileReader();
    r.onload = function () { var d = null; try { d = unpacked(JSON.parse(r.result)); } catch (e) { /* told below */ } incoming = d; redo(d ? "" : tr("badFile")); };
    r.onerror = function () { redo(tr("badFile")); }; r.readAsText(f);
  });
  function copyLink() {
    var url = location.href.split("#")[0] + "#progress=" + toCode();
    function byHand() { linkText = url; redo(tr("linkManual")); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(function () { redo(tr("linkCopied")); }, byHand); else byHand();
  }
  /* A progress link was opened: ask what to do with it, and take it out of the address. */
  function readLink() {
    var m = /^#progress=(.*)$/.exec(location.hash); if (!m) return;
    if (!order.length) { allLevels().then(readLink, function () { say(tr("noWords")); }); return; }
    try { history.replaceState(null, "", location.href.split("#")[0]); } catch (e) { location.hash = ""; }
    incoming = fromCode(m[1]); note = incoming ? "" : tr("badLink"); form = ""; renderMine(); openBox($("mine"));
  }
  window.addEventListener("hashchange", readLink);
  $("mine").addEventListener("close", function () { incoming = null; });

  /* The same page open in two tabs shares one memory. */
  window.addEventListener("storage", function (e) {
    if (!order.length) { allLevels().then(function () { fromOtherTab(e); }, function () { /* read again when the page is next opened */ }); return; }
    fromOtherTab(e);
  });
  function fromOtherTab(e) {
    if (e.key === KEY_PEOPLE) {
      var p = readPeople(); people.list = p.list;
      if (!p.list.some(function (x) { return x.id === who; })) { who = p.cur; me = readState(); useMe(); }
      if ($("mine").open && !form && !incoming) renderMine();
    } else if (e.key === placeOf(who) && e.newValue) {
      me = readState(); words = lists[me.level]; if (goodScene(me.scene)) { scene = me.scene; applyLook(); } renderCard();
    }
  }
  D.addEventListener("visibilitychange", function () { if (!D.hidden && words.length && me.day !== today()) { settleDay(); say(""); renderCard(); } });

  /* Choosing a level brings a word from it at once. */
  var wanted = 0;
  function chooseLevel(n) {
    wanted = n; if (n === me.level) return;
    if (!lists[n]) {
      say(tr("loading"));
      getLevel(n).then(function () { if (wanted === n) chooseLevel(n); }, function () { if (wanted === n) say(tr("noWords")); });
      return;
    }
    me.level = n; words = lists[n]; say("");
    var f = firstNew(); if (f) show(f, "new"); else nextWord();
    renderCard();
  }
  LEVELS.forEach(function (n) { $("level-" + n).addEventListener("click", function () { chooseLevel(n); }); });
  function startWords() {
    /* earlier versions fetched the word list and kept it here */
    try { localStorage.removeItem("word-a-day-list"); LEVELS.forEach(function (n) { localStorage.removeItem("word-a-day-list-" + n); }); } catch (e) { /* nothing kept */ }
    openWords();
  }
  function openWords() {
    var slow = setTimeout(function () { notice(tr("loading")); }, 900);
    setLang(); notice("");
    /* The word on the page, or one put aside, may be from another level. */
    function elsewhere() { return me.cur && !byWord[me.cur] || Object.keys(me.later).some(function (s) { return !byWord[s]; }); }
    getLevel(me.level).then(function () { if (elsewhere()) return allLevels(); }).then(function () {
      clearTimeout(slow); words = lists[me.level]; settleDay(); renderCard(); readLink();
      /* Then the rest, one after another: what the open tab needs comes first. */
      var rest = me.tab === "daily" ? ["sentences", "characters", "literature"] : ["characters", "sentences", "literature"];
      rest.reduce(function (p, f) { return p.then(function () { return need(f); }); }, Promise.resolve()).then(allLevels).catch(function () { /* asked for again when it is needed */ });
    }, function () {
      clearTimeout(slow); notice(tr("noWords") + " ", openWords);
    });
  }
  function notice(text, again) {
    $("noticeText").textContent = text; $("notice").hidden = !text;
    if (again) { var b = el("button", "quiet-btn", tr("retry")); b.type = "button"; b.addEventListener("click", again); $("noticeText").appendChild(b); }
  }

  D.addEventListener("keydown", function (e) { if (e.key === "Escape" && sitting) stand(); });

  /* ---- sitting: the words step back and the shade leans in ---- */
  var sitting = false, sitTimer = 0;
  function sit() {
    sitting = true; $("topBar").inert = $("card").inert = true; hush(); page.classList.add("is-sitting", "just-sat"); root.classList.add("k-sitting"); tgt.sit = 1; wake();
    clearTimeout(sitTimer); sitTimer = setTimeout(function () { page.classList.remove("just-sat"); }, 4200);
  }
  function stand() { sitting = false; $("topBar").inert = $("card").inert = false; page.classList.remove("is-sitting", "just-sat"); root.classList.remove("k-sitting"); tgt.sit = 0; wake(); }
  tgt.sit = 0;

  /* The wall answers two ways. A tap hides the words, and the next tap brings
     the words back . A drag sends the
     wind in, the way the finger went, as hard as it went. */
  var press = null;
  /* Is there a word, a button or a drawing here, or within a finger's slip of it?
     Everything else is wall, also between the lines. */
  function onWords(x, y) {
    return [[0, 0], [-10, 0], [10, 0], [0, -10], [0, 10]].some(function (o) {
      var px = x + o[0], py = y + o[1], t = D.elementFromPoint(px, py); if (!t) return false;
      if (t.closest("button, a, input, label, summary, dialog, svg")) return true;
      return [].some.call(t.childNodes, function (n) {
        if (n.nodeType !== 3 || !n.data.trim()) return false;
        var r = D.createRange(); r.selectNodeContents(n);
        return [].some.call(r.getClientRects(), function (b) { return px >= b.left && px <= b.right && py >= b.top && py <= b.bottom; });
      });
    });
  }
  D.addEventListener("pointerdown", function (e) {
    if (e.button > 0 || press) return;
    if (!sitting && (D.querySelector("dialog[open]") || onWords(e.clientX, e.clientY))) return;
    if (e.pointerType === "mouse") e.preventDefault();   /* no text selection while dragging */
    var now = performance.now();
    press = { id: e.pointerId, x: e.clientX, y: e.clientY, t: now, lx: e.clientX, ly: e.clientY, lt: now, vx: 0, vy: 0, stirred: false, dragged: false };
  });
  D.addEventListener("pointermove", function (e) {
    if (!press || e.pointerId !== press.id) return;
    var now = performance.now(), dx = e.clientX - press.x, dy = e.clientY - press.y;
    if (!press.dragged && dx * dx + dy * dy < 100) return;
    press.dragged = true;
    var dt = Math.max(8, now - press.lt), x0 = press.lx / U - cur.sx, y0 = press.ly / U - cur.sy, x1 = e.clientX / U - cur.sx, y1 = e.clientY / U - cur.sy;
    /* the finger's speed in points a second, smoothed a little */
    press.vx = press.vx * 0.5 + (x1 - x0) / dt * 500; press.vy = press.vy * 0.5 + (y1 - y0) / dt * 500;
    press.lx = e.clientX; press.ly = e.clientY; press.lt = now;
    if (reduce) return;
    var sp = Math.sqrt(press.vx * press.vx + press.vy * press.vy); if (sp < 20) return;
    var k = 1.15 * Math.min(1, 1600 / sp);   /* the air runs a little ahead of the hand */
    if (!air) airGrid();
    if (stirs.length < 48) stirs.push([x0, y0, x1, y1, press.vx * k, press.vy * k]);
    airOn = true; press.stirred = true; wake();
  });
  function letGo(e, cancelled) {
    if (!press || e.pointerId !== press.id) return;
    var p = press; press = null;
    if (p.stirred) return;
    if (cancelled || p.dragged || performance.now() - p.t > 600) return;
    if (sitting) stand(); else sit();
  }
  D.addEventListener("pointerup", function (e) { letGo(e, false); });
  D.addEventListener("pointercancel", function (e) { letGo(e, true); });

  /* ---- start ---- */
  /* The first frame is drawn before anything else is asked of the browser:
     words and paper grain follow. */
  measureView();
  scene = me.scene = goodScene(me.scene) ? me.scene : dealScene(me.pack);
  applyLook(true);
  styleLayers();
  drawLayer(far); drawLayer(near);
  if (!reduce) { far.fade = near.fade = 1; }
  startWords();
  wake();
  setTimeout(function () { booted = true; setGrain(); }, 80);

  var resizeTimer = 0;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      var w0 = vw, h0 = vh; measureView();
      /* A phone's address bar comes and goes; only a real change regrows. */
      var regrow = Math.abs(vw - w0) > 2 || Math.abs(vh - h0) > h0 * 0.14;
      layers.forEach(function (L) { if (regrow) setStand(L, L.plantId); else buildAtlas(L); L.dirty = true; });
      applyLook(false); wake();
    }, 160);
  });
  D.addEventListener("visibilitychange", function () { if (!D.hidden) wake(); });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) { visible = es[es.length - 1].isIntersecting; if (visible) wake(); }).observe(shadeHost);
  }
  if (window.matchMedia) {
    var mr = matchMedia("(prefers-reduced-motion: reduce)");
    var onMotion = function () { reduce = mr.matches; applyLook(true); layers.forEach(function (L) { L.dirty = true; }); wake(); };
    if (mr.addEventListener) mr.addEventListener("change", onMotion); else if (mr.addListener) mr.addListener(onMotion);
  }
})();
