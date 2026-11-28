/** Clip continuous routes to the actual viewport, never to OSM way boundaries. */
export type Point = number[];
export type Bounds = { left: number; top: number; right: number; bottom: number };
export type MapRoute = { points: Point[] };

function clipSegment(a: Point, b: Point, bounds: Bounds): Point[] | null {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const p = [-dx, dx, -dy, dy];
  const q = [a[0] - bounds.left, bounds.right - a[0], a[1] - bounds.top, bounds.bottom - a[1]];
  let start = 0;
  let end = 1;
  for (let i = 0; i < 4; i++) {
    if (p[i] === 0) {
      if (q[i] < 0) return null;
    } else {
      const t = q[i] / p[i];
      if (p[i] < 0) start = Math.max(start, t);
      else end = Math.min(end, t);
      if (start > end) return null;
    }
  }
  return [
    [a[0] + start * dx, a[1] + start * dy],
    [a[0] + end * dx, a[1] + end * dy],
  ];
}

const near = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.01;

export function visiblePulseRoutes(routes: MapRoute[], cities: Point[], bounds: Bounds): Point[][] {
  const validEnd = (point: Point) =>
    cities.some((city) => near(point, city)) ||
    Math.min(
      Math.abs(point[0] - bounds.left),
      Math.abs(point[0] - bounds.right),
      Math.abs(point[1] - bounds.top),
      Math.abs(point[1] - bounds.bottom),
    ) < 0.01;
  const result: Point[][] = [];
  for (const route of routes) {
    let current: Point[] = [];
    const finish = () => {
      if (current.length > 1 && validEnd(current[0]) && validEnd(current[current.length - 1])) {
        result.push(current);
      }
      current = [];
    };
    for (let i = 1; i < route.points.length; i++) {
      const clipped = clipSegment(route.points[i - 1], route.points[i], bounds);
      if (!clipped) {
        finish();
        continue;
      }
      if (current.length && !near(current[current.length - 1], clipped[0])) finish();
      if (!current.length) current.push(clipped[0]);
      current.push(clipped[1]);
    }
    finish();
  }
  return result;
}
