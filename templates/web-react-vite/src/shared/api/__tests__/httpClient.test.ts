import { afterEach, describe, expect, it, vi } from "vitest";

import { ApiHttpError } from "@/shared/api/apiTypes";
import { apiRequest } from "@/shared/api/httpClient";

describe("apiRequest", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("interpreta envelope de sucesso", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        return new Response(
          JSON.stringify({
            data: { status: "ok" },
            meta: { correlationId: "c-test" },
          }),
          {
            status: 200,
            headers: { "Content-Type": "application/json" },
          },
        );
      }),
    );

    const body = await apiRequest<{ status: string }>("/health");
    expect(body.data.status).toBe("ok");
  });

  it("GET sem corpo não envia Content-Type", async () => {
    const fetchMock = vi.fn(async () => {
      return new Response(JSON.stringify({ data: { ok: true } }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    });
    vi.stubGlobal("fetch", fetchMock);

    await apiRequest("/items");

    const call = fetchMock.mock.calls[0] as unknown as
      | [string, RequestInit]
      | undefined;
    expect(call).toBeDefined();
    const headers = new Headers(call![1].headers);
    expect(headers.has("Content-Type")).toBe(false);
    expect(headers.get("Accept")).toBe("application/json");
  });

  it("POST com corpo JSON envia Content-Type", async () => {
    const fetchMock = vi.fn(async () => {
      return new Response(JSON.stringify({ data: { id: 1 } }), {
        status: 201,
        headers: { "Content-Type": "application/json" },
      });
    });
    vi.stubGlobal("fetch", fetchMock);

    await apiRequest("/items", {
      method: "POST",
      body: JSON.stringify({ name: "x" }),
    });

    const call = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    const headers = new Headers(call[1].headers);
    expect(headers.get("Content-Type")).toBe("application/json");
  });

  it("lança ApiHttpError com envelope de erro", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        return new Response(
          JSON.stringify({
            error: { code: "NOT_FOUND", message: "recurso ausente" },
            meta: { correlationId: "c-err" },
          }),
          {
            status: 404,
            headers: { "Content-Type": "application/json" },
          },
        );
      }),
    );

    let caught: unknown;
    try {
      await apiRequest("/x");
    } catch (e) {
      caught = e;
    }
    expect(caught).toBeInstanceOf(ApiHttpError);
    const err = caught as ApiHttpError;
    expect(err.status).toBe(404);
    expect(err.body?.meta.correlationId).toBe("c-err");
  });
});
