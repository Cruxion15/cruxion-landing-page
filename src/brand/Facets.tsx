/** The brand's low-poly ground, same maker as the app. Colours pass in as tokens so dark mode follows. */
export function Facets({ w = 1440, h = 900, nx = 9, ny = 6, seed = 3, fills }: { w?: number; h?: number; nx?: number; ny?: number; seed?: number; fills: string[] }) {
  let s = seed;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const pts: [number, number][][] = [];
  for (let i = 0; i <= nx; i++) {
    pts.push([]);
    for (let j = 0; j <= ny; j++) {
      const jx = i === 0 || i === nx ? 0 : ((r() - 0.5) * 0.68 * w) / nx, jy = j === 0 || j === ny ? 0 : ((r() - 0.5) * 0.68 * h) / ny;
      pts[i].push([Math.round((w * i) / nx + jx), Math.round((h * j) / ny + jy)]);
    }
  }
  const tris: { p: [number, number][]; fill: string }[] = [];
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
    const a = pts[i][j], b = pts[i + 1][j], c = pts[i + 1][j + 1], d = pts[i][j + 1];
    for (const p of r() < 0.5 ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]]) tris.push({ p, fill: fills[Math.floor(r() * fills.length)] });
  }
  return (
    <svg className="fx" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden="true">
      {tris.map(({ p, fill }, i) => (
        <path key={i} d={`M${p.map((q) => q.join(" ")).join("L")}Z`} style={{ fill, stroke: fill }} data-c={`${((p[0][0] + p[1][0] + p[2][0]) / 3 / w).toFixed(3)},${((p[0][1] + p[1][1] + p[2][1]) / 3 / h).toFixed(3)}`} />
      ))}
    </svg>
  );
}
export const LIGHT_WALL = ["var(--f1)", "var(--f2)", "var(--f3)", "var(--f4)", "var(--f1)", "var(--f3)"];
export const DEEP_WALL = ["var(--d1)", "var(--d2)", "var(--d3)", "var(--d4)"];
