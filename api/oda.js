var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __esm = (fn, res, err) => function __init() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// sunucu/ses.js
var ses_exports = {};
__export(ses_exports, {
  ses: () => ses
});
async function ses(b, surum, oku2, yaz2) {
  if (!Array.isArray(surum) || !surum[1] || !surum[2]) return { yok: 1 };
  const [, g, t] = surum;
  if (b.tok !== g && b.tok !== t) return { dolu: 1 };
  const taraf = b.tok === g ? "G" : "T";
  const hata = { hata: "istek" };
  if (b.taraf !== taraf || g === t || typeof b.kod !== "string") return hata;
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode([b.kod, g, t].join(":")));
  const anahtar = "ses:" + Array.from(new Uint8Array(hash), (x) => x.toString(16).padStart(2, "0")).join("") + ":";
  if (b.paket !== void 0) {
    const { id, hedef, sdp } = b.paket || {};
    if (!kimlik(id) || typeof sdp !== "string" || sdp.length > 24e3 || (sdp === "" ? hedef !== "" : !kimlik(hedef) || !sdp.startsWith("v=0") || !/^m=audio /m.test(sdp) || /^m=(?!audio |application )/m.test(sdp))) return hata;
    await yaz2(anahtar + taraf, { id, hedef, sdp }, 90);
  }
  return { karsi: await oku2(anahtar + (taraf === "G" ? "T" : "G")) || null };
}
var kimlik;
var init_ses = __esm({
  "sunucu/ses.js"() {
    kimlik = (s) => typeof s === "string" && /^[a-f0-9]{32}$/.test(s);
  }
});

// node_modules/@vercel/functions/get-context.js
var require_get_context = __commonJS({
  "node_modules/@vercel/functions/get-context.js"(exports2, module2) {
    "use strict";
    var __defProp2 = Object.defineProperty;
    var __getOwnPropDesc2 = Object.getOwnPropertyDescriptor;
    var __getOwnPropNames2 = Object.getOwnPropertyNames;
    var __hasOwnProp2 = Object.prototype.hasOwnProperty;
    var __export2 = (target, all) => {
      for (var name in all)
        __defProp2(target, name, { get: all[name], enumerable: true });
    };
    var __copyProps2 = (to, from, except, desc) => {
      if (from && typeof from === "object" || typeof from === "function") {
        for (let key of __getOwnPropNames2(from))
          if (!__hasOwnProp2.call(to, key) && key !== except)
            __defProp2(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc2(from, key)) || desc.enumerable });
      }
      return to;
    };
    var __toCommonJS2 = (mod) => __copyProps2(__defProp2({}, "__esModule", { value: true }), mod);
    var get_context_exports = {};
    __export2(get_context_exports, {
      SYMBOL_FOR_REQ_CONTEXT: () => SYMBOL_FOR_REQ_CONTEXT,
      getContext: () => getContext
    });
    module2.exports = __toCommonJS2(get_context_exports);
    var SYMBOL_FOR_REQ_CONTEXT = /* @__PURE__ */ Symbol.for("@vercel/request-context");
    function getContext() {
      const fromSymbol = globalThis;
      return fromSymbol[SYMBOL_FOR_REQ_CONTEXT]?.get?.() ?? {};
    }
  }
});

