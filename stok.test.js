import test from 'node:test';
import assert from 'node:assert/strict';
import { urunEkle, hareketEkle, seviye, ozet, csv } from './stok.js';

const bos = { sonId: 0, urunler: [], hareketler: [] };
const kalem = { ad: 'Kalem', kategori: 'Kırtasiye', fiyat: 10, kritik: 5, miktar: 8 };

test('ürün açılış stoğuyla eklenir', () => {
  const d = urunEkle(bos, kalem);
  assert.equal(d.urunler[0].miktar, 8);
  assert.equal(d.hareketler.length, 1);
});
test('çıkış stoğu azaltır ve kritik seviyeyi işaretler', () => {
  const d = hareketEkle(urunEkle(bos, kalem), 1, 'cikis', 3);
  assert.equal(d.urunler[0].miktar, 5);
  assert.equal(seviye(d.urunler[0]), 'kritik');
  assert.deepEqual(ozet(d), { cesit: 1, deger: 50, uyari: 1 });
});
test('stoktan fazla çıkış yapılamaz', () => {
  assert.throws(() => hareketEkle(urunEkle(bos, kalem), 1, 'cikis', 9), /Yetersiz stok/);
});
test('aynı ürün ve hatalı miktar reddedilir', () => {
  const d = urunEkle(bos, kalem);
  assert.throws(() => urunEkle(d, { ...kalem, ad: ' KALEM ' }), /zaten kayıtlı/);
  for (const m of [0, -1, 1.5, NaN]) assert.throws(() => hareketEkle(d, 1, 'giris', m), /pozitif/);
});
test('CSV çıktısı tırnak ve formülleri güvenli yazar', () => {
  const c = csv(urunEkle(bos, { ...kalem, ad: '=2+2 "x"' }));
  assert.match(c, /"'=2\+2 ""x"""/);
});
