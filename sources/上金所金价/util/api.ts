import { fetch } from "scripting";

export async function fetchGoldPrice(instid = "Au99.99") {
  const res = await fetch("https://www.sge.com.cn/graph/Dailyhq", {
    method: "POST",
    headers: {
      "content-type": "application/x-www-form-urlencoded; charset=UTF-8",
    },
    body: "instid=" + instid,
  });
  return res.json();
}
