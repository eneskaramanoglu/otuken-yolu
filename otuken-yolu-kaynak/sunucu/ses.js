// Sadece WebRTC bağlantı bilgisi. Oyun kaydını ve sürümünü değiştirmez.
const kimlik = s => typeof s === 'string' && /^[a-f0-9]{32}$/.test(s);
export async function ses(b, surum, oku, yaz) {
  if (!Array.isArray(surum) || !surum[1] || !surum[2]) return { yok: 1 };
  const [, g, t] = surum;
  if (b.tok !== g && b.tok !== t) return { dolu: 1 };
  const taraf = b.tok === g ? 'G' : 'T';
  const hata = { hata: 'istek' };
  if (b.taraf !== taraf || g === t || typeof b.kod !== 'string') return hata;
  // Oda kodu yeniden kullanılırsa eski bağlantı bilgileri görünmesin.
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode([b.kod,g,t].join(':')));
  const anahtar = 'ses:' + Array.from(new Uint8Array(hash), x=>x.toString(16).padStart(2,'0')).join('') + ':';
  if (b.paket !== undefined) {
    const {id, hedef, sdp} = b.paket || {};
    if (!kimlik(id) || typeof sdp !== 'string' || sdp.length > 24000 ||
        (sdp === '' ? hedef !== '' : !kimlik(hedef) || !sdp.startsWith('v=0') ||
         !/^m=audio /m.test(sdp) || /^m=(?!audio |application )/m.test(sdp))) return hata;
    await yaz(anahtar + taraf, {id, hedef, sdp}, 90);
  }
  return { karsi: await oku(anahtar + (taraf === 'G' ? 'T' : 'G')) || null };
}
