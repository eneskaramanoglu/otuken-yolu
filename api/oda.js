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

// otuken-yolu-kaynak/sunucu/ses.js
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
  "otuken-yolu-kaynak/sunucu/ses.js"() {
    kimlik = (s) => typeof s === "string" && /^[a-f0-9]{32}$/.test(s);
  }
});

// otuken-yolu-kaynak/node_modules/@vercel/functions/get-context.js
var require_get_context = __commonJS({
  "otuken-yolu-kaynak/node_modules/@vercel/functions/get-context.js"(exports2, module2) {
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

// otuken-yolu-kaynak/node_modules/@vercel/functions/cache/in-memory-cache.js
var require_in_memory_cache = __commonJS({
  "otuken-yolu-kaynak/node_modules/@vercel/functions/cache/in-memory-cache.js"(exports2, module2) {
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

// otuken-yolu-kaynak/node_modules/@vercel/functions/cache/build-client.js
var require_build_client = __commonJS({
  "otuken-yolu-kaynak/node_modules/@vercel/functions/cache/build-client.js"(exports2, module2) {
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

// otuken-yolu-kaynak/node_modules/@vercel/functions/cache/key-hash.js
var require_key_hash = __commonJS({
  "otuken-yolu-kaynak/node_modules/@vercel/functions/cache/key-hash.js"(exports2, module2) {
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

// otuken-yolu-kaynak/node_modules/@vercel/functions/cache/index.js
var require_cache = __commonJS({
  "otuken-yolu-kaynak/node_modules/@vercel/functions/cache/index.js"(exports2, module2) {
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

// otuken-yolu-kaynak/sunucu/oda.js
var RN = { YED: "Yedisu", ALT: "Altay", KOG: "K\xF6gmen", BES: "Be\u015Fbal\u0131k", ORK: "Orkun", KAN: "Kansu", TAB: "Tabga\xE7 \u0130li" };
var ADJ = { YED: ["ALT"], ALT: ["YED", "KOG", "BES"], KOG: ["ALT", "BES", "ORK"], BES: ["ALT", "KOG", "ORK", "KAN"], ORK: ["BES", "KOG", "KAN", "TAB"], KAN: ["BES", "ORK", "TAB"], TAB: ["ORK", "KAN"] };
var REG = Object.keys(RN);
var AL = { SOG: "So\u011Fdlar", KIR: "K\u0131rg\u0131zlar", BAS: "Basm\u0131llar", OGU: "O\u011Fuzlar", KAR: "Karluklar", KAM: "Kamlar" };
var RAW = {
  1: [
    ["G\xFCre\u015F\xE7i", "g", "G"],
    ["Yay Geren", "g", "G"],
    ["Gen\xE7 Alp", "g", "C"],
    ["S\u0131n\u0131r Eri", "g", "C"],
    ["Gece G\xF6zc\xFCs\xFC", "g", "H"],
    ["\u0130z Silen", "g", "H"],
    ["Boy Beyi", "g", "O"],
    ["Tamgac\u0131", "g", "B"],
    ["K\xFCrk T\xFCccar\u0131", "s", 2],
    ["Tuz Kervan\u0131", "s", 2],
    ["At Pazar\u0131", "s", 2],
    ["Koyun S\xFCr\xFCs\xFC", "s", 2],
    ["Ka\xE7\u0131\u015F Gecesi", "m", 1],
    ["Boz Ayg\u0131r", "m", 1, "G", 0, 0, "at"],
    ["K\u0131m\u0131z Molas\u0131", "m", 1, "C", 0, 0, "kimiz"],
    ["Kurt \u0130zi", "m", 1, "", 1, 0, "iz"],
    ["So\u011Fd Kervanba\u015F\u0131", "y", "SOG", "B", 0, 0, "kopuz"],
    ["K\u0131rg\u0131z Demircisi", "y", "KIR", "O", 0, 0, "ors"],
    ["O\u011Fuz Atl\u0131s\u0131", "y", "OGU", "B", 0, 0, "uzengi"],
    ["Basm\u0131l El\xE7isi", "y", "BAS", "O", 0, 0, "tuy"],
    ["Altay \xD6nc\xFCleri", "k", [1, "YED", "ALT"], "", 0, 0, "kilic"],
    ["K\xF6gmen Ak\u0131n\u0131", "k", [1, "BES", "KOG"], "", 0, 0, "tulga"],
    ["Gobi Ok\xE7ular\u0131", "k", [1, "KAN", "ORK"], "H", 0, 0, "yay"]
  ],
  2: [
    ["Pehlivanlar", "g", "GG", "", 1],
    ["K\u0131rk Alp", "g", "CC", "", 1],
    ["\xC7a\u015F\u0131t A\u011F\u0131", "g", "HH", "", 1],
    ["\xC7ok H\xFCnerli Er", "g", "H/G/C", "OB", 1],
    ["Apa Tarkan", "g", "O"],
    ["Bitig\xE7i", "g", "B"],
    ["Aygu\xE7\u0131", "g", "O/B", "H", 1],
    ["Ganimet Pay\u0131", "s", 4],
    ["\u0130pek Toplar\u0131", "s", 3, "", 0, 0, "ipek"],
    ["Gobi Ge\xE7idi", "m", 1, "HG"],
    ["Uzun D\xF6rtnal", "m", 1, "CG", 0, "at"],
    ["K\u0131m\u0131z \u015E\xF6leni", "m", 1, "", 1, "kimiz"],
    ["Ocak Ba\u015F\u0131", "m", 2, "GCC", 0, 0, "ocak"],
    ["Balbal Yolu", "m", 2, "GGB", 0, 0, "balbal"],
    ["Semerkant Ozan\u0131", "y", "SOG", "COB", 0, "kopuz"],
    ["K\u0131l\u0131\xE7 Ustas\u0131", "y", "KIR", "GGO", 0, "ors"],
    ["Dokuz O\u011Fuz Beyleri", "y", "OGU", "CCB", 0, "uzengi", "davul"],
    ["Iduk Kut", "y", "BAS", "HHO", 0, "tuy", "ok"],
    ["Yedisu S\xFCvarileri", "k", [2, "YED", "ORK"], "HGC"],
    ["K\u0131\u015F Seferi", "k", [2, "ALT", "KOG"], "CCO"],
    ["Duvar A\u015Fanlar", "k", [2, "TAB", "ORK"], "HHB", 0, "kilic", "balta"],
    ["Demir Kap\u0131 Seferi", "k", [2, "YED", "BES"], "GGC", 0, "tulga", "zirh"],
    ["Ordos Bask\u0131n\u0131", "k", [2, "KAN", "TAB"], "HHH", 0, "yay"]
  ],
  3: [
    ["B\xFCy\xFCk Hara\xE7", "s", 5, "HOB"],
    ["\u0130pek Yolu Vergisi", "s", 5, "HHC", 0, "ipek"],
    ["Tonyukuk\u2019un \xD6\u011F\xFCd\xFC", "m", 2, "GGO"],
    ["G\xF6k Kurt", "m", 3, "", 3],
    ["Kurdun Ard\u0131nda", "m", 2, "HHCC", 0, "iz"],
    ["Kutlu Ate\u015F", "m", 2, "HGGG", 0, "ocak"],
    ["Ata Ta\u015Flar\u0131", "m", 2, "HHHC", 0, "balbal"],
    ["Karluk Yabgusu", "y", "KAR", "CCOB"],
    ["Ulu Kam", "y", "KAM", "GGOB"],
    ["Davulun Sesi", "y", "KAM", "HHOO", 0, "davul"],
    ["Karluk Ok\xE7ular\u0131", "y", "KAR", "GGBB", 0, "ok"],
    ["Son Ku\u015Fatma", "k", [3, "YED", "TAB"], "HHCBB"],
    ["Kuzey Ordusu", "k", [3, "KOG", "TAB"], "HGGCC"],
    ["Buz Irma\u011F\u0131 Ge\xE7idi", "k", [3, "KOG", "KAN"], "HHHOO"],
    ["Altay T\xFCmeni", "k", [3, "BES", "ALT"], "HHCC"],
    ["Kapgan\u2019\u0131n Ak\u0131n\u0131", "k", [3, "KAN", "ALT"], "HGOOB", 0, "balta"],
    ["Z\u0131rhl\u0131 T\xFCmen", "k", [3, "BES", "ORK"], "GGCC", 0, "zirh"],
    ["Y\u0131ld\u0131r\u0131m Seferi", "p", "hhh", "CCOB"],
    ["Yandan \xC7evirme", "p", "bhh", "GGGB"],
    ["Erzak Ya\u011Fmas\u0131", "p", "phh", "HGCB"],
    ["Gece Bask\u0131n\u0131", "p", "bph", "GGO"],
    ["Hara\xE7 Kesme", "p", "bpp", "CCCO"],
    ["Kurt Kapan\u0131", "p", "bbp", "GCBB"]
  ]
};
var CARDS = {};
for (const ch in RAW) RAW[ch].forEach((c2, i) => {
  const id = ch + "-" + String(i + 1).padStart(2, "0");
  CARDS[id] = { id, ch: +ch, name: c2[0], col: c2[1], eff: c2[2], sk: c2[3] || "", coin: c2[4] || 0, need: c2[5] || null, give: c2[6] || null };
});
var LM = {
  SUY: { name: "Suyab", reg: "YED", sk: "GGGOOB", u: 0, eff: ["race"] },
  ERG: { name: "Ergenekon Ge\xE7idi", reg: "ALT", sk: "GGGCCO", u: 2, eff: ["move", "move"] },
  DEM: { name: "Demir Ocaklar\u0131", reg: "KOG", sk: "HGGCOB", u: 0, eff: ["coin5", "move"] },
  OTA: { name: "Ka\u011Fan Ota\u011F\u0131", reg: "ORK", sk: "HHHOOB", u: 3, eff: [] },
  BBK: { name: "Be\u015Fbal\u0131k Kalesi", reg: "BES", sk: "HHCCCB", u: 0, eff: ["grey", "track1"] },
  BIN: { name: "Bin Buda Ma\u011Faralar\u0131", reg: "KAN", sk: "HHHGBB", u: 1, eff: ["track2"] },
  CAN: { name: "\xC7ang\u2019an Saray\u0131", reg: "TAB", sk: "CCCOOB", u: 0, eff: ["revive"] }
};
var TOK = {
  SOG1: ["SOG", "Sar\u0131 kart oynay\u0131nca bir tur daha oyna."],
  SOG2: ["SOG", "K\u0131rm\u0131z\u0131 kart\u0131n birliklerini istedi\u011Fin b\xF6lgeye koy."],
  SOG3: ["SOG", "Her tur istedi\u011Fin 1 yetene\u011Fi kullan."],
  KIR1: ["KIR", "Yap\u0131 kurarken ek para \xF6deme."],
  KIR2: ["KIR", "Yap\u0131 kurunca bir tur daha oyna."],
  KIR3: ["KIR", "Ye\u015Fil kart oynay\u0131nca 2 hareket yap."],
  BAS1: ["BAS", "Kartal tamgas\u0131: 6 boy zaferi i\xE7in 1 boy say\u0131l\u0131r."],
  BAS2: ["BAS", "Mavi kart oynay\u0131nca istedi\u011Fin b\xF6lgeye 1 birlik koy."],
  BAS3: ["BAS", "Zincirle bedava kart oynay\u0131nca 3 yarmak al."],
  OGU1: ["OGU", "Sar\u0131 kart oynay\u0131nca yolda 1 ad\u0131m ilerle."],
  OGU2: ["OGU", "K\u0131rm\u0131z\u0131 kart oynay\u0131nca 1 birlik fazla koy."],
  OGU3: ["OGU", "Kart sat\u0131nca iki kat yarmak al."],
  KAR1: ["KAR", "Hemen: bu turdan sonra bir tur daha oyna."],
  KAR2: ["KAR", "Hemen: 1 d\xFC\u015Fman kalesini y\u0131k."],
  KAR3: ["KAR", "Hemen: 3 kez se\xE7: birlik kald\u0131r, rakipten 1 yarmak eksilt ya da 1 hareket."],
  KAM1: ["KAM", "Hemen: yolda 2 ad\u0131m ilerle."],
  KAM2: ["KAM", "Hemen: istedi\u011Fin yere toplam 2 birlik koy."],
  KAM3: ["KAM", "Hemen: \u0131skartadan 1 kart\u0131 bedava oyna."]
};
var ROWS = { 1: [[2, 1], [3, 0], [4, 1], [5, 0], [6, 1]], 2: [[6, 1], [5, 0], [4, 1], [3, 0], [2, 1]], 3: [[2, 1], [3, 0], [4, 1], [2, 0], [4, 1], [3, 0], [2, 1]] };
var GOAL = 14;
var BONUS = { 3: "coin", 6: "unit", 9: "again", 12: "fort" };
var opp = (p) => p === "G" ? "T" : "G";
var shuf = (a, r) => {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
function newGame(r = Math.random) {
  const pl = (c2) => ({ coins: c2, cards: [], lms: [], toks: [], units: 13, forts: 7, track: 0, tri: false });
  const s = { v: 1, ch: 0, turn: "T", again: false, win: null, log: [], q: [], decks: {}, lay: [], disc: [], lmFace: [], lmDeck: shuf(Object.keys(LM), r), stacks: {}, p: { G: pl(3), T: pl(2) }, reg: {} };
  for (const k of REG) s.reg[k] = { G: 0, T: 0, fG: 0, fT: 0 };
  s.reg.ALT.G = 2;
  s.reg.TAB.T = 2;
  for (const a in AL) s.stacks[a] = shuf([a + 1, a + 2, a + 3], r);
  for (const c2 of [1, 2, 3]) s.decks[c2] = shuf(Object.keys(CARDS).filter((i) => CARDS[i].ch === c2), r);
  startChapter(s);
  return s;
}
function startChapter(s) {
  s.ch++;
  const d = s.decks[s.ch];
  s.lay = [];
  let n = 0;
  const rows = ROWS[s.ch];
  rows.forEach(([k, up], r) => {
    for (let i = 0; i < k; i++) {
      let x = i - (k - 1) / 2;
      if (s.ch === 3 && k === 2 && r === 3) x = i * 2 - 1;
      s.lay.push({ id: d[n++], r, x, up: !!up, gone: false });
    }
  });
  s.disc.push(...d.slice(n));
  s.decks[s.ch] = [];
  while (s.lmFace.length < 3 && s.lmDeck.length) s.lmFace.push(s.lmDeck.shift());
  log(s, null, `${s.ch}. b\xF6l\xFCm ba\u015Flad\u0131.`);
}
function log(s, p, t) {
  s.log.push([p, t]);
  if (s.log.length > 60) s.log.shift();
}
var isFree = (s, i) => {
  const c2 = s.lay[i];
  return !c2.gone && !s.lay.some((d) => !d.gone && d.r === c2.r + 1 && Math.abs(d.x - c2.x) < 0.75);
};
var has = (s, p, t) => s.p[p].toks.includes(t);
function skills(s, p) {
  const f = [], x = [];
  for (const i of s.p[p].cards) {
    const c2 = CARDS[i];
    if (c2.col !== "g") continue;
    if (c2.eff.includes("/")) x.push(c2.eff.split("/"));
    else f.push(...c2.eff);
  }
  if (has(s, p, "SOG3")) x.push(["H", "G", "C", "B", "O"]);
  return { f, x };
}
function missing(s, p, need) {
  const { f, x } = skills(s, p), pool = f.slice(), m = [];
  for (const n of need) {
    const i = pool.indexOf(n);
    i < 0 ? m.push(n) : pool.splice(i, 1);
  }
  let best = 0;
  const go = (k, left, g) => {
    if (g > best) best = g;
    if (k === x.length) return;
    go(k + 1, left, g);
    const tried = /* @__PURE__ */ new Set();
    left.forEach((n, i) => {
      if (x[k].includes(n) && !tried.has(n)) {
        tried.add(n);
        go(k + 1, left.filter((_, j) => j !== i), g + 1);
      }
    });
  };
  go(0, m, 0);
  return m.length - best;
}
function cardCost(s, p, id) {
  const c2 = CARDS[id];
  if (c2.need && s.p[p].cards.some((i) => CARDS[i].give === c2.need)) return { total: 0, chain: true, miss: 0, coin: 0 };
  const miss = missing(s, p, c2.sk);
  return { total: miss + c2.coin, miss, coin: c2.coin, chain: false };
}
var fortsOn = (s, p) => REG.filter((r) => s.reg[r]["f" + p]).length;
function lmCost(s, p, k) {
  const miss = missing(s, p, LM[k].sk), extra = has(s, p, "KIR1") ? 0 : fortsOn(s, p);
  return { total: miss + extra, miss, coin: extra };
}
var sellValue = (s, p) => s.ch * (has(s, p, "OGU3") ? 2 : 1);
var races = (s, p) => {
  const o = {};
  for (const i of s.p[p].cards) if (CARDS[i].col === "y") o[CARDS[i].eff] = (o[CARDS[i].eff] || 0) + 1;
  return o;
};
var raceCount = (s, p) => Object.keys(races(s, p)).length + (has(s, p, "BAS1") ? 1 : 0);
var present = (s, p) => REG.filter((r) => s.reg[r][p] || s.reg[r]["f" + p]).length;
function act(s, a) {
  if (s.win || s.q.length) throw Error("\u015Eu an hamle yap\u0131lamaz");
  const p = s.turn, P = s.p[p];
  if (a.t === "lm") {
    if (!s.lmFace.includes(a.k)) throw Error("Yap\u0131 yok");
    const c2 = lmCost(s, p, a.k);
    if (c2.total > P.coins) throw Error("Yarmak yetmiyor");
    P.coins -= c2.total;
    s.lmFace = s.lmFace.filter((k) => k !== a.k);
    P.lms.push(a.k);
    const L = LM[a.k];
    log(s, p, `${L.name} yap\u0131s\u0131n\u0131 kurdu (${c2.total ? c2.total + " yarmak" : "bedava"}).`);
    s.q = [{ k: "fort", r: L.reg }];
    if (L.u) s.q.push({ k: "put", n: L.u, o: [L.reg], fix: 1 });
    for (const e of L.eff) s.q.push(e === "coin5" ? { k: "coin", n: 5 } : e === "track1" ? { k: "track", n: 1 } : e === "track2" ? { k: "track", n: 2 } : { k: e });
    if (has(s, p, "KIR2")) s.q.push({ k: "again" });
  } else {
    const L = s.lay[a.i];
    if (!L || !isFree(s, a.i)) throw Error("Kart a\xE7\u0131k de\u011Fil");
    if (a.t === "sell") {
      const v = sellValue(s, p);
      L.gone = true;
      P.coins += v;
      s.disc.push(L.id);
      log(s, p, `Bir kart satt\u0131 (+${v} yarmak).`);
    } else {
      const c2 = cardCost(s, p, L.id);
      if (c2.total > P.coins) throw Error("Yarmak yetmiyor");
      P.coins -= c2.total;
      L.gone = true;
      log(s, p, `${CARDS[L.id].name} oynad\u0131 (${c2.chain ? "zincirle bedava" : c2.total ? c2.total + " yarmak" : "bedava"}).`);
      const tr = c2.chain && has(s, p, "BAS3");
      playCard(s, p, L.id);
      if (tr) s.q.push({ k: "coin", n: 3 });
    }
  }
  run(s);
  return s;
}
function playCard(s, p, id) {
  const c2 = CARDS[id], P = s.p[p], T = (t) => has(s, p, t), q = [];
  P.cards.push(id);
  if (c2.col === "s") {
    q.push({ k: "coin", n: c2.eff });
    if (T("OGU1")) q.push({ k: "track", n: 1 });
    if (T("SOG1")) q.push({ k: "again" });
  }
  if (c2.col === "m") {
    q.push({ k: "track", n: c2.eff });
    if (T("BAS2")) q.push({ k: "put", n: 1, o: REG });
  }
  if (c2.col === "y") {
    q.push({ k: "ally", a: c2.eff });
    if (T("KIR3")) q.push({ k: "move" }, { k: "move" });
  }
  if (c2.col === "k") q.push({ k: "put", n: c2.eff[0] + (T("OGU2") ? 1 : 0), o: T("SOG2") ? REG : c2.eff.slice(1) });
  if (c2.col === "p") for (const e of c2.eff) q.push({ k: { h: "move", b: "kill", p: "rob" }[e] });
  s.q.unshift(...q);
}
function battle(s, r) {
  const R = s.reg[r], n = Math.min(R.G, R.T);
  if (n) {
    R.G -= n;
    R.T -= n;
    s.p.G.units += n;
    s.p.T.units += n;
    log(s, null, `${RN[r]}: \xE7arp\u0131\u015Fma, iki taraf da ${n} birlik yitirdi.`);
  }
}
function put(s, p, r, n) {
  const k = Math.min(n, s.p[p].units);
  s.p[p].units -= k;
  s.reg[r][p] += k;
  if (k) log(s, p, `${RN[r]} b\xF6lgesine ${k} birlik koydu.`);
  battle(s, r);
}
function checkWin(s) {
  const a = s.turn;
  for (const p of [a, opp(a)]) {
    if (s.win) return true;
    if (s.p[p].track >= GOAL) s.win = { p, by: "yol" };
    else if (raceCount(s, p) >= 6) s.win = { p, by: "boy" };
    else if (present(s, p) === 7) s.win = { p, by: "fetih" };
  }
  if (s.win) {
    s.q = [];
    log(s, s.win.p, "oyunu kazand\u0131.");
  }
  return !!s.win;
}
function run(s) {
  const p = s.turn, P = s.p[p], o = opp(p);
  for (; ; ) {
    if (checkWin(s)) return;
    const t = s.q[0];
    if (!t) break;
    const done = () => s.q.shift();
    if (t.k === "coin") {
      P.coins += t.n;
      log(s, p, `${t.n} yarmak ald\u0131.`);
      done();
    } else if (t.k === "again") {
      s.again = true;
      log(s, p, "bir tur daha oynayacak.");
      done();
    } else if (t.k === "rob") {
      if (s.p[o].coins) {
        s.p[o].coins--;
        log(s, o, "1 yarmak yitirdi.");
      }
      done();
    } else if (t.k === "fort") {
      s.reg[t.r]["f" + p] = 1;
      P.forts--;
      log(s, p, `${RN[t.r]} b\xF6lgesine kale dikti.`);
      done();
    } else if (t.k === "track") {
      done();
      P.track++;
      if (t.n > 1) s.q.unshift({ k: "track", n: t.n - 1 });
      const b = BONUS[P.track];
      if (b === "coin") s.q.unshift({ k: "coin", n: 1 });
      if (b === "unit") s.q.unshift({ k: "put", n: 1, o: REG });
      if (b === "again") s.q.unshift({ k: "again" });
      if (b === "fort") s.q.unshift({ k: "raze" });
      if (t.n === 1 || P.track >= GOAL) log(s, p, `yolda ${P.track}. ad\u0131ma geldi.`);
    } else if (t.k === "ally") {
      done();
      const R = races(s, p), d = Object.keys(R);
      if (R[t.a] === 2) {
        const c2 = s.stacks[t.a].slice(0, 2);
        if (c2.length) s.q.unshift({ k: "tok", c: c2 });
      } else if (d.length === 3 && !P.tri) {
        P.tri = true;
        const c2 = d.map((a) => s.stacks[a][0]).filter(Boolean);
        if (c2.length) s.q.unshift({ k: "tok", c: c2 });
      }
    } else if (t.k === "put" && (t.fix || !P.units)) {
      if (t.fix) put(s, p, t.o[0], t.n);
      else log(s, p, "birli\u011Fi kalmad\u0131\u011F\u0131 i\xE7in yerle\u015Ftiremedi.");
      done();
    } else if (t.k === "kill" && !REG.some((r) => s.reg[r][o])) done();
    else if (t.k === "raze" && !fortsOn(s, o)) done();
    else if (t.k === "move" && !REG.some((r) => s.reg[r][p])) done();
    else if (t.k === "grey" && !s.p[o].cards.some((i) => CARDS[i].col === "g")) done();
    else if (t.k === "revive" && !s.disc.length) done();
    else if (t.k === "race" && !Object.values(s.stacks).some((x) => x.length)) done();
    else return;
  }
  endTurn(s);
}
function endTurn(s) {
  s.lay.forEach((c2, i) => {
    if (!c2.gone && !c2.up && isFree(s, i)) c2.up = true;
  });
  const left = s.lay.some((c2) => !c2.gone);
  if (!left && s.ch === 3) {
    const g = present(s, "G"), t = present(s, "T");
    s.win = { p: g === t ? null : g > t ? "G" : "T", by: "bolge", g, t };
    log(s, s.win.p, s.win.p ? `${Math.max(g, t)} b\xF6lgeyle kazand\u0131.` : "Berabere bitti.");
    return;
  }
  if (s.again) s.again = false;
  else s.turn = opp(s.turn);
  if (!left) startChapter(s);
}
var OPT = { put: 1, move: 1, kill: 1, raze: 1, grey: 1, revive: 1 };
function choices(s) {
  const t = s.q[0];
  if (!t) return [];
  const p = s.turn, o = opp(p);
  if (t.k === "put") return t.o.slice();
  if (t.k === "kill") return REG.filter((r) => s.reg[r][o]);
  if (t.k === "raze") return REG.filter((r) => s.reg[r]["f" + o]);
  if (t.k === "move") {
    const m = [];
    for (const r of REG) if (s.reg[r][p]) for (const d of ADJ[r]) m.push(r + ">" + d);
    return m;
  }
  if (t.k === "tok") return t.c.slice();
  if (t.k === "race") return Object.keys(AL).filter((a) => s.stacks[a].length);
  if (t.k === "grey") return s.p[o].cards.filter((i) => CARDS[i].col === "g");
  if (t.k === "revive") return s.disc.slice();
  if (t.k === "pick") return ["kill", "rob", "move"].filter((x) => x === "rob" ? s.p[o].coins : x === "kill" ? REG.some((r) => s.reg[r][o]) : REG.some((r) => s.reg[r][p]));
  return [];
}
var canSkip = (s) => !!(s.q[0] && (OPT[s.q[0].k] || s.q[0].k === "pick"));
function decide(s, c2) {
  const t = s.q[0];
  if (s.win || !t) throw Error("Bekleyen karar yok");
  const p = s.turn, o = opp(p);
  if (c2 === "skip") {
    if (!canSkip(s)) throw Error("Ge\xE7ilemez");
    s.q.shift();
    log(s, p, "bir etkiyi kullanmad\u0131.");
    run(s);
    return s;
  }
  if (!choices(s).includes(c2)) throw Error("Ge\xE7ersiz se\xE7im");
  s.q.shift();
  if (t.k === "put") put(s, p, c2, t.n);
  if (t.k === "kill") {
    s.reg[c2][o]--;
    s.p[o].units++;
    log(s, p, `${RN[c2]} b\xF6lgesinden 1 d\xFC\u015Fman birli\u011Fi kald\u0131rd\u0131.`);
  }
  if (t.k === "raze") {
    s.reg[c2]["f" + o] = 0;
    s.p[o].forts++;
    log(s, p, `${RN[c2]} b\xF6lgesindeki d\xFC\u015Fman kalesini y\u0131kt\u0131.`);
  }
  if (t.k === "move") {
    const [a, b] = c2.split(">");
    s.reg[a][p]--;
    s.reg[b][p]++;
    log(s, p, `${RN[a]} \u2192 ${RN[b]} y\xFCr\xFCd\xFC.`);
    battle(s, b);
  }
  if (t.k === "grey") {
    s.p[o].cards = s.p[o].cards.filter((i) => i !== c2);
    s.disc.push(c2);
    log(s, p, `rakibin ${CARDS[c2].name} kart\u0131n\u0131 att\u0131rd\u0131.`);
  }
  if (t.k === "revive") {
    s.disc = s.disc.filter((i) => i !== c2);
    log(s, p, `\u0131skartadan ${CARDS[c2].name} oynad\u0131 (bedava).`);
    playCard(s, p, c2);
  }
  if (t.k === "race") s.q.unshift({ k: "tok", c: s.stacks[c2].slice(0, 2) });
  if (t.k === "pick") s.q.unshift({ k: c2 });
  if (t.k === "tok") {
    const a = TOK[c2][0];
    s.stacks[a] = s.stacks[a].filter((x) => x !== c2);
    s.p[p].toks.push(c2);
    log(s, p, `${AL[a]} ittifak\u0131n\u0131 ald\u0131: ${TOK[c2][1]}`);
    const q = { KAR1: [{ k: "again" }], KAR2: [{ k: "raze" }], KAR3: [{ k: "pick" }, { k: "pick" }, { k: "pick" }], KAM1: [{ k: "track", n: 2 }], KAM2: [{ k: "put", n: 1, o: REG }, { k: "put", n: 1, o: REG }], KAM3: [{ k: "revive" }] }[c2];
    if (q) s.q.unshift(...q);
  }
  run(s);
  return s;
}
function yasalHamleler(s) {
  if (s.win) return [];
  if (s.q.length) {
    const c2 = choices(s);
    return (canSkip(s) ? [...c2, "skip"] : c2).map((k) => ({ t: "sec", k }));
  }
  const h = [], p = s.turn;
  s.lay.forEach((c2, i) => {
    if (!c2.gone && c2.up && c2.id && isFree(s, i)) {
      if (cardCost(s, p, c2.id).total <= s.p[p].coins) h.push({ t: "play", i });
      h.push({ t: "sell", i });
    }
  });
  for (const k of s.lmFace) if (k && lmCost(s, p, k).total <= s.p[p].coins) h.push({ t: "lm", k });
  return h;
}
function hamleUygula(s, a) {
  return a.t === "sec" ? decide(s, a.k) : act(s, a);
}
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
var siralar = /* @__PURE__ */ new Map();
async function sira(k, fn) {
  const eski = siralar.get(k) || Promise.resolve(), yeni = eski.catch(() => {
  }).then(fn);
  siralar.set(k, yeni);
  try {
    return await yeni;
  } finally {
    if (siralar.get(k) === yeni) siralar.delete(k);
  }
}
var koltuk = (d, t) => d.seats.G === t ? "G" : d.seats.T === t ? "T" : null;
function gor(d, t) {
  const p = koltuk(d, t), o = opp(p), S = structuredClone(d.S);
  for (const l of S.lay) if (!l.up) l.id = S.ch + "-01";
  for (const i of [1, 2, 3]) S.decks[i].fill(i + "-01");
  S.lmDeck = [];
  for (const a in S.stacks) S.stacks[a].fill(a + "1");
  const { kayit, ...gorunum } = d;
  if (S.win && kayit) gorunum.kayit = kayit;
  return { ...gorunum, S, seats: { [p]: t, [o]: d.seats[o] ? "rakip" : null } };
}
async function masa(b, d) {
  const simdi = Date.now(), t = b.tok;
  if (b.is === "kur") {
    if (d) return { dolu: 1 };
    if (!["G", "T"].includes(b.p)) return { hata: "istek" };
    d = { v3: true, code: b.kod, t: simdi, rev: 1, seats: { G: null, T: null }, names: { G: "G\xF6kt\xFCrk", T: "Tabga\xE7" }, S: newGame(), kuran: b.p, bas: 0, mac: 1 };
    d.seats[b.p] = t;
    d.names[b.p] = ad(b.ad);
    await yaz(d);
    return { d: gor(d, t), simdi };
  }
  if (!d || !d.v3) return { yok: 1 };
  if (b.is === "masa" && b.rev > d.rev) return { eski: 1 };
  let p = koltuk(d, t);
  if (b.is === "gir" && !p) {
    p = opp(d.kuran);
    if (d.seats[p]) return { dolu: 1 };
    d.seats[p] = t;
    d.names[p] = ad(b.ad);
    d.t = simdi;
    d.rev++;
    await yaz(d);
  }
  if (!p) return { dolu: 1 };
  if (b.is === "gir") return { d: gor(d, t), simdi };
  const o = opp(p), anahtar = (x) => "durum:" + d.code + ":" + d.mac + ":" + x + ":" + d.seats[x];
  const [kendi, r] = await Promise.all([c().get(anahtar(p)), d.seats[o] ? c().get(anahtar(o)) : null]);
  const ben = { ...kendi, t: simdi, ara: !!b.ara };
  if (!d.bas && b.mac === d.mac && typeof b.hazir === "boolean") ben.hazir = b.hazir;
  if (b.soz && typeof b.soz === "string" && /^(selam|iyi|bekle|tebrik|YED|ALT|KOG|BES|ORK|KAN|TAB|kart-(?:[0-9]|1[0-9]))$/.test(b.soz)) {
    ben.soz = b.soz;
    ben.z = simdi;
  }
  if (!kendi || simdi - kendi.t > 3800 || ben.hazir !== kendi.hazir || ben.ara !== kendi.ara || b.soz)
    await c().set(anahtar(p), ben, { ttl: 90, name: "durum" });
  const cevap = { simdi, r: r || null, ben: !!ben.hazir };
  if (b.rev === d.rev) {
    let yazilacak = false;
    if (!d.bas && p === d.kuran && ben.hazir && r?.hazir && !ben.ara && !r.ara && simdi - r.t < 15e3) {
      d.bas = simdi + 3200;
      yazilacak = true;
    } else if (b.komut === "hamle") {
      const a = b.a;
      if (!d.bas || simdi < d.bas || d.S.turn !== p || !a) return { ...cevap, red: 1 };
      const h = yasalHamleler(d.S).find((h2) => h2.t === a.t && h2.i === a.i && h2.k === a.k);
      if (!h) return { ...cevap, red: 1 };
      if (d.kayit) {
        d.kayit.adim.push(h);
        d.kayit.son = simdi;
      }
      hamleUygula(d.S, h);
      yazilacak = true;
    } else if (d.S.win && b.komut === "teklif" && !d.teklif) {
      d.teklif = { p, degis: !!b.degis };
      yazilacak = true;
    } else if (d.S.win && d.teklif && b.komut === "vaz") {
      d.teklif = null;
      yazilacak = true;
    } else if (d.S.win && d.teklif?.p === o && b.komut === "kabul") {
      if (d.teklif.degis) {
        for (const x of [d.names, d.seats]) [x.G, x.T] = [x.T, x.G];
        d.kuran = opp(d.kuran);
      }
      d.mac++;
      d.teklif = null;
      d.bas = simdi + 3200;
      d.kayit = null;
      d.S = newGame();
      yazilacak = true;
    }
    if (yazilacak && d.bas > simdi && !d.S.win) {
      d.kayit = { id: d.code + "-" + d.bas + "-" + d.mac, bas: d.bas, ilk: structuredClone(d.S), adim: [] };
    }
    if (yazilacak) {
      d.rev++;
      d.t = simdi;
      await yaz(d);
    }
  }
  if (b.rev !== d.rev) cevap.d = gor(d, t);
  return cevap;
}
async function is(b) {
  if (!b || typeof b !== "object" || !b.tok || !kim(b.tok)) return { hata: "istek" };
  if (["kur", "masa", "gir"].includes(b.is) && typeof b.kod === "string" && /^[A-Z]{5}$/.test(b.kod)) {
    return sira(b.kod, async () => {
      const d = await oku(b.kod);
      if (b.is === "gir" && d && !d.v3) return eskiGir(b, d);
      return masa(b, d);
    });
  }
  if (b.is === "koy") {
    const d = b.d;
    if (!gecerli(d) || d.seats.G !== b.tok && d.seats.T !== b.tok) return { hata: "istek" };
    const v = await oku(d.code);
    if (v) {
      if (v.v3) return { dolu: 1 };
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
    return d?.v3 ? { d: gor(d, b.tok) } : d ? { d } : { yok: 1 };
  }
  return { hata: "istek" };
}
async function eskiGir(b, d) {
  if (d.seats.G === b.tok || d.seats.T === b.tok) return { d };
  const p = !d.seats.G ? "G" : !d.seats.T ? "T" : null;
  if (!p) return { dolu: 1 };
  d.seats[p] = b.tok;
  d.names[p] = ad(b.ad);
  d.rev++;
  d.t = Date.now();
  return { d: await yaz(d) };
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
