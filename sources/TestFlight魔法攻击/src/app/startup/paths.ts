import { Path2D } from "scripting"
import { artwork } from "./artwork"

// 原型资产只含绝对 M/L/H/V/Q/C/Z；转换在加载时执行，不在原生逐帧回调中解析字符串。
const parse = (source: string): Path2D => {
  const tokens = source.match(/[MLHVQCZ]|-?(?:\d*\.)?\d+(?:e[-+]?\d+)?/gi) ?? []
  const path = new Path2D(); let i = 0, command = "", x = 0, y = 0
  const point = (): { x: number; y: number } => ({ x: Number(tokens[i++]), y: Number(tokens[i++]) })
  while (i < tokens.length) {
    if (/^[A-Z]$/i.test(tokens[i])) command = tokens[i++]
    if (command === "Z") { path.closeSubpath(); command = ""; continue }
    if (command === "M" || command === "L") { const p = point(); command === "M" ? path.move(p) : path.addLine(p); x = p.x; y = p.y; if (command === "M") command = "L" }
    else if (command === "H") { x = Number(tokens[i++]); path.addLine({ x, y }) }
    else if (command === "V") { y = Number(tokens[i++]); path.addLine({ x, y }) }
    else if (command === "Q") { const control = point(), to = point(); path.addQuadCurve(to, control); x = to.x; y = to.y }
    else if (command === "C") { const c1 = point(), c2 = point(), to = point(); path.addCurve(to, c1, c2); x = to.x; y = to.y }
    else throw new Error("Unsupported artwork path")
  }
  return path
}
const buildGlyphPaths = () => artwork.map(glyph => {
  const [tx, ty, sx, sy] = glyph.transform
  return { outline: parse(glyph.outline).applying({ a: sx, b: 0, c: 0, d: sy, tx: tx + 3, ty: ty + 3 }) }
})
let cached: ReturnType<typeof buildGlyphPaths> | undefined
export const readGlyphPaths = (): ReturnType<typeof buildGlyphPaths> => cached ??= buildGlyphPaths()
