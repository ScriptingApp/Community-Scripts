import { fetch } from "scripting";

export async function fetchGoldPrice(secid = "118.AU9999") {
  const ts = Date.now();
  const cb = `jQuery351031422684323224537_${ts}`;
  const res = await (
    await fetch(
      `https://push2.eastmoney.com/api/qt/stock/get?invt=2&fltt=1&cb=${cb}&fields=f58%2Cf734%2Cf107%2Cf57%2Cf43%2Cf59%2Cf169%2Cf170%2Cf152%2Cf177%2Cf111%2Cf46%2Cf60%2Cf44%2Cf45%2Cf86%2Cf47%2Cf19%2Cf532%2Cf161%2Cf171%2Cf48%2Cf39%2Cf49%2Cf50&secid=${secid}&ut=fa5fd1943c7b386f172d6893dbfba10b&wbp2u=%7C0%7C0%7C0%7Cweb&dect=1&_=${ts}`
    )
  ).text();

  return JSON.parse(res.slice(cb.length + 1, -2));
}
