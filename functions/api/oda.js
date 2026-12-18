// Cloudflare Pages işlevi: iki cihazlı oyunda odayı tutar.
// Vercel'deki api/oda.js ile aynı kuralları kullanır; veriyi ODA adlı KV alanında saklar.
import { ses } from '../../otuken-yolu-kaynak/sunucu/ses.js';
const TTL = 14 * 86400;
const damga = (d) => d.rev + "." + d.t;
const tam = Number.isSafeInteger;
const dam = (s) => typeof s === "string" && /^\d{1,9}\.\d{1,16}$/.test(s);
const kim = (x) => x === null || (typeof x === "string" && /^[a-z0-9]{4,40}$/.test(x));
const ad = (x) => String(x || "Oyuncu").slice(0, 16);
const gecerli = (d) =>
  d && /^[A-Z]{5}$/.test(d.code) && tam(d.rev) && d.rev > 0 && d.rev < 1e6 &&
  tam(d.t) && d.t > 0 && d.seats && kim(d.seats.G) && kim(d.seats.T) &&
  d.names && d.S && typeof d.S === "object";

function depo(kv) {
  const oku = async (k) => (await kv.get("o:" + k, "json")) || null;
  const surum = async (k) => await kv.get("r:" + k, "json");
  async function yaz(d) {
    await kv.put("o:" + d.code, JSON.stringify(d), { expirationTtl: TTL });
    await kv.put("r:" + d.code, JSON.stringify([damga(d), d.seats.G, d.seats.T]), { expirationTtl: TTL });
    return d;
  }
  const baglanti = async b => ses(b, await surum(b.kod), k=>kv.get(k,'json'),
    (k,v,ttl)=>kv.put(k,JSON.stringify(v),{expirationTtl:ttl}));
  return { oku, surum, yaz, baglanti };
}

async function is(b, { oku, surum, yaz, baglanti }) {
  if (!b || typeof b !== "object" || !b.tok || !kim(b.tok)) return { hata: "istek" };
  // Bu KV sürümü, eski çevrimiçi kayıt biçimiyle çalışmaya devam eder.
  if (b.is === "kur") return { eskiSurum: 1 };
  if (b.is === "koy") {
    const d = b.d;
    if (!gecerli(d) || (d.seats.G !== b.tok && d.seats.T !== b.tok)) return { hata: "istek" };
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
  if (b.is === "ses") return baglanti(b);
  if (b.is === "bak") {
    if (!dam(b.dm)) return { hata: "istek" };
    const r = await surum(b.kod);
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

const yanit = (govde, durum) =>
  new Response(govde === null ? null : JSON.stringify(govde), {
    status: durum,
    headers: {
      "Cache-Control": "no-store",
      ...(govde === null ? {} : { "Content-Type": "application/json; charset=utf-8" }),
    },
  });

export async function onRequest({ request, env }) {
  if (request.method !== "POST") return yanit(null, 405);
  try {
    if (+request.headers.get("content-length") > 2e5) return yanit({ hata: "istek" }, 400);
    const metin = await request.text();
    if (metin.length > 2e5) return yanit({ hata: "istek" }, 400);
    const r = await is(JSON.parse(metin), depo(env.ODA));
    return yanit(r, r.hata ? 400 : 200);
  } catch (e) {
    console.error(e);
    return yanit({ hata: "sunucu" }, 500);
  }
}
