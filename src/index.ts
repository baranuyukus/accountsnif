interface Env {
  accountsnif_db: D1Database;
}

type ApiResponse = Record<string, unknown>;

const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET,POST,OPTIONS",
  "access-control-allow-headers": "content-type"
};

function json(body: ApiResponse, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: JSON_HEADERS
  });
}

async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

function getTextPayload(body: unknown): string | null {
  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body)
  ) {
    return null;
  }

  const entries = Object.entries(body);
  if (entries.length !== 1 || entries[0][0] !== "text") {
    return null;
  }

  const text = entries[0][1];
  if (typeof text !== "string") {
    return null;
  }

  const trimmed = text.trim();
  if (trimmed.length === 0 || trimmed.length > 10_000) {
    return null;
  }

  return trimmed;
}

async function createRecord(request: Request, env: Env): Promise<Response> {
  const text = getTextPayload(await readJson(request));
  if (!text) {
    return json(
      { ok: false, error: "Body must be JSON with only a non-empty text field." },
      400
    );
  }

  const userAgent = request.headers.get("user-agent");
  const result = await env.accountsnif_db.prepare(
    "INSERT INTO records (text, user_agent) VALUES (?, ?) RETURNING id"
  ).bind(text, userAgent).first<{ id: number }>();

  return json({ ok: true, id: result?.id });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: JSON_HEADERS });
    }

    if (request.method === "GET" && url.pathname === "/health") {
      return json({ ok: true });
    }

    if (request.method === "POST" && url.pathname === "/records") {
      return createRecord(request, env);
    }

    return json({ ok: false, error: "Not found" }, 404);
  }
};
