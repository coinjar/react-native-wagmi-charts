const getXForValue = (
  value: number,
  width: number,
  min: number,
  span: number
) => {
  'worklet';
  // d3's scaleLinear maps a flat domain to the middle of its range.
  return span === 0 ? width / 2 : ((value - min) / span) * width;
};

/**
 * Finds the data point closest to `xPosition`, with the same x scale that
 * `getPath` draws the line with: `xDomain` when it is set, else the range of
 * `xValues`. It compares x values, so points need not be evenly spaced, and
 * it returns the point's x position on the path to snap to.
 */
export const getClosestPoint = (
  xValues: number[],
  xPosition: number,
  width: number,
  xDomain?: [number, number]
): { index: number; x: number } => {
  'worklet';
  const [min, max] = xDomain ?? [Math.min(...xValues), Math.max(...xValues)];
  const span = max - min;
  const target = span === 0 ? min : min + (xPosition / width) * span;

  let index = 0;
  for (let i = 1; i < xValues.length; i++) {
    if (Math.abs(xValues[i]! - target) < Math.abs(xValues[index]! - target)) {
      index = i;
    }
  }

  return { index, x: getXForValue(xValues[index] ?? min, width, min, span) };
};

/** The x position of `xValues[index]` on the path. */
export const getPointX = (
  xValues: number[],
  index: number,
  width: number,
  xDomain?: [number, number]
): number => {
  'worklet';
  const [min, max] = xDomain ?? [Math.min(...xValues), Math.max(...xValues)];
  return getXForValue(xValues[index] ?? min, width, min, max - min);
};
