import { expect, test } from "bun:test";
import cacheControl from "./index.js";

test("converts directive names and duration strings", () => {
  expect(
    cacheControl({
      maxAge: "1 hour",
      staleWhileRevalidate: "30 seconds",
    }),
  ).toBe("max-age=3600, stale-while-revalidate=30");
});

test("emits bare flags and omits false, null, and undefined values", () => {
  expect(
    cacheControl({
      public: true,
      noStore: false,
      maxAge: null,
      noCache: undefined,
    }),
  ).toBe("public");
});

test("serializes unrecognized extension strings as quoted, escaped values", () => {
  expect(cacheControl({ extension: 'not "a" value' })).toBe(
    'extension="not \\"a\\" value"',
  );
});

test("quotes field-name arrays", () => {
  expect(
    cacheControl({
      noCache: ["Set-Cookie", "Authorization"],
      private: ["Set-Cookie"],
    }),
  ).toBe('no-cache="Set-Cookie, Authorization", private="Set-Cookie"');
});

test("preserves numeric values, including zero", () => {
  expect(cacheControl({ maxAge: 0, minFresh: 30 })).toBe(
    "max-age=0, min-fresh=30",
  );
});

test("emits delta-seconds arguments as unquoted integers", () => {
  expect(
    cacheControl({
      maxAge: "1 second",
      sMaxAge: 2,
      maxStale: "3 seconds",
      minFresh: 4,
      staleWhileRevalidate: "5 seconds",
      staleIfError: 6,
    }),
  ).toBe(
    "max-age=1, s-maxage=2, max-stale=3, min-fresh=4, stale-while-revalidate=5, stale-if-error=6",
  );
});

test("serializes a zero duration as zero seconds", () => {
  expect(cacheControl({ maxAge: "0 minutes" })).toBe("max-age=0");
});

test("keeps single-field no-cache arguments quoted", () => {
  expect(cacheControl({ noCache: ["ETag"] })).toBe('no-cache="ETag"');
});

test("serializes every supported directive name", () => {
  expect(
    cacheControl({
      maxAge: 60,
      sMaxAge: 120,
      maxStale: true,
      minFresh: 30,
      staleWhileRevalidate: 40,
      staleIfError: 50,
      noStore: true,
      noTransform: true,
      onlyIfCached: true,
      mustRevalidate: true,
      proxyRevalidate: true,
      mustUnderstand: true,
      public: true,
      immutable: true,
      noCache: true,
      private: true,
    }),
  ).toBe(
    "max-age=60, s-maxage=120, max-stale, min-fresh=30, stale-while-revalidate=40, stale-if-error=50, no-store, no-transform, only-if-cached, must-revalidate, proxy-revalidate, must-understand, public, immutable, no-cache, private",
  );
});

test("quotes scalar no-cache and private field-name arguments", () => {
  expect(
    cacheControl({
      noCache: "ETag",
      private: "Set-Cookie",
    }),
  ).toBe('no-cache="ETag", private="Set-Cookie"');
});

test("parses extension durations and quotes other extension strings", () => {
  expect(
    cacheControl({
      customDuration: "1h30m",
      customText: 'not "a" value',
      customNumber: 30,
      customFlag: true,
      customList: ["one", "two"],
    }),
  ).toBe(
    'custom-duration=5400, custom-text="not \\"a\\" value", custom-number=30, custom-flag, custom-list="one, two"',
  );
});

test("rejects invalid extension directive names", () => {
  expect(() => cacheControl({ "invalid name": "value" })).toThrow(TypeError);
});

test("rejects invalid delta-seconds values", () => {
  expect(() => cacheControl({ maxAge: -1 })).toThrow(RangeError);
  expect(() => cacheControl({ maxAge: 1.5 })).toThrow(RangeError);
  expect(() => cacheControl({ maxAge: "not a duration" })).toThrow(TypeError);
  expect(() => cacheControl({ staleIfError: "-1 second" })).toThrow(RangeError);
});

test("rejects invalid field names in no-cache and private lists", () => {
  expect(() => cacheControl({ noCache: ["Bad Field"] })).toThrow(TypeError);
  expect(() => cacheControl({ private: ["ETag\r\nX-Injected: yes"] })).toThrow(
    TypeError,
  );
  expect(() => cacheControl({ noCache: [] })).toThrow(TypeError);
});
