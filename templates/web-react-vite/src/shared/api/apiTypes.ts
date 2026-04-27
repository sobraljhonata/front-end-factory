/**
 * Tipos alinhados ao Web Core Contract do project-factory (`docs/web-core-contract.md`).
 */

export type ApiErrorEnvelope = {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
  meta: {
    correlationId: string;
  };
};

export type ApiSuccessEnvelope<T> = {
  data: T;
  links?: Record<string, unknown>;
  meta?: Record<string, unknown>;
};

export class ApiHttpError extends Error {
  readonly status: number;
  readonly body: ApiErrorEnvelope | null;

  constructor(status: number, message: string, body: ApiErrorEnvelope | null) {
    super(message);
    this.name = "ApiHttpError";
    this.status = status;
    this.body = body;
  }
}
