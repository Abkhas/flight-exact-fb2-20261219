// The two decisions every sortie prices: BINGO (turn back now) and GO AROUND (wave off
// the flare). Each shows what it costs before it is taken.

export function bingoCard(state) {
  return {
    title: 'BINGO',
    text: `fuel ${state.fuelPercent}% - turn for the ramp`,
    price: -Math.round(state.score * 0.08),
    key: 'B'
  };
}

export function goAroundCard(state) {
  return {
    title: 'GO AROUND',
    text: `${Math.abs(state.sinkFpm)} fpm - wave off the flare`,
    price: -260,
    key: 'SPACE'
  };
}

export function decisionLog(state) {
  return state.decisions ?? [];
}

// The fork as the plaque shows it: the two priced cards, numbered, with what each one
// costs in points and what it costs in the sortie.
export function forkCards(state) {
  const b = bingoCard(state);
  const g = goAroundCard(state);
  return [
    { n: 1, title: b.title, price: b.price, text: b.text, key: b.key },
    { n: 2, title: g.title, price: g.price, text: g.text, key: g.key }
  ];
}

export function takeDecision(state, name, price) {
  state.decisions.push({ name, price });
  state.score = Math.max(0, state.score + price);
  return state;
}
