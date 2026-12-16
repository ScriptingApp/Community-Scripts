import { fetch, Script } from "scripting";
import { openApiToLlmText } from './module/openapi-to-llm-text'

(async () => {
  // Load your OpenAPI spec
  const json = await fetch("http://mac.sgponte:3552/api/openapi.json").then((r) => r.json());

  // Convert to text
  const text = openApiToLlmText(json);

console.log(text);
})()
  .catch((e) => console.error(e))
  .finally(Script.exit);
