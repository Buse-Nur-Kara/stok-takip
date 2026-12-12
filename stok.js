// Stok kuralları. Ekrandan bağımsızdır, bu yüzden Node ile test edilebilir.

export function urunEkle(durum, { ad, kategori, fiyat, kritik, miktar }) {
  ad = String(ad ?? '').trim();
  if (!ad) throw new Error('Ürün adı boş olamaz.');
  if (durum.urunler.some(u => u.ad.toLocaleLowerCase('tr') === ad.toLocaleLowerCase('tr')))
    throw new Error('Bu ürün zaten kayıtlı.');
  if (!Number.isFinite(fiyat) || fiyat < 0) throw new Error('Fiyat 0 veya daha büyük olmalı.');
  if (![kritik, miktar].every(n => Number.isInteger(n) && n >= 0))
    throw new Error('Miktar ve kritik seviye 0 veya pozitif tam sayı olmalı.');
  const id = durum.sonId + 1;
  const yeni = {
    ...durum, sonId: id,
    urunler: [...durum.urunler, { id, ad, kategori: String(kategori ?? '').trim() || 'Genel', fiyat, kritik, miktar: 0 }],
  };
  return miktar ? hareketEkle(yeni, id, 'giris', miktar, 'Açılış stoğu') : yeni;
}

export function hareketEkle(durum, urunId, tur, miktar, aciklama = '', tarih = new Date().toISOString()) {
  const urun = durum.urunler.find(u => u.id === urunId);
  if (!urun) throw new Error('Ürün bulunamadı.');
  if (tur !== 'giris' && tur !== 'cikis') throw new Error('Geçersiz hareket türü.');
  if (!Number.isInteger(miktar) || miktar <= 0) throw new Error('Miktar pozitif tam sayı olmalı.');
  if (tur === 'cikis' && miktar > urun.miktar)
    throw new Error(`Yetersiz stok: ${urun.ad} için ${urun.miktar} adet var.`);
  const fark = tur === 'giris' ? miktar : -miktar;
  return {
    ...durum,
    urunler: durum.urunler.map(u => (u.id === urunId ? { ...u, miktar: u.miktar + fark } : u)),
    hareketler: [{ urunId, urunAd: urun.ad, tur, miktar, aciklama, tarih }, ...durum.hareketler],
  };
}

export const seviye = u => (u.miktar === 0 ? 'tukendi' : u.miktar <= u.kritik ? 'kritik' : 'yeterli');

export function ozet(durum) {
  return {
    cesit: durum.urunler.length,
    deger: durum.urunler.reduce((t, u) => t + u.miktar * u.fiyat, 0),
    uyari: durum.urunler.filter(u => seviye(u) !== 'yeterli').length,
  };
}

export function csv(durum) {
  // Formül gibi başlayan metinler Excel'de çalışmasın diye başına ' eklenir.
  const hucre = v => `"${String(v).replace(/^[=+\-@]/, "'$&").replaceAll('"', '""')}"`;
  const satirlar = durum.urunler.map(u => [u.ad, u.kategori, u.miktar, u.kritik, String(u.fiyat).replace('.', ',')]);
  return [['Ürün', 'Kategori', 'Miktar', 'Kritik seviye', 'Fiyat'], ...satirlar]
    .map(s => s.map(hucre).join(';')).join('\r\n');
}

export function ornekDurum() {
  let d = { sonId: 0, urunler: [], hareketler: [] };
  for (const [ad, kategori, fiyat, kritik, miktar] of [
    ['A4 Kâğıt (500 yaprak)', 'Kırtasiye', 145, 20, 64],
    ['Tükenmez Kalem', 'Kırtasiye', 18, 50, 120],
    ['Yazıcı Toneri', 'Elektronik', 1250, 5, 9],
    ['USB Bellek 64 GB', 'Elektronik', 260, 10, 14],
    ['Temizlik Bezi', 'Temizlik', 35, 15, 40],
  ]) d = urunEkle(d, { ad, kategori, fiyat, kritik, miktar });
  d = hareketEkle(d, 3, 'cikis', 6, 'Muhasebe birimi');
  return hareketEkle(d, 4, 'cikis', 14, 'Eğitim seti');
}
