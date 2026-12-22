import { type Handler, NoMatch, type RouteIntrinsics } from "#core/router.ts";

// Standardized HTTP methods + string escape hatch
// See:
// - <https://www.rfc-editor.org/rfc/rfc9110.html#section-9>
// - <https://www.rfc-editor.org/rfc/rfc5789.html>
export type Method =
  | "GET"
  | "HEAD"
  | "POST"
  | "PUT"
  | "DELETE"
  | "CONNECT"
  | "OPTIONS"
  | "TRACE"
  | "PATCH"
  | (string & {});

export const filterMethod = <TCtxData extends RouteIntrinsics>(
  method: Method | Iterable<Method>,
): Handler<TCtxData, typeof NoMatch | undefined> => {
  if (typeof method === "object" && Symbol.iterator in method) {
    const methods = new Set(method);
    return ({ request }) => (methods.has(request.method) ? undefined : NoMatch);
  }

  return ({ request }) => (request.method === method ? undefined : NoMatch);
};
