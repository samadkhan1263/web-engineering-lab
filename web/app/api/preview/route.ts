// Lab 12, Task 5 (SAFE): https only, the hostname must exactly match the allowlist,
// redirects are not followed (an allowed site could redirect inside), and give up after 3 seconds.
const ALLOWED = ["example.com", "developer.mozilla.org"];

export async function GET(request: Request) {
  const url = new URL(request.url).searchParams.get("url");
  if (!url) return Response.json({ error: "Missing url" }, { status: 400 });
  let target: URL;
  try {
    target = new URL(url);
  } catch {
    return Response.json({ error: "Bad URL" }, { status: 400 });
  }
  if (target.protocol !== "https:" || !ALLOWED.includes(target.hostname)) {
    return Response.json({ error: "URL not allowed" }, { status: 400 });
  }
  const res = await fetch(target, { redirect: "manual", signal: AbortSignal.timeout(3000) });
  const html = await res.text();
  const title = html.match(/<title>(.*?)<\/title>/i)?.[1] ?? null;
  return Response.json({ title, snippet: html.slice(0, 120) });
}
