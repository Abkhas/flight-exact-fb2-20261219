// BINGO: the fuel at which the boat can still reach the ramp, land and taxi in. The
// call is priced: turning back early costs points, flying past it costs the airframe.

export function bingoFuel(distanceNm, headwindKt) {
  const still = 26 + distanceNm * 2.4 + headwindKt * 0.55;
  return Math.round(still);
}

export function bingoDecision(fuel, bingo, score, sortie) {
  if (fuel <= bingo) return { call: 'BINGO', go: true, price: 0 };
  if (fuel <= bingo * 1.35) return { call: 'BINGO SOON', go: false, price: 0 };
  return { call: '', go: false, price: 0 };
}

export function bingoPrice(score) {
  return Math.max(120, Math.round(score * 0.08));
}
