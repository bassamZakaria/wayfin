import type { IncomingMessage, ServerResponse } from "node:http";
import { sendJson } from "./send-json";

export type JsonRequest = IncomingMessage & { body?: unknown };

const WITH_BODY = new Set(["POST", "PUT", "PATCH"]);
const MAX_BYTES = 100_000;

const reply = (res: ServerResponse, status: number, message: string) => sendJson(res, { message }, status);

const parse = (text: string): unknown => {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

// Requiring application/json on every write forces a CORS preflight, which is what blocks cross-site form posts.
export const jsonBody = (req: JsonRequest, res: ServerResponse, next: () => void): void => {
  if (!WITH_BODY.has(req.method ?? "")) return next();
  if (req.headers["content-type"]?.split(";")[0]?.trim() !== "application/json") return reply(res, 415, "Send JSON");
  const chunks: Buffer[] = [];
  let size = 0;
  req.on("data", (chunk: Buffer) => {
    size += chunk.length;
    if (size > MAX_BYTES) {
      reply(res, 413, "Request too large");
      req.destroy();
      return;
    }
    chunks.push(chunk);
  });
  req.on("end", () => {
    if (res.writableEnded) return;
    req.body = parse(Buffer.concat(chunks).toString("utf8"));
    next();
  });
};
