import { readFile } from "node:fs/promises";
import { join } from "node:path";

export async function GET(request: Request) {
  const host = request.headers.get("host") ?? "";
  if (process.env.NODE_ENV !== "development" ||
      !/^(localhost|127\.0\.0\.1):\d+$/.test(host) ||
      request.headers.get("sec-fetch-site") !== "same-origin") {
    return new Response(null, { status: 404 });
  }
  try {
    const data = await readFile(join(process.cwd(), ".local", "vocabulary.json"), "utf8");
    return new Response(data, {
      headers: { "Content-Type": "application/json", "Cache-Control": "private, no-store" },
    });
  } catch {
    return new Response(null, { status: 404 });
  }
}
