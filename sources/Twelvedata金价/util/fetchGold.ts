import { fetch, Widget } from "scripting";

export async function fetchGoldPrice() {
  return (
    await fetch(
      "https://api.twelvedata.com/quote?symbol=XAU/USD&apikey=" +
        Widget.parameter
    )
  ).json();
}