// node_modules/@vercel/functions/cache/in-memory-cache.js
var require_in_memory_cache = __commonJS({
  "node_modules/@vercel/functions/cache/in-memory-cache.js"(exports2, module2) {
    "use strict";
    var __defProp2 = Object.defineProperty;
    var __getOwnPropDesc2 = Object.getOwnPropertyDescriptor;
    var __getOwnPropNames2 = Object.getOwnPropertyNames;
    var __hasOwnProp2 = Object.prototype.hasOwnProperty;
    var __export2 = (target, all) => {
      for (var name in all)
        __defProp2(target, name, { get: all[name], enumerable: true });
    };
    var __copyProps2 = (to, from, except, desc) => {
      if (from && typeof from === "object" || typeof from === "function") {
        for (let key of __getOwnPropNames2(from))
          if (!__hasOwnProp2.call(to, key) && key !== except)
            __defProp2(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc2(from, key)) || desc.enumerable });
      }
      return to;
    };
    var __toCommonJS2 = (mod) => __copyProps2(__defProp2({}, "__esModule", { value: true }), mod);
    var in_memory_cache_exports = {};
    __export2(in_memory_cache_exports, {
      InMemoryCache: () => InMemoryCache
    });
    module2.exports = __toCommonJS2(in_memory_cache_exports);
    var InMemoryCache = class {
      constructor() {
        this.cache = {};
      }
      async get(key) {
        const entry = this.cache[key];
        if (entry) {
          if (entry.ttl && entry.lastModified + entry.ttl * 1e3 < Date.now()) {
            await this.delete(key);
            return null;
          }
          return JSON.parse(entry.value);
        }
        return null;
      }
      async set(key, value, options) {
        const serialized = JSON.stringify(value ?? null);
        this.cache[key] = {
          value: serialized,
          lastModified: Date.now(),
          ttl: options?.ttl,
          tags: new Set(options?.tags || [])
        };
      }
      async delete(key) {
        delete this.cache[key];
      }
      async expireTag(tag) {
        const tags = Array.isArray(tag) ? tag : [tag];
        for (const key in this.cache) {
          if (Object.prototype.hasOwnProperty.call(this.cache, key)) {
            const entry = this.cache[key];
            if (tags.some((t) => entry.tags.has(t))) {
              delete this.cache[key];
            }
          }
        }
      }
    };
  }
});

