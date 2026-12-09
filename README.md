# Vezne – Online ödeme altyapısı (öğrenci projesi)

Vezne, işletmelerin web sitesinden ya da ödeme linkiyle kartlı ödeme almasını sağlayan **kurgusal** bir ödeme altyapısı şirketinin sitesidir. Web Programlama (MBLP213) dersi dönem sonu projesi olarak hazırlandı.

**Canlı site:** https://tekeliogluasrin.github.io/vezne-odeme/

> Vezne gerçek bir şirket değildir. Sitede gerçek ödeme alınmaz, girilen bilgiler hiçbir sunucuya gönderilmez.

![Ana sayfa](images/ekran-index-masaustu.png)

## Sayfalar

| Sayfa | Dosya | Ne işe yarar? |
| --- | --- | --- |
| Ana sayfa | `index.html` | Şirket tanıtımı, hizmetler, başlangıç adımları, sık sorulan sorular |
| Fiyatlandırma | `fiyatlandirma.html` | Üç paket, aylık/yıllık geçişi, komisyon hesaplayıcı |
| Demo ödeme | `odeme.html` | Müşterinin gördüğü ödeme ekranı: sepet, indirim kodu, döviz, taksit, kart doğrulama |
| İşyeri paneli | `panel.html` | Gelen ödemelerin listesi, özet, filtre, arama, sıralama, iade |
| Başvuru | `basvuru.html` | Üye işyeri başvuru formu ve doğrulaması |

## Özellikler

- Kart numarası **Luhn algoritması** ile kontrol ediliyor, kart markası (Visa, Mastercard, Troy) ilk rakamlardan bulunuyor.
- Son kullanma tarihi, CVV, ad soyad, vergi no, telefon ve e-posta için JavaScript ile doğrulama. Hatalı alanın altında mesaj çıkıyor.
- Döviz kurları [Frankfurter API](https://frankfurter.dev/) ile `fetch` kullanılarak çekiliyor. API'ye ulaşılamazsa kullanıcıya mesaj veriliyor ve sadece TL ile ödeme açık kalıyor.
- Demo ödemeler `localStorage`'a kaydediliyor ve işyeri panelinde görünüyor. Kart numarasının tamamı ve CVV saklanmıyor, sadece son 4 hane tutuluyor.
- Komisyon hesaplayıcı girilen ciroya göre üç paketin maliyetini hesaplayıp en uygununu gösteriyor.
- Telefon ve masaüstünde düzgün görünüm (Flexbox, Grid, media query). Telefonda menü butonla açılıyor, panel tablosu kartlara dönüşüyor.

### Test kartları

| Kart numarası | Sonuç |
| --- | --- |
| 4242 4242 4242 4242 | Visa, başarılı |
| 5555 5555 5555 4444 | Mastercard, başarılı |
| 9792 0000 0000 0011 | Troy, başarılı |
| 4000 0000 0000 0002 | Banka reddeder (yetersiz bakiye) |

İndirim kodları: `VEZNE10` (%10), `HOSGELDIN` (100 ₺).

## Kullanılan teknolojiler

HTML5, CSS3 (Flexbox, Grid, media query), JavaScript (DOM, olaylar, fetch, localStorage), VS Code, Git ve GitHub Pages. Hazır CSS kütüphanesi kullanılmadı.

## Klasör yapısı

```
vezne-odeme/
├── index.html
├── fiyatlandirma.html
├── odeme.html
├── panel.html
├── basvuru.html
├── css/style.css
├── js/
│   ├── ortak.js          (menü, para biçimi, localStorage işlemleri)
│   ├── anasayfa.js       (sık sorulan sorular)
│   ├── fiyatlandirma.js  (paketler, komisyon hesabı)
│   ├── odeme.js          (sepet, kupon, döviz, taksit, kart doğrulama)
│   ├── panel.js          (işlem listesi, filtre, iade)
│   └── basvuru.js        (başvuru formu doğrulaması)
└── images/
```

## Ekran görüntüleri

| Demo ödeme | İşyeri paneli (telefon) |
| --- | --- |
| ![Demo ödeme](images/ekran-odeme-masaustu.png) | ![Panel telefon](images/ekran-panel-mobil.png) |

## Ne yapmak istedim, nelerle karşılaştım

Stripe gibi ödeme altyapılarının hem işletmeye hem müşteriye görünen tarafını küçük ölçekte göstermek istedim. Gerçek bir ödeme sistemi gizli anahtar ve sunucu gerektirdiği için (GitHub Pages sadece statik dosya sunar), ödeme ekranını demo olarak yaptım ve kart bilgisini hiçbir yere göndermedim.

- **Menü butonu masaüstünde de görünüyordu.** `.menu-butonu { display: none }` kuralı, dosyada daha sonra gelen `.buton-ikincil { display: inline-block }` kuralı tarafından eziliyordu. Seçiciyi `.ust .menu-butonu` yaparak özgüllüğünü artırdım.
- **Panel sayfası ekranın ortasında dar kalıyordu.** `body` flex olduğu için `margin: 0 auto` verilen `main` içeriği kadar daralıyordu. `.kapsayici`'ya `width: 100%` ekleyince düzeldi.
- **Döviz API'si çalışmazsa sayfa bozulmasın** diye `fetch` işlemini `try...catch` içine aldım. Hata olursa USD ve EUR seçenekleri kapalı kalıyor.

## Kaynaklar

- Döviz kurları: Frankfurter API (Avrupa Merkez Bankası verisi)
- Test kart numaraları ödeme sistemlerinde yaygın kullanılan örnek numaralardır.