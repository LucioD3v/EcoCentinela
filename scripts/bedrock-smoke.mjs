// Smoke test for the Amazon Bedrock integration (task 1.9).
// Sends one image to the pinned model with the Converse API and prints the reply,
// token usage, and latency. It is NOT the triage code (that is lib/ai/triage.ts, task 4.x).
//
// Usage:  node --env-file=.env.local scripts/bedrock-smoke.mjs [path/to/image.png]
// Needs:  BEDROCK_REGION and BEDROCK_MODEL_ID (from `aws amplifygen3 var download .env.local --env preview`)
//         and local AWS credentials that can invoke the model.
import { readFile } from "node:fs/promises";
import path from "node:path";
import { BedrockRuntimeClient, ConverseCommand } from "@aws-sdk/client-bedrock-runtime";

const region = process.env.BEDROCK_REGION;
const modelId = process.env.BEDROCK_MODEL_ID;
if (!region || !modelId) {
  console.error("Missing BEDROCK_REGION or BEDROCK_MODEL_ID. Run: aws amplifygen3 var download .env.local --env preview");
  process.exit(1);
}

const imagePath = process.argv[2] ?? "scripts/fixtures/smoke-drain.png";
const ext = path.extname(imagePath).slice(1).toLowerCase();
const format = ext === "jpg" ? "jpeg" : ext;
if (!["png", "jpeg", "gif", "webp"].includes(format)) {
  console.error(`Unsupported image type: ${ext}`);
  process.exit(1);
}

const bytes = await readFile(imagePath);
const client = new BedrockRuntimeClient({ region });

const started = performance.now();
const response = await client.send(
  new ConverseCommand({
    modelId,
    messages: [
      {
        role: "user",
        content: [
          { image: { format, source: { bytes } } },
          {
            text: "Describe what you see in one or two short sentences. Then say if it looks like a blocked storm drain (yes or no).",
          },
        ],
      },
    ],
    inferenceConfig: { maxTokens: 150, temperature: 0.2 },
  }),
);
const wallMs = Math.round(performance.now() - started);

const text = response.output?.message?.content?.map((c) => c.text).filter(Boolean).join(" ");
console.log(JSON.stringify(
  {
    modelId,
    region,
    imageBytes: bytes.length,
    reply: text,
    inputTokens: response.usage?.inputTokens,
    outputTokens: response.usage?.outputTokens,
    modelLatencyMs: response.metrics?.latencyMs,
    wallClockMs: wallMs,
    stopReason: response.stopReason,
  },
  null,
  2,
));
