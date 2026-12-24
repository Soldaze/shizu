(function (root) {
  'use strict';
  function tint(rgb) {
    const [r, g, b] = rgb;
    const light = Math.max(r, g, b);
    const low = Math.min(r, g, b);
    const warm = r > b * 1.12 && g > b * 1.12 && g > r * 0.48;
    const shadow = warm ? [84, 61, 21] : [52, 35, 86];
    const middle = warm ? [243, 201, 138] : [170, 143, 229];
    const highlight = warm ? [255, 241, 211] : [241, 232, 255];
    const brightness = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const tone = Math.max(0, Math.min(1, brightness * 0.7 + light * 0.3));
    const t = tone < 0.55 ? tone / 0.55 : (tone - 0.55) / 0.45;
    const from = tone < 0.55 ? shadow : middle;
    const to = tone < 0.55 ? middle : highlight;
    const saturation = light ? (light - low) / light : 0;
    return from.map((v, i) => (v + (to[i] - v) * t) / 255 * (0.96 + saturation * 0.04));
  }
  function themeSakura(data) {
    function colour(values) {
      if (Array.isArray(values) && values.length >= 3 && values.every(v => typeof v === 'number')) values.splice(0, 3, ...tint(values));
    }
    function visit(node) {
      if (!node || typeof node !== 'object') return;
      if ((node.ty === 'fl' || node.ty === 'st') && node.c) {
        if (node.c.a === 0) colour(node.c.k);
        else (node.c.k || []).forEach(key => { colour(key.s); colour(key.e); });
      }
      if ((node.ty === 'gf' || node.ty === 'gs') && node.g?.k) {
        const stops = values => {
          if (!Array.isArray(values)) return;
          for (let i = 0; i < node.g.p * 4; i += 4) values.splice(i + 1, 3, ...tint(values.slice(i + 1, i + 4)));
        };
        if (node.g.k.a === 0) stops(node.g.k.k);
        else (node.g.k.k || []).forEach(key => { stops(key.s); stops(key.e); });
      }
      Object.values(node).forEach(value => { if (typeof value === 'object') visit(value); });
    }
    visit(data);
    return data;
  }
  if (typeof module === 'object' && module.exports) module.exports = { themeSakura };
  else root.themeSakura = themeSakura;
})(typeof globalThis !== 'undefined' ? globalThis : this);
