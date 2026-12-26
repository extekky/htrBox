import s from "./MonthGarland.module.css";

// Узлы нити и наклон касательной на концах. В вершинах волн наклон нулевой.
const knots = [
  [9, 22, -1.8],
  [19, 13, 0],
  [50, 22, 0],
  [94, 6, 0],
  [141, 23, 0],
  [193, 10, 0],
  [224, 20, 0],
  [285, 5, 0],
  [324, 20, 0],
  [331, 17, -0.85],
];

const segments = knots.slice(1).map(([end, y3, slope], i) => {
  const [start, y0, startSlope] = knots[i];
  const dx = (end - start) / 3;
  const y1 = y0 + startSlope * dx;
  const y2 = y3 - slope * dx;
  return { start, end, y0, y1, y2, y3, dx };
});

const wire =
  `M${knots[0][0]} ${knots[0][1]}` +
  segments
    .map(
      ({ start, end, y1, y2, y3, dx }) =>
        `C${start + dx} ${y1} ${end - dx} ${y2} ${end} ${y3}`,
    )
    .join("");

// Координата на нити, угол подвеса, радиус лампочки.
const lights = [
  [15, 24, 2.6],
  [37, -8, 2.4],
  [61, -27, 2.1],
  [94, 5, 2.7],
  [124, 19, 2.4],
  [152, -6, 2.7],
  [193, -22, 2.2],
  [216, 11, 2.5],
  [240, -30, 2.1],
  [270, 8, 2.5],
  [298, 26, 2.3],
  [324, -12, 2.6],
].map(([x, angle, radius]) => {
  // У кубической кривой равномерный шаг по x, поэтому t линейно зависит от x.
  const { start, end, y0, y1, y2, y3 } = segments.find((s) => x <= s.end)!;
  const t = (x - start) / (end - start);
  const u = 1 - t;
  const y =
    u ** 3 * y0 + 3 * u ** 2 * t * y1 + 3 * u * t ** 2 * y2 + t ** 3 * y3;
  return { x, y, angle, radius };
});

const stem = 2;

const garland = (
  <svg
    className={s.garland}
    viewBox="0 0 360 32"
    aria-hidden="true"
    focusable="false"
  >
    <path
      d={wire}
      fill="none"
      stroke="var(--color-text-muted)"
      strokeWidth="1.1"
      strokeLinecap="round"
    />
    {lights.map(({ x, y, angle, radius }) => (
      <g key={x} transform={`translate(${x} ${y}) rotate(${angle})`}>
        <line
          y2={stem}
          stroke="var(--color-text-muted)"
          strokeWidth="1.1"
          strokeLinecap="butt"
        />
        <circle cy={stem + radius} r={radius} />
      </g>
    ))}
  </svg>
);

export function MonthGarland() {
  return garland;
}
