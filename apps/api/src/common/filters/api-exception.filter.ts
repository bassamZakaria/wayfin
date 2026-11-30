import { Catch, HttpException, HttpStatus, Logger, type ArgumentsHost, type ExceptionFilter } from "@nestjs/common";
import type { ServerResponse } from "node:http";
import { SupplierError } from "../../integrations/supplier/mapper";
import { sendJson } from "../http/send-json";

const SUPPLIER_UNAVAILABLE = "The hotel supplier could not answer. Try again.";
const UNEXPECTED = "Something went wrong";

const messageOf = (e: HttpException): string => {
  const body = e.getResponse();
  if (typeof body === "string") return body;
  const message = "message" in body ? body.message : undefined;
  return typeof message === "string" ? message : e.message;
};

const codeOf = (e: HttpException): { code?: string } => {
  const body = e.getResponse();
  return typeof body === "object" && "code" in body && typeof body.code === "string" ? { code: body.code } : {};
};

const send = (res: ServerResponse, status: number, body: object) => sendJson(res, body, status);

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  private readonly log = new Logger("Api");

  catch(e: unknown, host: ArgumentsHost): void {
    const res = host.switchToHttp().getResponse<ServerResponse>();
    if (e instanceof SupplierError) {
      this.log.error(`supplier error ${e.code}: ${e.message}`);
      return send(res, HttpStatus.BAD_GATEWAY, { message: SUPPLIER_UNAVAILABLE, code: e.code });
    }
    if (e instanceof HttpException) return send(res, e.getStatus(), { message: messageOf(e), ...codeOf(e) });
    this.log.error(e instanceof Error ? e.stack ?? e.message : String(e));
    send(res, HttpStatus.INTERNAL_SERVER_ERROR, { message: UNEXPECTED });
  }
}
