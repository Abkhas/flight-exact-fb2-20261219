// Sea state: swell height and direction from the gust, and the white horses that come
// with it. The renderer reads these rows; the landing grader reads the height.

export function seaStateFor(gust, sortie) {
  const height = 0.4 + gust / 26 + sortie * 0.06;
  return {
    height,
    period: 4.6 - gust / 60,
    dir: 250 + sortie * 3,
    white: gust > 18,
    rows: Math.round(9 + gust * 0.4)
  };
}

export function swellOffset(sea, t, phase) {
  return Math.sin(t * (Math.PI * 2) / sea.period + phase) * sea.height;
}

export function seaColor(sea, sun) {
  const h = Math.min(1, sea.height / 3);
  const r = Math.round(31 + sun * 40 - h * 12);
  const g = Math.round(111 + sun * 60 - h * 30);
  const b = Math.round(114 + sun * 40 - h * 20);
  return `rgb(${r},${g},${b})`;
}
