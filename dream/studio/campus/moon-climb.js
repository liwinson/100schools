// The public Moon Gate approach. Local coordinates are in metres, with north at -Z.
// Keep the gate opening, the terrace branch and the accessible door at their surveyed positions.
export const climbControls = [
  [19, -51.2],
  [19, -55],
  [19, -56.48],
  [22, -56.48],
  [26, -56.66],
  [32, -55.55],
  [38.6, -55.48],
  [43.4, -53.55],
  [46, -53.05],
  [49.3, -54.45],
  [50.48, -57.14],
  [49.1, -60],
  [46.6, -61.64],
  [39.3, -61.84],
  [33, -60.42],
  [29.3, -59.55],
  [25.4, -58.67],
  [22, -58.62],
  [19, -58.5]
];
const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const lerp = (a, b, t) => [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])];

function roundCorners(controls) {
  const points = [controls[0]];
  for (let i = 1; i < controls.length - 1; i++) {
    const [previous, corner, next] = controls.slice(i - 1, i + 2);
    const incoming = distance(previous, corner), outgoing = distance(corner, next);
    const radius = Math.min(i === 2 ? 0.55 : 1.15, incoming / 3, outgoing / 3);
    const start = lerp(corner, previous, radius / incoming);
    const end = lerp(corner, next, radius / outgoing);
    points.push(start);
    for (let step = 1; step <= 6; step++) {
      const t = step / 6;
      points.push(lerp(lerp(start, corner, t), lerp(corner, end, t), t));
    }
  }
  points.push(controls.at(-1));
  return points;
}

export const climbPoints = roundCorners(climbControls);
const lengths = [0];
for (let i = 1; i < climbPoints.length; i++) {
  lengths.push(lengths[i - 1] + distance(climbPoints[i - 1], climbPoints[i]));
}
export const climbLength = lengths.at(-1);
export function climbHeight(metres) {
  return 0.50046 + (4.48 - 0.50046) * Math.max(0, Math.min(1, metres / climbLength));
}
export function closestClimb(x, z) {
  let nearestSquared = Infinity, metres = 0;
  for (let i = 1; i < climbPoints.length; i++) {
    const a = climbPoints[i - 1], b = climbPoints[i];
    const dx = b[0] - a[0], dz = b[1] - a[1];
    const lengthSquared = dx * dx + dz * dz;
    const t = Math.max(0, Math.min(1, ((x-a[0])*dx + (z-a[1])*dz) / lengthSquared));
    const ex = a[0]+t*dx-x, ez = a[1]+t*dz-z, squared = ex*ex + ez*ez;
    if (squared < nearestSquared) {
      nearestSquared = squared;
      metres = lengths[i - 1] + t * Math.sqrt(lengthSquared);
    }
  }
  return {distance: Math.sqrt(nearestSquared), metres};
}
