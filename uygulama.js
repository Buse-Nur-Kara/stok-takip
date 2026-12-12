import { urunEkle, hareketEkle, seviye, ozet, csv, ornekDurum } from './stok.js';

const ANAHTAR = 'stok-takip-v1';
const $ = s => document.querySelector(s);
const tl = n => n.toLocaleString('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 2 });
const ETIKET = { yeterli: '✓ Yeterli', kritik: '! Kritik', tukendi: '✕ Tükendi' };

let durum = oku();

function oku() {
  try { return JSON.parse(localStorage.getItem(ANAHTAR)) ?? ornekDurum(); }
  catch { return ornekDurum(); }
}

// textContent kullanır: kullanıcının yazdığı metin HTML olarak çalışmaz.
function el(etiket, metin = '', sinif = '') {
  const e = document.createElement(etiket);
  e.textContent = metin;
  e.className = sinif;
  return e;
}

function ciz() {
  const o = ozet(durum);
  $('#cesit').textContent = o.cesit;
  $('#deger').textContent = tl(o.deger);
  $('#uyari').textContent = o.uyari;

  const aranan = $('#ara').value.toLocaleLowerCase('tr');
  const gorunen = durum.urunler.filter(u =>
    `${u.ad} ${u.kategori}`.toLocaleLowerCase('tr').includes(aranan) &&
    (!$('#sadeceUyari').checked || seviye(u) !== 'yeterli'));
  $('#urunler').replaceChildren(...gorunen.map(u => {
    const tr = el('tr');
    const ad = el('td', u.ad);
    ad.append(el('small', u.kategori));
    const durumHucre = el('td');
    durumHucre.append(el('span', ETIKET[seviye(u)], `rozet ${seviye(u)}`));
    const islem = el('td');
    for (const [tur, yazi] of [['giris', '+'], ['cikis', '−']]) {
      const b = el('button', yazi, 'kucuk');
      b.title = `${u.ad}: stok ${tur === 'giris' ? 'girişi' : 'çıkışı'}`;
      b.setAttribute('aria-label', b.title);
      b.onclick = () => hareketAc(u, tur);
      islem.append(b);
    }
    tr.append(ad, el('td', u.miktar, 'sayi'), el('td', u.kritik, 'sayi'), el('td', tl(u.fiyat), 'sayi'), durumHucre, islem);
    return tr;
  }));
  $('#bos').hidden = gorunen.length > 0;

  $('#hareketler').replaceChildren(...durum.hareketler.slice(0, 10).map(h => {
    const li = el('li');
    li.append(el('b', `${h.tur === 'giris' ? '+' : '−'}${h.miktar} `), `${h.urunAd}${h.aciklama ? ' · ' + h.aciklama : ''}`,
      el('small', new Date(h.tarih).toLocaleString('tr-TR', { dateStyle: 'short', timeStyle: 'short' })));
    return li;
  }));
}

function uygula(islem, hataAlani) {
  try {
    durum = islem();
    localStorage.setItem(ANAHTAR, JSON.stringify(durum));
    hataAlani.textContent = '';
    ciz();
    return true;
  } catch (hata) {
    hataAlani.textContent = hata.message;
    return false;
  }
}

let secili;
function hareketAc(urun, tur) {
  secili = { id: urun.id, tur };
  $('#hareketForm').reset();
  $('#hareketHata').textContent = '';
  $('#hareketBaslik').textContent = `${urun.ad}: stok ${tur === 'giris' ? 'girişi' : 'çıkışı'}`;
  $('#hareketPencere').showModal();
}

$('#hareketForm').onsubmit = e => {
  e.preventDefault();
  const f = new FormData(e.target);
  if (uygula(() => hareketEkle(durum, secili.id, secili.tur, Number(f.get('miktar')), f.get('aciklama').trim()), $('#hareketHata')))
    $('#hareketPencere').close();
};
$('#urunForm').onsubmit = e => {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(e.target));
  const urun = { ...f, fiyat: Number(f.fiyat), kritik: Number(f.kritik), miktar: Number(f.miktar) };
  if (uygula(() => urunEkle(durum, urun), $('#urunHata'))) $('#urunPencere').close();
};
$('#urunAc').onclick = () => { $('#urunForm').reset(); $('#urunHata').textContent = ''; $('#urunPencere').showModal(); };
document.querySelectorAll('[data-kapat]').forEach(b => (b.onclick = () => b.closest('dialog').close()));
$('#ara').oninput = $('#sadeceUyari').onchange = ciz;
$('#indir').onclick = () => {
  const a = el('a');
  a.href = URL.createObjectURL(new Blob(['﻿' + csv(durum)], { type: 'text/csv;charset=utf-8' }));
  a.download = 'stok.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};

ciz();
