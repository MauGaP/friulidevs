import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { visiblePulseRoutes } from '../../src/lib/map-routes.ts';

const bounds = { left: 0, top: 0, right: 100, bottom: 100 };
test('clips a crossing to both viewport edges', () => {
  assert.deepEqual(
    visiblePulseRoutes(
      [
        {
          points: [
            [-20, 50],
            [120, 50],
          ],
        },
      ],
      [],
      bounds,
    ),
    [
      [
        [0, 50],
        [100, 50],
      ],
    ],
  );
});
test('rejects a road fragment that stops away from a city or edge', () => {
  assert.deepEqual(
    visiblePulseRoutes(
      [
        {
          points: [
            [20, 50],
            [70, 50],
          ],
        },
      ],
      [[20, 50]],
      bounds,
    ),
    [],
  );
});
test('preserves city endpoints and splits routes that leave and reenter the viewport', () => {
  const points = [
    [20, 20],
    [120, 20],
    [120, 80],
    [20, 80],
  ];
  assert.deepEqual(
    visiblePulseRoutes(
      [{ points }],
      [
        [20, 20],
        [20, 80],
      ],
      bounds,
    ),
    [
      [
        [20, 20],
        [100, 20],
      ],
      [
        [100, 80],
        [20, 80],
      ],
    ],
  );
});
const map = JSON.parse(readFileSync(new URL('../../src/data/fvg-map.json', import.meta.url)));
for (const [name, width, height, shift] of [
  ['desktop', 1265, 820, 160],
  ['mobile', 390, 1115, 0],
]) {
  test(`every actual ${name} pulse starts and ends at a city or visible edge`, () => {
    const scale = Math.min(width / 1056, height / 951.1);
    const x = (width / scale - 1056) / 2;
    const y = (height / scale - 951.1) / 2;
    const view = { left: -x + shift, right: 1056 + x + shift, top: -y, bottom: 951.1 + y };
    const paths = visiblePulseRoutes(
      map.pulseRoutes,
      map.cities.map((c) => c.point),
      view,
    );
    assert.ok(paths.length >= 8);
    for (const path of paths) {
      for (const p of [path[0], path.at(-1)]) {
        const city = map.cities.some(
          (c) => Math.hypot(c.point[0] - p[0], c.point[1] - p[1]) < 0.01,
        );
        const edge =
          Math.min(
            Math.abs(p[0] - view.left),
            Math.abs(p[0] - view.right),
            Math.abs(p[1] - view.top),
            Math.abs(p[1] - view.bottom),
          ) < 0.01;
        assert.ok(city || edge, `Unanchored endpoint ${p}`);
      }
    }
  });
}
