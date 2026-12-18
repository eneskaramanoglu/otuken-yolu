// Bağımsız alıştırmalarda oyuncu Tabgaç. Her hedef gerçek bir act/decide işlemidir.
const dersler=[
 ['İlk yetenek','Güreşçi kartını seçip oyna. Gri kartlar her tur kullanabileceğin yetenekler verir.','1-01','Güreşçi artık sende. Yetenek harcanmaz, sonraki turlarda da kullanılabilir.'],
 ['Daha az öde','Boz Aygır normalde bir güç ister. Güreşçi sende olduğu için yeşil tikle ücretsiz oynayabilirsin.','1-14','Bir yarmak ödemeden yolda bir adım ilerledin.'],
 ['Yarmak kazan','Tuz Kervanı kartını seç ve Sat düğmesini kullan.','1-10','Birinci bölümde satıştan 1 yarmak aldın. Normal satış geliri bölüm numarası kadardır.'],
 ['Birlik yerleştir','Kögmen Akını kartını oyna. Sonra haritada Kögmen’i seç.','1-22','Kögmen’de birliğin var. Bölge göstergen arttı.','KOG'],
 ['Çarpışma','Altay Öncüleri kartını oyna ve Altay’daki iki rakip birliğe saldır.','1-21','Her iki taraf birer birlik kaybetti. Altay’da bir Göktürk birliği kaldı.','ALT'],
 ['İttifak kur','İlk Soğd damgan hazır. Semerkant Ozanı’nı oyna ve açılan iki jetondan birini seç.','2-15','Aynı boyun ikinci damgasıyla ittifak kurdun. Üç farklı boyu ilk kez toplamak da jeton seçtirir.'],
 ['Zinciri tamamla','Önceki bölümde Boz Aygır’ı aldın. Turkuaz zincirli Uzun Dörtnal’ı oyna.','2-11','Zincir hem yetenek hem yarmak maliyetini kaldırdı.'],
 ['Yol ödülü','Kaçış Gecesi’ni oynayıp üçüncü adıma gel. Atlılar ilerlerken takip mesafesi kısalır.','1-13','Üçüncü adım sana 1 yarmak kazandırdı. Göktürk ilerlediğinde iki taş birlikte gider.'],
 ['Yapı kur','Kağan Otağı’nı seç. Önizle ile maliyetini inceleyebilir, ardından yapıyı kurabilirsin.','OTA','Orkun’a kale ve üç birlik yerleşti. Kalen birlikler arasındaki çarpışmada yıkılmaz.'],
 ['Zafere ulaş','14 yol adımı, 6 farklı boy veya 7 bölgede varlık zafer getirir. Kaçış Gecesi’ni oynayıp ulağı yakala.','1-13','14. adımda ulağı yakaladın. Üçüncü bölüm sonunda kimse bu hedeflere ulaşmazsa en çok bölgede varlığı olan kazanır.']
];
function alistirma(i){
 const s=newGame(()=>.36),id=dersler[i][2],P=s.p.T;
 if(id.startsWith('2-'))startChapter(s);
 const j=s.ch===1?16:18,k=s.lay.findIndex(c=>c.id===id);
 if(id==='OTA')s.lmFace=['SUY','OTA','ERG'];
 else{
  const a=k<0?s.disc:s.lay,b=k<0?a.indexOf(id):k;
  if(k<0)a[b]=s.lay[j].id;else a[b].id=s.lay[j].id;
  s.lay[j].id=id;
 }
 if(i===1)P.cards=['1-01'];
 if(i===5)P.cards=['1-17'];
 if(i===6)P.cards=['1-14'];
 if(i===7)P.track=2;
 if(i===8)P.coins=6;
 if(i===9)P.track=13;
 return {s,i,hedef:id==='OTA'?{k:id}:{i:j},bitti:false};
}
function dersIzin(d,s,a){
 if(d.bitti||!a)return false;
 if(s.q.length)return a.t==='sec'&&choices(s).includes(a.k)&&(!dersler[d.i][4]||dersler[d.i][4]===a.k);
 const h=d.hedef;
 return h.k?a.t==='lm'&&a.k===h.k:a.i===h.i&&a.t===(d.i===2?'sell':'play');
}
