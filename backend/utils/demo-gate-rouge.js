async function charger() {
  return 1;
}

export function demoGateRouge() {
  charger();
  fetch("http://localhost:5000/api/demo");
}