// node_modules/@vercel/functions/cache/build-client.js
var require_build_client = __commonJS({
  "node_modules/@vercel/functions/cache/build-client.js"(exports2, module2) {
    "use strict";
    var __defProp2 = Object.defineProperty;
    var __getOwnPropDesc2 = Object.getOwnPropertyDescriptor;
    var __getOwnPropNames2 = Object.getOwnPropertyNames;
    var __hasOwnProp2 = Object.prototype.hasOwnProperty;
    var __export2 = (target, all) => {
      for (var name in all)
        __defProp2(target, name, { get: all[name], enumerable: true });
    };
    var __copyProps2 = (to, from, except, desc) => {
      if (from && typeof from === "object" || typeof from === "function") {
        for (let key of __getOwnPropNames2(from))
          if (!__hasOwnProp2.call(to, key) && key !== except)
            __defProp2(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc2(from, key)) || desc.enumerable });
      }
      return to;
    };
    var __toCommonJS2 = (mod) => __copyProps2(__defProp2({}, "__esModule", { value: true }), mod);
    var build_client_exports = {};
    __export2(build_client_exports, {
      BuildCache: () => BuildCache
    });
    module2.exports = __toCommonJS2(build_client_exports);
    var import_index = require_cache();
    var BuildCache = class {
      constructor({
        endpoint,
        headers,
        onError,
        timeout = 500
      }) {
        this.get = async (key) => {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), this.timeout);
          try {
            const res = await fetch(`${this.endpoint}${key}`, {
              headers: this.headers,
              method: "GET",
              signal: controller.signal
            });
            if (res.status === 404) {
              clearTimeout(timeoutId);
              return null;
            }
            if (res.status === 200) {
              const cacheState = res.headers.get(
                import_index.HEADERS_VERCEL_CACHE_STATE
              );
              if (cacheState !== import_index.PkgCacheState.Fresh) {
                res.body?.cancel?.();
                clearTimeout(timeoutId);
                return null;
              }
              const result = await res.json();
              clearTimeout(timeoutId);
              return result;
            } else {
              clearTimeout(timeoutId);
              throw new Error(`Failed to get cache: ${res.statusText}`);
            }
          } catch (error) {
            clearTimeout(timeoutId);
            if (error.name === "AbortError") {
              const timeoutError = new Error(
                `Cache request timed out after ${this.timeout}ms`
              );
              timeoutError.stack = error.stack;
              this.onError?.(timeoutError);
            } else {
              this.onError?.(error);
            }
            return null;
          }
        };
        this.set = async (key, value, options) => {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), this.timeout);
          try {
            const optionalHeaders = {};
            if (options?.ttl) {
              optionalHeaders[import_index.HEADERS_VERCEL_REVALIDATE] = options.ttl.toString();
            }
            if (options?.tags && options.tags.length > 0) {
              optionalHeaders[import_index.HEADERS_VERCEL_CACHE_TAGS] = options.tags.join(",");
            }
            if (options?.name) {
              optionalHeaders[import_index.HEADERS_VERCEL_CACHE_ITEM_NAME] = options.name;
            }
            const res = await fetch(`${this.endpoint}${key}`, {
              method: "POST",
              headers: {
                ...this.headers,
                ...optionalHeaders
              },
              body: JSON.stringify(value),
              signal: controller.signal
            });
            clearTimeout(timeoutId);
            if (res.status !== 200) {
              throw new Error(`Failed to set cache: ${res.status} ${res.statusText}`);
            }
          } catch (error) {
            clearTimeout(timeoutId);
            if (error.name === "AbortError") {
              const timeoutError = new Error(
                `Cache request timed out after ${this.timeout}ms`
              );
              timeoutError.stack = error.stack;
              this.onError?.(timeoutError);
            } else {
              this.onError?.(error);
            }
          }
        };
        this.delete = async (key) => {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), this.timeout);
          try {
            const res = await fetch(`${this.endpoint}${key}`, {
              method: "DELETE",
              headers: this.headers,
              signal: controller.signal
            });
            clearTimeout(timeoutId);
            if (res.status !== 200) {
              throw new Error(`Failed to delete cache: ${res.statusText}`);
            }
          } catch (error) {
            clearTimeout(timeoutId);
            if (error.name === "AbortError") {
              const timeoutError = new Error(
                `Cache request timed out after ${this.timeout}ms`
              );
              timeoutError.stack = error.stack;
              this.onError?.(timeoutError);
            } else {
              this.onError?.(error);
            }
          }
        };
        this.expireTag = async (tag) => {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), this.timeout);
          try {
            if (Array.isArray(tag)) {
              tag = tag.join(",");
            }
            const res = await fetch(`${this.endpoint}revalidate?tags=${tag}`, {
              method: "POST",
              headers: this.headers,
              signal: controller.signal
            });
            clearTimeout(timeoutId);
            if (res.status !== 200) {
              throw new Error(`Failed to revalidate tag: ${res.statusText}`);
            }
          } catch (error) {
            clearTimeout(timeoutId);
            if (error.name === "AbortError") {
              const timeoutError = new Error(
                `Cache request timed out after ${this.timeout}ms`
              );
              timeoutError.stack = error.stack;
              this.onError?.(timeoutError);
            } else {
              this.onError?.(error);
            }
          }
        };
        this.endpoint = endpoint;
        this.headers = headers;
        this.onError = onError;
        this.timeout = timeout;
      }
    };
  }
});

