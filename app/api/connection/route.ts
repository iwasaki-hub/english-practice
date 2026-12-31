import { getSupabaseConfig } from "../../_lib/supabase/config";

// Use only the public key, with no user cookies. Never return bucket metadata.
export async function GET() {
  const headers = { "Cache-Control": "no-store" };
  try {
    const { url, key } = getSupabaseConfig();
    const result = await fetch(url + "/storage/v1/bucket?limit=1", {
      headers: { apikey: key },
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    if (result.ok && Array.isArray(await result.json())) {
      return Response.json({ ok: true }, { headers });
    }
    return Response.json({ ok: false }, { headers, status: 502 });
  } catch (error) {
    const timeout = error instanceof Error && error.name === "TimeoutError";
    return Response.json({ ok: false }, { headers, status: timeout ? 504 : 503 });
  }
}
