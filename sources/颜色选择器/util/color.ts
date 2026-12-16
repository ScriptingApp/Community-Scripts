import { Color } from "scripting";
import palettes from "../const/color.json";

type ColorType = { color1: Color; color2: Color; color3: Color; color4: Color };

export function getRandomColors() {
  return palettes[Math.floor(Math.random() * palettes.length)] as ColorType;
}