// node_modules/@vercel/functions/cache/key-hash.js
var require_key_hash = __commonJS({
  "node_modules/@vercel/functions/cache/key-hash.js"(exports2, module2) {
    "use strict";
    var __defProp2 = Object.defineProperty;
    var __getOwnPropDesc2 = Object.getOwnPropertyDescriptor;
    var __getOwnPropNames2 = Object.getOwnPropertyNames;
    var __hasOwnProp2 = Object.prototype.hasOwnProperty;
    var __export2 = (target, all) => {
      for (var name in all)
        __defProp2(target, name, { get: all[name], enumerable: true });
    };
    var __copyProps2 = (to, from, except, desc) => {
      if (from && typeof from === "object" || typeof from === "function") {
        for (let key of __getOwnPropNames2(from))
          if (!__hasOwnProp2.call(to, key) && key !== except)
            __defProp2(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc2(from, key)) || desc.enumerable });
      }
      return to;
    };
    var __toCommonJS2 = (mod) => __copyProps2(__defProp2({}, "__esModule", { value: true }), mod);
    var key_hash_exports = {};
    __export2(key_hash_exports, {
      sha256Hex: () => sha256Hex
    });
    module2.exports = __toCommonJS2(key_hash_exports);
    var nodeCrypto = globalThis.process?.getBuiltinModule?.("node:crypto");
    var encoder = new TextEncoder();
    function toHex(bytes) {
      let hex = "";
      for (let i = 0; i < bytes.length; i++) {
        hex += bytes[i].toString(16).padStart(2, "0");
      }
      return hex;
    }
    function sha256Hex(key) {
      if (nodeCrypto) {
        return nodeCrypto.hash("sha256", key);
      }
      return crypto.subtle.digest("SHA-256", encoder.encode(key)).then((digest) => toHex(new Uint8Array(digest)));
    }
  }
});

