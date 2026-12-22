import { appOrigin } from "@/lib/app-origin";

export async function pb(
  path: string,
  body?: object,
  token = "",
  method = body ? "POST" : "GET",
) {
  return fetch(process.env.POCKETBASE_URL + "/api/collections/" + path, {
    method,
    headers: { "Content-Type": "application/json", Authorization: token },
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
    body: JSON.stringify(body),
  });
}

export function sameOrigin(request: Request, contentType = "application/json") {
  return (
    request.headers.get("origin") === appOrigin() &&
    request.headers.get("content-type")?.split(";")[0] === contentType
  );
}
