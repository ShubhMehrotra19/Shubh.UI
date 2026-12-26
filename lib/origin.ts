/** The address someone reached us at, so commands also work from a copy running on their own computer. */
export function originOf(request: Request) {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/+$/, "");
  const host = request.headers.get("host") ?? new URL(request.url).host;
  return `${/^(localhost|127\.|\[::1\])/.test(host) ? "http" : "https"}://${host}`;
}
