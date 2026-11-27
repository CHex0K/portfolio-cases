/** Project semantic HTML onto the four corners of a photographed surface. */
export function projectToSurface(element, corners, width, height, scale) {
  if (scale <= 0) return; // Hidden surfaces are aligned on their next resize.
  const [p0, p1, p2, p3] = corners.map(([x, y]) => ({ x: x * scale, y: y * scale }));
  const dx1 = p1.x - p2.x;
  const dx2 = p3.x - p2.x;
  const dy1 = p1.y - p2.y;
  const dy2 = p3.y - p2.y;
  const sx = p0.x - p1.x + p2.x - p3.x;
  const sy = p0.y - p1.y + p2.y - p3.y;
  const determinant = dx1 * dy2 - dx2 * dy1;
  if (Math.abs(determinant) < 0.001) throw new Error('Invalid surface geometry');
  const g = (sx * dy2 - dx2 * sy) / determinant;
  const h = (dx1 * sy - sx * dy1) / determinant;
  const matrix = [
    (p1.x - p0.x + g * p1.x) / width, (p1.y - p0.y + g * p1.y) / width, 0, g / width,
    (p3.x - p0.x + h * p3.x) / height, (p3.y - p0.y + h * p3.y) / height, 0, h / height,
    0, 0, 1, 0, p0.x, p0.y, 0, 1,
  ];
  element.style.width = `${width}px`;
  element.style.height = `${height}px`;
  element.style.transform = `matrix3d(${matrix.join(',')})`;
}
