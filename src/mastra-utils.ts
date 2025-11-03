import { Request } from "express";

/** Extract useful input from Mastra POST payloads. */
export function getMastraInput(req: Request): any {
  return req.body?.input ?? req.body ?? {};
}

export function mastraSuccessResponse(output: any) {
  return { success: true, output };
}

export function mastraErrorResponse(message: string) {
  return { success: false, error: message };
}
