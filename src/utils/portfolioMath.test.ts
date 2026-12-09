import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateMarqueeOffset,
  calculateMarqueeTransforms,
  calculateCardTargetScale,
  calculateCharacterRange,
  calculateMagnetDelta,
} from './portfolioMath';

test('marquee offset and row transforms match specification', () => {
  const offset = calculateMarqueeOffset(1000, 900, 900);
  assert.equal(offset, 300);

  const transforms = calculateMarqueeTransforms(offset);
  assert.equal(transforms.row1X, 100);
  assert.equal(transforms.row2X, -100);
});

test('sticky card target scale scales earlier cards down by 0.03 per card above', () => {
  assert.ok(Math.abs(calculateCardTargetScale(0, 3) - 0.94) < 1e-9);
  assert.ok(Math.abs(calculateCardTargetScale(1, 3) - 0.97) < 1e-9);
  assert.equal(calculateCardTargetScale(2, 3), 1);
  assert.ok(Math.abs(calculateCardTargetScale(0, 10) - 0.73) < 1e-9);
  assert.equal(calculateCardTargetScale(9, 10), 1);
});

test('character reveal ranges partition [0, 1] sequentially', () => {
  const [s0, e0] = calculateCharacterRange(0, 10);
  const [s9, e9] = calculateCharacterRange(9, 10);
  assert.equal(s0, 0);
  assert.ok(Math.abs(e0 - 0.1) < 1e-9);
  assert.ok(Math.abs(s9 - 0.9) < 1e-9);
  assert.equal(e9, 1);
});

test('magnet delta activates inside padding and resets outside', () => {
  const rect = { left: 100, top: 100, width: 200, height: 200 };
  // center is (200, 200), half size is 100, padding 150 -> threshold 250
  const inside = calculateMagnetDelta(230, 170, rect, 150, 3);
  assert.equal(inside.active, true);
  assert.equal(inside.x, 10);
  assert.equal(inside.y, -10);

  const outside = calculateMagnetDelta(600, 200, rect, 150, 3);
  assert.equal(outside.active, false);
  assert.equal(outside.x, 0);
  assert.equal(outside.y, 0);
});
