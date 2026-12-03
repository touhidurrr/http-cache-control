# http-cache-control

Build an HTTP
[`Cache-Control`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control)
header value from a JavaScript directives object.

## Features

- 🪶 Tiny, 1.24KB js footprint.
- ⏱️ Write durations naturally, like `"1h30m" → 5400` seconds, thanks to
  [`parse-duration`](https://www.npmjs.com/package/parse-duration).
- 🧾 Array support for `noCache` and `private`:
  `noCache: ["Set-Cookie", "Authorization"]` becomes
  `no-cache="Set-Cookie, Authorization"`.
- 📘 TypeScript definitions included.

## Install

```sh
npm install http-cache-control
bun add http-cache-control
pnpm add http-cache-control
yarn add http-cache-control
```

## Usage

```js
import cacheControl from "http-cache-control";

const value = cacheControl({
  public: true,
  maxAge: "1 hour",
  staleWhileRevalidate: "30 seconds",
  noCache: ["Set-Cookie", "Authorization"],
});

console.log(value);
// public, max-age=3600, stale-while-revalidate=30, no-cache="Set-Cookie, Authorization"
```

## Directives

Each example shows an object property and the directive it generates. See the
[MDN Cache-Control reference](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control)
for details on how the directives work.

Custom extension directives are supported as described in
[RFC 9111 §5.2.3](https://www.rfc-editor.org/rfc/rfc9111.html#section-5.2.3).
Their names are normalized like built-in directives and must be valid HTTP
tokens
([RFC 9110 §5.6.2](https://www.rfc-editor.org/rfc/rfc9110.html#section-5.6.2)).
Recognized duration strings are converted to seconds; other strings are quoted.
Arrays are joined and quoted, while numbers and `true` are emitted directly. For
example, `customDuration: "1h30m"` becomes `custom-duration=5400`.

| Property                                                                                                                           | What it does                                                                                                           | Example                                                                             |
| ---------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| [`maxAge`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control#max-age)                              | For responses, sets how long they stay fresh. For requests, limits the age of an acceptable stored response.           | `maxAge: "1h"` → `max-age=3600`                                                     |
| [`sMaxAge`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control#s-maxage)                            | Sets freshness lifetime in shared caches, overriding `max-age` there.                                                  | `sMaxAge: "1h"` → `s-maxage=3600`                                                   |
| [`maxStale`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control#max-stale)                          | Lets a request accept a stale response up to the given age; without a value, any age is acceptable.                    | `maxStale: true` → `max-stale`; `maxStale: "5m"` → `max-stale=300`                  |
| [`minFresh`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control#min-fresh)                          | Requests a response that will remain fresh for at least the given time.                                                | `minFresh: "30s"` → `min-fresh=30`                                                  |
| [`staleWhileRevalidate`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control#stale-while-revalidate) | Lets a cache reuse a stale response for this period while revalidating it in the background.                           | `staleWhileRevalidate: "1m"` → `stale-while-revalidate=60`                          |
| [`staleIfError`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control#stale-if-error)                 | Lets a cache serve a stale response for this period if an upstream server returns an error.                            | `staleIfError: "1m"` → `stale-if-error=60`                                          |
| [`noStore`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control#no-store)                            | On responses, tells caches not to store the response. On requests, asks them not to store the request or its response. | `noStore: true` → `no-store`                                                        |
| [`noTransform`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control#no-transform)                    | Tells intermediaries not to transform the response contents, whether set on the request or response.                   | `noTransform: true` → `no-transform`                                                |
| [`onlyIfCached`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control#only-if-cached)                 | Requests a cached response only; if none is available, the cache returns `504 Gateway Timeout`.                        | `onlyIfCached: true` → `only-if-cached`                                             |
| [`mustRevalidate`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control#must-revalidate)              | Requires a stale response to be validated with the origin before reuse.                                                | `mustRevalidate: true` → `must-revalidate`                                          |
| [`proxyRevalidate`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control#proxy-revalidate)            | Applies `must-revalidate` behavior to shared caches only.                                                              | `proxyRevalidate: true` → `proxy-revalidate`                                        |
| [`mustUnderstand`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control#must-understand)              | Tells caches to store the response only if they understand its status-code caching requirements.                       | `mustUnderstand: true` → `must-understand`                                          |
| [`public`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control#public)                               | Allows a response to be stored in a shared cache, including responses to requests with `Authorization`.                | `public: true` → `public`                                                           |
| [`immutable`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control#immutable)                         | Signals that a fresh response will not be updated.                                                                     | `immutable: true` → `immutable`                                                     |
| [`noCache`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control#no-cache)                            | Requests validation before reuse. A response may be stored, but must be validated before each reuse.                   | `noCache: ["Set-Cookie", "Authorization"]` → `no-cache="Set-Cookie, Authorization"` |
| [`private`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control#private)                             | Restricts response storage to private caches. Field names let shared caches store it after removing those fields.      | `private: ["Set-Cookie"]` → `private="Set-Cookie"`                                  |
