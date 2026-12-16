import { fetch, Widget } from "scripting";

export async function fetchGoldPrice() {
  return (
    await fetch("https://www.goldapi.io/api/XAU/USD", {
      headers: {
        "x-access-token": Widget.parameter,
      },
    })
  ).json();
}
