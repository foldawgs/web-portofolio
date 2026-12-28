import assert from 'node:assert/strict';
import { test } from 'node:test';
import { constrainOrbit, easeCamera, isDrag, jammingAmount, restingAmount } from '../src/features/desk-scene/interaction.ts';

test('click jitter stays below the drag threshold', () => {
  assert.equal(isDrag(30, 40, 33, 44), false);
  assert.equal(isDrag(30, 40, 37, 40), true);
  assert.equal(isDrag(30, 40, 35, 45), true);
});

test('orbit wraps through a full turn while clamping elevation', () => {
  assert.deepEqual(constrainOrbit(0, 0), { azimuth: 0, elevation: 0 });
  assert.ok(Math.abs(constrainOrbit(2 * Math.PI + 0.5, 1).azimuth - 0.5) < 1e-8);
  assert.equal(constrainOrbit(8, 1).elevation, 0.22);
  assert.equal(constrainOrbit(-8, -1).elevation, -0.15);
});

test('the eyes doze every 30 seconds and wake up between naps', () => {
  assert.equal(restingAmount(0), 0);
  assert.equal(restingAmount(31), 1);
  assert.equal(restingAmount(35), 0);
  assert.equal(restingAmount(61), 1);
});

test('the jam and doze have separate time slots', () => {
  assert.equal(jammingAmount(16), 1);
  assert.equal(jammingAmount(46), 1);
  assert.equal(jammingAmount(31), 0);
  assert.equal(restingAmount(46), 0);
});

test('the camera easing function settles at both endpoints', () => {
  assert.equal(easeCamera(-1), 0);
  assert.equal(easeCamera(0.5), 0.5);
  assert.equal(easeCamera(2), 1);
  assert.ok(easeCamera(0.25) < 0.25);
  assert.ok(easeCamera(0.75) > 0.75);
});
