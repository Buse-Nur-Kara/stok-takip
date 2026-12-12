# Stok Takip

Küçük işletmeler için tarayıcıda çalışan stok takip uygulaması. HTML, CSS ve JavaScript ile yazıldı, hiçbir kütüphane kullanmaz.

**Özellikler**
- Ürün ekleme, stok girişi ve çıkışı
- Kritik seviyeye inen ve tükenen ürünler için uyarı
- Toplam stok değeri ve hareket geçmişi
- Arama, filtreleme ve Excel için CSV indirme

## Çalıştırma
```bash
python3 -m http.server 8000
```
Ardından tarayıcıda `http://localhost:8000` adresini aç. Testler için: `npm test` (Node 20+).

## Nasıl çalışıyor?
- `stok.js`: iş kuralları (ör. stoktan fazla çıkış yapılamaz)
- `uygulama.js`: ekran ve kullanıcı işlemleri
- `stok.test.js`: iş kurallarının testleri

Veriler yalnızca kullanılan tarayıcıda (`localStorage`) saklanır. İlk açılışta örnek ürünler gelir.

## Yapay zekâ destekli geliştirme
Bu proje, yapay zekânın iş problemlerini hızla çalışan çözümlere dönüştürmede nasıl kullanılabileceğini gösteren bir uygulamadır.

- **İş problemi:** Küçük bir işletmenin stok sürecini dijitalleştirmek.
- **Araç:** Kod, testler ve dokümantasyon **Claude Code** ile üretildi.
- **Doğrulama:** Stoktan fazla çıkış, hatalı miktar ve yinelenen ürün gibi iş kuralları otomatik testlerle kontrol edilir.
- **Bağlam:** Yönetim Bilişim Sistemleri eğitimi kapsamında hazırlanan portföy çalışması.
