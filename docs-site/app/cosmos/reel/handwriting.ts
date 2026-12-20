import glyphs from "./outlines.json";

// Generated alongside cosmos-reel.woff2 by scripts/build-reel-font.py.
export const reelOutlines = { family: "Cosmos Reel", unitsPerEm: 2000, glyphs };

type Point = [number, number];
type Mark = [x: number, y: number, time: number, resume?: number];

// Positions are percentages of each Timeless Sans contour. Time is a
// percentage of the letter's beat. Paired marks keep the two sides of a
// broad pen together even when one edge travels much farther than the other.
const marks: Record<string, Mark[]> = {
  // Begin at the upper terminal, sweep left around the bowl, finish on the right.
  C: [
    [91, 35, 0],
    [100, 33, 4],
    [82, 38, 4],
    [0, 50, 50],
    [21, 50, 50],
    [100, 67, 96],
    [81, 62, 96],
    [91, 65, 100],
  ],
  // Both rings begin at one o'clock and return there counterclockwise.
  o: [[76, 7, 0, 100]],
  s: [
    [88, 30, 0],
    [100, 27, 4],
    [75, 33, 4],
    [5, 28, 28],
    [33, 28, 28],
    [50, 38, 50],
    [50, 60, 50],
    [100, 71, 72],
    [72, 71, 72],
    [24, 65, 96],
    [0, 71, 96],
    [12, 68, 100],
  ],
  // Downstroke, then two arches. At a junction, the two adjoining edges
  // belong to different pen passes, so they have separate times.
  m: [
    [8, 2, 0],
    [0, 2, 2],
    [17, 2, 2],
    [17, 14, 5, 28],
    [17, 46, 28, 12],
    [0, 100, 23],
    [17, 100, 23],
    [8, 100, 25],
    [56, 15, 46, 65],
    [59, 45, 65, 51],
    [42, 42, 51],
    [42, 100, 61],
    [59, 100, 61],
    [50, 100, 63],
    [83, 42, 87],
    [100, 42, 87],
    [83, 100, 98],
    [100, 100, 98],
    [92, 100, 100],
  ],
};

// Lato Regular has diagonal terminals, narrower stems and higher counters.
// Keep the same pen timing while following its own contour landmarks.
const latoMarks: Record<string, Mark[]> = {
  C: [
    [95, 16, 0],
    [100, 12, 4],
    [91, 20, 4],
    [0, 50, 50],
    [17, 50, 50],
    [100, 85, 96],
    [91, 79, 96],
    [96, 82, 100],
  ],
  o: marks.o,
  s: [
    [95, 15, 0],
    [98, 11, 4],
    [87, 20, 4],
    [4, 28, 28],
    [27, 27, 28],
    [50, 42, 50],
    [50, 57, 50],
    [100, 69, 72],
    [77, 72, 72],
    [12, 79, 96],
    [0, 88, 96],
    [6, 83, 100],
  ],
  m: [
    [6, 2, 0],
    [0, 2, 2],
    [10, 2, 2],
    [12, 15, 5, 28],
    [13, 27, 28, 8],
    [0, 100, 23],
    [13, 100, 23],
    [6, 100, 25],
    [52, 21, 46, 65],
    [56, 37, 65, 51],
    [43, 37, 51],
    [43, 100, 61],
    [56, 100, 61],
    [50, 100, 63],
    [87, 37, 87],
    [100, 37, 87],
    [87, 100, 98],
    [100, 100, 98],
    [94, 100, 100],
  ],
};

// Snap to an edge, not just its vertices. A whole vertical stem can be a
// single line segment, particularly at small sizes.
function locate(loop: Point[], x: number, y: number) {
  let distance = Infinity;
  let position = 0;
  let point = loop[0];
  loop.forEach(([a, b], i) => {
    const [c, d] = loop[(i + 1) % loop.length];
    const dx = c - a,
      dy = d - b;
    const lengthSquared = dx * dx + dy * dy;
    if (!lengthSquared) return;
    const t = Math.max(
      0,
      Math.min(1, ((x - a) * dx + (y - b) * dy) / lengthSquared),
    );
    const px = a + t * dx,
      py = b + t * dy;
    const error = (px - x) ** 2 + (py - y) ** 2;
    if (error < distance) {
      distance = error;
      position = i + t;
      point = [px, py];
    }
  });
  return { position, point };
}

export function handwriting(letter: string, loop: Point[]) {
  return traceContour(marks[letter], loop);
}

export function latoHandwriting(letter: string, loop: Point[]) {
  return traceContour(latoMarks[letter], loop);
}

function traceContour(plan: Mark[], loop: Point[]) {
  if (!plan) return;
  const xs = loop.map(([x]) => x),
    ys = loop.map(([, y]) => y);
  const left = Math.min(...xs),
    top = Math.min(...ys);
  const width = Math.max(...xs) - left,
    height = Math.max(...ys) - top;
  const cuts = plan
    .map(([x, y, time, resume = time]) => ({
      ...locate(loop, left + (width * x) / 100, top + (height * y) / 100),
      time,
      resume,
    }))
    .sort((a, b) => a.position - b.position);

  // Walk the measured clockwise contour exactly once. Reverse sections
  // whose pen motion runs against the contour, preserving the font geometry.
  return cuts
    .map((a, i) => {
      const b = cuts[(i + 1) % cuts.length];
      const stop = b.position + (i === cuts.length - 1 ? loop.length : 0);
      const points = [a.point];
      for (let j = Math.floor(a.position) + 1; j < stop; j++)
        points.push(loop[j % loop.length]);
      points.push(b.point);
      if (a.resume > b.time) points.reverse();
      return {
        points,
        start: Math.min(a.resume, b.time) / 100,
        end: Math.max(a.resume, b.time) / 100,
      };
    })
    .sort((a, b) => a.start - b.start);
}
