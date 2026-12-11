import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const envText = readFileSync(join(__dirname, ".env"), "utf8");
const m = /^\s*COZE_TOKEN\s*=\s*(\S+)\s*$/m.exec(envText);
const token = m ? m[1] : "";
if (!token) {
  console.error("未在 .env 中找到 COZE_TOKEN");
  process.exit(1);
}

const prompt = process.argv[2] || "";

async function main() {
  const url = "https://m2hm37h28q.coze.site/stream_run";
  const headers = {
    "Authorization": "Bearer " + token,
    "Content-Type": "application/json",
    "Accept": "text/event-stream",
  };
  const res = await fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify({
      content: { query: { prompt: [{ type: "text", content: { text: prompt } }] } },
      type: "query",
      session_id: "DgBV1yznC3O1xM3yWxiGJ",
      project_id: "7687082916731486217",
    }),
  });
  console.log("status:", res.status);
  if (!res.ok) {
    console.log(await res.text());
    return;
  }
  if (!res.body) {
    console.log("No response body");
    return;
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const blocks = buffer.split("\n\n");
    buffer = blocks.pop() ?? "";
    for (const block of blocks) {
      const dataLines = block
        .split("\n")
        .filter((line) => line.startsWith("data:"))
        .map((line) => line.slice(5).trim());
      if (dataLines.length === 0) continue;
      const dataText = dataLines.join("\n");
      try {
        console.log(JSON.stringify(JSON.parse(dataText), null, 2));
      } catch {
        console.log(dataText);
      }
    }
  }
}

main().catch((err) => console.error(err));
