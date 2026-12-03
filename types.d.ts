/** Values accepted for custom Cache-Control extension directives. */
export type ExtensionDirectiveValue =
  true | number | string | string[] | undefined;

/** Cache-Control directives accepted by {@link cacheControl}. */
export type Directives = {
  /**
   * For responses, sets the freshness lifetime in seconds; for requests, sets
   * the maximum age of an acceptable stored response. Duration strings are
   * converted to seconds.
   *
   * @see {@link https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control#max-age MDN: max-age}
   */
  maxAge?: string | number;

  /**
   * Sets the freshness lifetime, in seconds, for shared caches. It takes
   * precedence over `maxAge` in shared caches. Duration strings are converted
   * to seconds.
   *
   * @see {@link https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control#s-maxage MDN: s-maxage}
   */
  sMaxAge?: string | number;

  /**
   * For requests, allows a stale response; optionally limits its staleness in
   * seconds. Set to `true` to omit the limit.
   *
   * @see {@link https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control#max-stale MDN: max-stale}
   */
  maxStale?: string | number | true;

  /**
   * For requests, requires a response to have at least this many seconds of
   * freshness. Duration strings are converted to seconds.
   *
   * @see {@link https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control#min-fresh MDN: min-fresh}
   */
  minFresh?: string | number;

  /**
   * Allows a cache to reuse a stale response while revalidating it in the
   * background, for up to this many seconds. Duration strings are converted to
   * seconds.
   *
   * @see {@link https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control#stale-while-revalidate MDN: stale-while-revalidate}
   */
  staleWhileRevalidate?: string | number;

  /**
   * Allows a stale response to be served after an error for this many seconds.
   * Duration strings are converted to seconds.
   *
   * @see {@link https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control#stale-if-error MDN: stale-if-error}
   */
  staleIfError?: string | number;

  /**
   * Instructs caches not to store the request or response.
   *
   * @see {@link https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control#no-store MDN: no-store}
   */
  noStore?: true;

  /**
   * Instructs intermediaries not to transform response content.
   *
   * @see {@link https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control#no-transform MDN: no-transform}
   */
  noTransform?: true;

  /**
   * For requests, asks a cache to return a stored response only, without
   * contacting the origin.
   *
   * @see {@link https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control#only-if-cached MDN: only-if-cached}
   */
  onlyIfCached?: true;

  /**
   * Requires a stale response to be revalidated before it is reused.
   *
   * @see {@link https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control#must-revalidate MDN: must-revalidate}
   */
  mustRevalidate?: true;

  /**
   * Requires stale responses in shared caches to be revalidated before reuse.
   *
   * @see {@link https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control#proxy-revalidate MDN: proxy-revalidate}
   */
  proxyRevalidate?: true;

  /**
   * Allows a cache to store the response only if it understands the caching
   * requirements for the response's status code.
   *
   * @see {@link https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control#must-understand MDN: must-understand}
   */
  mustUnderstand?: true;

  /**
   * Indicates that a response may be stored by shared caches.
   *
   * @see {@link https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control#public MDN: public}
   */
  public?: true;

  /**
   * Indicates that a fresh response is not expected to change.
   *
   * @see {@link https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control#immutable MDN: immutable}
   */
  immutable?: true;

  /**
   * For requests, asks caches to validate before reuse. For responses, permits
   * storage but requires validation before reuse. Field names qualify the
   * response directive; arrays are emitted as a quoted list.
   *
   * @see {@link https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control#no-cache MDN: no-cache}
   */
  noCache?: true | string | string[];

  /**
   * Restricts a response to private caches. With field names, shared caches may
   * store the response after removing those fields. Pass `true` for the bare
   * directive; arrays are emitted as a quoted list.
   *
   * @see {@link https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control#private MDN: private}
   */
  private?: true | string | string[];

  [extension: string]: ExtensionDirectiveValue;
};

/**
 * Creates a Cache-Control header value from a directives object.
 *
 * @see {@link https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control MDN: Cache-Control}
 */
declare function cacheControl(directives: Directives): string;

export default cacheControl;
