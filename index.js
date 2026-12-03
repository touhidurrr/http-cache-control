import parse from "parse-duration";

/**
 * RFC 9111 delta-seconds directives, including the stale extensions from RFC 5861.
 *
 * @see https://www.rfc-editor.org/rfc/rfc9111.html#section-1.2.2
 * @see https://www.rfc-editor.org/rfc/rfc9111.html#section-5.2
 * @see https://www.rfc-editor.org/rfc/rfc5861.html#section-3
 * @see https://www.rfc-editor.org/rfc/rfc5861.html#section-4
 */
const deltaSecondsDirectives = new Set([
  "maxAge",
  "sMaxAge",
  "maxStale",
  "minFresh",
  "staleWhileRevalidate",
  "staleIfError",
]);

/**
 * Bare flag directives defined by RFC 9111, plus the immutable extension.
 *
 * @see https://www.rfc-editor.org/rfc/rfc9111.html#section-5.2
 * @see https://www.rfc-editor.org/rfc/rfc8246.html#section-2
 */
const flagDirectives = new Set([
  "noStore",
  "noTransform",
  "onlyIfCached",
  "mustRevalidate",
  "proxyRevalidate",
  "mustUnderstand",
  "public",
  "immutable",
]);

/**
 * These arguments are quoted lists of HTTP field names.
 *
 * @see https://www.rfc-editor.org/rfc/rfc9111.html#section-5.2.2.4
 * @see https://www.rfc-editor.org/rfc/rfc9111.html#section-5.2.2.7
 * @see https://www.rfc-editor.org/rfc/rfc9110.html#section-5.1
 * @see https://www.rfc-editor.org/rfc/rfc9110.html#section-5.6.2
 */
const fieldListDirectives = new Set(["noCache", "private"]);

const tokenPattern = /^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/;

/**
 * Create a Cache-Control header value from a directives object.
 *
 * Duration strings are converted to seconds when parse-duration recognizes
 * them.
 *
 * @param {import("./types.d.ts").Directives} directives
 * @returns {string}
 * @see https://www.rfc-editor.org/rfc/rfc9111.html#section-5.2
 */
export default function cacheControl(directives) {
  return Object.entries(directives)
    .filter(
      ([, value]) => value !== null && value !== undefined && value !== false,
    )
    .map(([key, value]) => {
      const directive =
        key === "sMaxAge" ? "s-maxage" : (
          key.replace(/([A-Z])/g, "-$1").toLowerCase()
        );

      if (!tokenPattern.test(directive)) {
        throw new TypeError(`Invalid Cache-Control directive name: ${key}`);
      }

      if (deltaSecondsDirectives.has(key)) {
        if (key === "maxStale" && value === true) {
          return directive;
        }

        if (typeof value !== "string" && typeof value !== "number") {
          throw new TypeError(
            `${directive} must be a number of seconds or a duration string`,
          );
        }

        const seconds = typeof value === "string" ? parse(value, "s") : value;
        if (seconds === null) {
          throw new TypeError(`${directive} must be a valid duration`);
        }

        if (!Number.isSafeInteger(seconds) || seconds < 0) {
          throw new RangeError(
            `${directive} must resolve to non-negative integer seconds`,
          );
        }

        return `${directive}=${seconds}`;
      }

      if (fieldListDirectives.has(key)) {
        if (value === true) {
          return directive;
        }

        const fieldNames =
          typeof value === "string" ? [value]
          : Array.isArray(value) ? value
          : null;
        if (
          !fieldNames?.length ||
          fieldNames.some(
            (fieldName) =>
              typeof fieldName !== "string" || !tokenPattern.test(fieldName),
          )
        ) {
          throw new TypeError(
            `${directive} must be true or contain valid HTTP field names`,
          );
        }

        return `${directive}=${JSON.stringify(fieldNames.join(", "))}`;
      }

      if (flagDirectives.has(key)) {
        if (value !== true) {
          throw new TypeError(`${directive} only accepts true or omission`);
        }

        return directive;
      }

      if (value === true) {
        return directive;
      }

      if (Array.isArray(value)) {
        return `${directive}=${JSON.stringify(value.join(", "))}`;
      }

      if (typeof value === "string") {
        const seconds = parse(value, "s");
        if (seconds !== null) {
          return `${directive}=${seconds}`;
        }
      }

      return `${directive}=${JSON.stringify(value)}`;
    })
    .join(", ");
}
