export function calculateMarqueeOffset(
  scrollY: number,
  sectionTop: number,
  windowHeight: number
): number {
  return (scrollY - sectionTop + windowHeight) * 0.3;
}

export function calculateMarqueeTransforms(offset: number): {
  row1X: number;
  row2X: number;
} {
  return {
    row1X: offset - 200,
    row2X: -(offset - 200),
  };
}

export function calculateCardTargetScale(
  index: number,
  totalCards: number
): number {
  if (totalCards <= 0) return 1;
  return Math.max(0.72, 1 - (totalCards - 1 - index) * 0.03);
}

export function calculateCharacterRange(
  charIndex: number,
  totalChars: number
): [number, number] {
  if (totalChars <= 0) return [0, 1];
  const start = charIndex / totalChars;
  const end = start + 1 / totalChars;
  return [start, Math.min(1, end)];
}

export function calculateMagnetDelta(
  mouseX: number,
  mouseY: number,
  rect: { left: number; top: number; width: number; height: number },
  padding: number,
  strength: number
): { active: boolean; x: number; y: number } {
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;

  const distX = Math.abs(centerX - mouseX);
  const distY = Math.abs(centerY - mouseY);

  const isInside =
    distX < rect.width / 2 + padding && distY < rect.height / 2 + padding;

  if (!isInside) {
    return { active: false, x: 0, y: 0 };
  }

  const safeStrength = strength === 0 ? 1 : strength;
  return {
    active: true,
    x: (mouseX - centerX) / safeStrength,
    y: (mouseY - centerY) / safeStrength,
  };
}