// node_modules/@vercel/functions/cache/index.js
var require_cache = __commonJS({
  "node_modules/@vercel/functions/cache/index.js"(exports2, module2) {
    "use strict";
    var __defProp2 = Object.defineProperty;
    var __getOwnPropDesc2 = Object.getOwnPropertyDescriptor;
    var __getOwnPropNames2 = Object.getOwnPropertyNames;
    var __hasOwnProp2 = Object.prototype.hasOwnProperty;
    var __export2 = (target, all) => {
      for (var name in all)
        __defProp2(target, name, { get: all[name], enumerable: true });
    };
    var __copyProps2 = (to, from, except, desc) => {
      if (from && typeof from === "object" || typeof from === "function") {
        for (let key of __getOwnPropNames2(from))
          if (!__hasOwnProp2.call(to, key) && key !== except)
            __defProp2(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc2(from, key)) || desc.enumerable });
      }
      return to;
    };
    var __toCommonJS2 = (mod) => __copyProps2(__defProp2({}, "__esModule", { value: true }), mod);
    var cache_exports = {};
    __export2(cache_exports, {
      HEADERS_VERCEL_CACHE_ITEM_NAME: () => HEADERS_VERCEL_CACHE_ITEM_NAME,
      HEADERS_VERCEL_CACHE_STATE: () => HEADERS_VERCEL_CACHE_STATE,
      HEADERS_VERCEL_CACHE_TAGS: () => HEADERS_VERCEL_CACHE_TAGS,
      HEADERS_VERCEL_REVALIDATE: () => HEADERS_VERCEL_REVALIDATE,
      PkgCacheState: () => PkgCacheState,
      getCache: () => getCache2
    });
    module2.exports = __toCommonJS2(cache_exports);
    var import_get_context = require_get_context();
    var import_in_memory_cache = require_in_memory_cache();
    var import_build_client = require_build_client();
    var import_key_hash = require_key_hash();
    var defaultKeyHashFunction = import_key_hash.sha256Hex;
    var defaultNamespaceSeparator = "$";
    var inMemoryCacheInstance = null;
    var buildCacheInstance = null;
    var getCache2 = (cacheOptions) => {
      const resolveCache = () => {
        let cache;
        if ((0, import_get_context.getContext)().cache) {
          cache = (0, import_get_context.getContext)().cache;
        } else {
          cache = getCacheImplementation(
            process.env.SUSPENSE_CACHE_DEBUG === "true"
          );
        }
        return cache;
      };
      return wrapWithKeyTransformation(
        resolveCache,
        createKeyTransformer(cacheOptions)
      );
    };
    function createKeyTransformer(cacheOptions) {
      const hashFunction = cacheOptions?.keyHashFunction || defaultKeyHashFunction;
      return async (key) => {
        const hashed = await hashFunction(key);
        if (!cacheOptions?.namespace)
          return hashed;
        const separator = cacheOptions.namespaceSeparator || defaultNamespaceSeparator;
        return `${cacheOptions.namespace}${separator}${hashed}`;
      };
    }
    function wrapWithKeyTransformation(resolveCache, makeKey) {
      return {
        get: async (key) => {
          const cache = resolveCache();
          return cache.get(await makeKey(key));
        },
        set: async (key, value, options) => {
          const cache = resolveCache();
          return cache.set(await makeKey(key), value, {
            ...options,
            name: options?.name ?? key
          });
        },
        delete: async (key) => {
          const cache = resolveCache();
          return cache.delete(await makeKey(key));
        },
        expireTag: (tag) => {
          return resolveCache().expireTag(tag);
        }
      };
    }
    var warnedCacheUnavailable = false;
    function getCacheImplementation(debug) {
      if (!inMemoryCacheInstance) {
        inMemoryCacheInstance = new import_in_memory_cache.InMemoryCache();
      }
      if (process.env.RUNTIME_CACHE_DISABLE_BUILD_CACHE === "true") {
        debug && console.log("Using InMemoryCache as build cache is disabled");
        return inMemoryCacheInstance;
      }
      const { RUNTIME_CACHE_ENDPOINT, RUNTIME_CACHE_HEADERS } = process.env;
      if (debug) {
        console.log("Runtime cache environment variables:", {
          RUNTIME_CACHE_ENDPOINT,
          RUNTIME_CACHE_HEADERS
        });
      }
      if (!RUNTIME_CACHE_ENDPOINT || !RUNTIME_CACHE_HEADERS) {
        if (!warnedCacheUnavailable) {
          console.warn(
            "Runtime Cache unavailable in this environment. Falling back to in-memory cache."
          );
          warnedCacheUnavailable = true;
        }
        return inMemoryCacheInstance;
      }
      if (!buildCacheInstance) {
        let parsedHeaders = {};
        try {
          parsedHeaders = JSON.parse(RUNTIME_CACHE_HEADERS);
        } catch (e) {
          console.error("Failed to parse RUNTIME_CACHE_HEADERS:", e);
          return inMemoryCacheInstance;
        }
        let timeout = 500;
        if (process.env.RUNTIME_CACHE_TIMEOUT) {
          const parsed = parseInt(process.env.RUNTIME_CACHE_TIMEOUT, 10);
          if (!isNaN(parsed) && parsed > 0) {
            timeout = parsed;
          } else {
            console.warn(
              `Invalid RUNTIME_CACHE_TIMEOUT value: "${process.env.RUNTIME_CACHE_TIMEOUT}". Using default: ${timeout}ms`
            );
          }
        }
        buildCacheInstance = new import_build_client.BuildCache({
          endpoint: RUNTIME_CACHE_ENDPOINT,
          headers: parsedHeaders,
          onError: (error) => console.error(error),
          timeout
        });
      }
      return buildCacheInstance;
    }
    var PkgCacheState = /* @__PURE__ */ ((PkgCacheState2) => {
      PkgCacheState2["Fresh"] = "fresh";
      PkgCacheState2["Stale"] = "stale";
      PkgCacheState2["Expired"] = "expired";
      PkgCacheState2["NotFound"] = "notFound";
      PkgCacheState2["Error"] = "error";
      return PkgCacheState2;
    })(PkgCacheState || {});
    var HEADERS_VERCEL_CACHE_STATE = "x-vercel-cache-state";
    var HEADERS_VERCEL_REVALIDATE = "x-vercel-revalidate";
    var HEADERS_VERCEL_CACHE_TAGS = "x-vercel-cache-tags";
    var HEADERS_VERCEL_CACHE_ITEM_NAME = "x-vercel-cache-item-name";
  }
});

