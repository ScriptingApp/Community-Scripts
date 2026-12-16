import { layout } from "./const";

export function getCompassText(degree: number, index: number) {
  degree = ((degree % 360) + 360) % 360;
  return layout[index].values[
    Math.round((degree / 360) * layout[index].values.length) % layout[index].values.length
  ];
}
