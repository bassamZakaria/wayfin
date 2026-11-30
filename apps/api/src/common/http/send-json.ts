import type { ServerResponse } from "node:http";

export const sendJson = (res: ServerResponse, value: unknown, status = 200): void => {
  res.statusCode = status;
  res.setHeader("content-type", "application/json; charset=utf-8");
  res.end(JSON.stringify(value));
};