// sunucu/oda.js
var { ses: ses2 } = (init_ses(), __toCommonJS(ses_exports));
var { getCache } = require_cache();
var TTL = 14 * 86400;
var c = () => getCache({ namespace: "otuken" });
var damga = (d) => d.rev + "." + d.t;
var tam = Number.isSafeInteger;
var dam = (s) => typeof s === "string" && /^\d{1,9}\.\d{1,16}$/.test(s);
var oku = async (k) => await c().get("o:" + k) || null;
async function yaz(d) {
  await c().set("o:" + d.code, d, { ttl: TTL, name: "oda" });
  await c().set("r:" + d.code, [damga(d), d.seats.G, d.seats.T], { ttl: TTL, name: "surum" });
  return d;
}
var kim = (x) => x === null || typeof x === "string" && /^[a-z0-9]{4,40}$/.test(x);
var ad = (x) => String(x || "Oyuncu").slice(0, 16);
var gecerli = (d) => d && /^[A-Z]{5}$/.test(d.code) && tam(d.rev) && d.rev > 0 && d.rev < 1e6 && tam(d.t) && d.t > 0 && d.seats && kim(d.seats.G) && kim(d.seats.T) && d.names && d.S && typeof d.S === "object";
async function is(b) {
  if (!b || typeof b !== "object" || !b.tok || !kim(b.tok)) return { hata: "istek" };
  if (b.is === "koy") {
    const d = b.d;
    if (!gecerli(d) || d.seats.G !== b.tok && d.seats.T !== b.tok) return { hata: "istek" };
    const v = await oku(d.code);
    if (v) {
      if (!["G", "T"].every((p) => v.seats[p] === null || v.seats[p] === d.seats[p])) return { dolu: 1 };
      if (damga(v) === damga(d)) return { ok: 1 };
      if (v.rev >= d.rev) return { d: v };
    }
    await yaz({ code: d.code, t: d.t, rev: d.rev, seats: { G: d.seats.G, T: d.seats.T }, names: { G: ad(d.names.G), T: ad(d.names.T) }, S: d.S });
    return { ok: 1 };
  }
  if (!/^[A-Z]{5}$/.test(b.kod)) return { hata: "istek" };
  if (b.is === "ses") return ses2(b, await c().get("r:" + b.kod), (k) => c().get(k), (k, v, ttl) => c().set(k, v, { ttl, name: "ses" }));
  if (b.is === "bak") {
    if (!dam(b.dm)) return { hata: "istek" };
    const r = await c().get("r:" + b.kod);
    if (!Array.isArray(r)) return { yok: 1 };
    if (r[1] !== b.tok && r[2] !== b.tok) return { dolu: 1 };
    if (r[0] === b.dm) return { ok: 1 };
    if (parseInt(r[0]) < parseInt(b.dm)) return { eski: 1 };
    const d = await oku(b.kod);
    return d ? { d } : { yok: 1 };
  }
  if (b.is === "gir") {
    const d = await oku(b.kod);
    if (!d) return { yok: 1 };
    if (d.seats.G === b.tok || d.seats.T === b.tok) return { d };
    const p = !d.seats.G ? "G" : !d.seats.T ? "T" : null;
    if (!p) return { dolu: 1 };
    d.seats[p] = b.tok;
    d.names[p] = ad(b.ad);
    d.rev++;
    d.t = Date.now();
    return { d: await yaz(d) };
  }
  return { hata: "istek" };
}
module.exports = async (q, s) => {
  s.setHeader("Cache-Control", "no-store");
  if (q.method !== "POST") {
    s.statusCode = 405;
    return s.end();
  }
  let r, k = 200;
  try {
    if (+q.headers["content-length"] > 2e5) r = { hata: "istek" };
    else {
      let b = q.body;
      if (typeof b === "string") b = JSON.parse(b);
      r = await is(b);
    }
    if (r.hata) k = 400;
  } catch (e) {
    console.error(e);
    r = { hata: "sunucu" };
    k = 500;
  }
  s.statusCode = k;
  s.setHeader("Content-Type", "application/json; charset=utf-8");
  s.end(JSON.stringify(r));
};
