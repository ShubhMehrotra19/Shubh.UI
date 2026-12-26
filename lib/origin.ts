import { address, site } from "@/lib/site";

/** This computer, or one on the same network. */
const local = /^(localhost|127(\.\d+){3}|\[::1\]|10(\.\d+){3}|192\.168(\.\d+){2}|172\.(1[6-9]|2\d|3[01])(\.\d+){2})(:\d+)?$/;

/** The site's address for install commands. Only a local one is taken from the request, since anyone can write that header. */
export function originOf(request: Request) {
  const host = request.headers.get("host") ?? "";
  return !address && local.test(host) ? `http://${host}` : site.url;
}

/** For answers that depend on the address: never kept when it came from the request. */
export const caching: Record<string, string> = address ? {} : { "Cache-Control": "no-store" };
