import { execFile } from "node:child_process";
import { decode, mergeSessions, type Session } from "../../_lib/session-model";

const path = "repos/iwasaki-hub/english-practice/contents/learning-log/sessions.json";

function github(args: string[], input?: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = execFile("gh", ["api", "--hostname", "github.com", ...args], {
      timeout: 20000, maxBuffer: 3000000, windowsHide: true,
    }, (error, stdout) => {
      if (error) reject(new Error("GitHub request failed"));
      else resolve(stdout);
    });
    child.stdin?.on("error", reject);
    child.stdin?.end(input);
  });
}

function allowed(request: Request) {
  const host = request.headers.get("host") ?? "";
  return process.env.NODE_ENV === "development" &&
    process.env.PHRASE_GITHUB_SYNC === "1" &&
    /^(localhost|127\.0\.0\.1):\d+$/.test(host) &&
    request.headers.get("sec-fetch-site") === "same-origin" &&
    request.headers.get("x-phrase-sync") === "1" &&
    (request.method === "GET" || request.headers.get("origin") === "http://" + host);
}

async function sync(entry?: Session) {
  const file = JSON.parse(await github([path + "?ref=main"]));
  if (file.encoding !== "base64" || !file.sha) throw new Error("Invalid log");
  const raw = Buffer.from(file.content, "base64").toString("utf8");
  const history = decode(raw);
  if (!entry) return history;
  // Refuse to rewrite a file containing unrecognized fields.
  if (JSON.stringify(JSON.parse(raw)) !== JSON.stringify(history)) throw new Error("Unexpected schema");
  const next = mergeSessions([entry], history);
  if (next.length === history.length) return history;
  const data = Buffer.from(JSON.stringify(next, null, 2) + "\n");
  if (data.length > 1000000) throw new Error("Log too large");
  await github(["--method", "PUT", path, "--input", "-"], JSON.stringify({
    branch: "main", sha: file.sha, message: "Add English practice summary",
    content: data.toString("base64"),
  }));
  return next;
}

async function handle(request: Request) {
  if (!allowed(request)) return new Response(null, { status: 403 });
  let entry: Session | undefined;
  if (request.method === "POST") {
    try {
      const body = await request.json();
      [entry] = decode(JSON.stringify([body]));
    } catch {
      return new Response(null, { status: 400 });
    }
  }
  try {
    return Response.json(await sync(entry), { headers: { "Cache-Control": "no-store" } });
  } catch {
    return new Response(null, { status: 502 });
  }
}

export { handle as GET, handle as POST };
