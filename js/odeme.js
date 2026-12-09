
// sepetteki ürünler
const sepet = [
  { ad: "Spiralli defter, A4 kareli", adet: 3, fiyat: 89.9 },
  { ad: "Jel kalem seti, 12 renk", adet: 1, fiyat: 229 },
  { ad: "LED masa lambası", adet: 1, fiyat: 749 }
];

// kupon kodları
const kuponlar = {
  VEZNE10: { tur: "yuzde", deger: 10, aciklama: "%10 indirim" },
  HOSGELDIN: { tur: "tutar", deger: 100, aciklama: "100 ₺ indirim" }
};


// taksit seçenekleri ve vade farkı
const taksitSecenekleri = [
  { sayi: 1, vadeFarki: 0 },
  { sayi: 2, vadeFarki: 0 },
  { sayi: 3, vadeFarki: 1.9 },
  { sayi: 6, vadeFarki: 4.9 }
];

const KARGO_UCRETI = 59.9;
const UCRETSIZ_KARGO_SINIRI = 1000;

const REDDEDILEN_KART = "4000000000000002";

let uygulananKupon = null;
let secilenTaksit = 1;
let kurlar = {};

// sepet toplamını hesaplıyor indirim kargo vade farkı dahil
function tutarlariHesapla() {
  let araToplam = 0;
  for (const urun of sepet) {
    araToplam += urun.adet * urun.fiyat;
  }

  let indirim = 0;
  if (uygulananKupon !== null) {
    const kupon = kuponlar[uygulananKupon];
    if (kupon.tur === "yuzde") {
      indirim = (araToplam * kupon.deger) / 100;
    } else {
      indirim = kupon.deger;
    }
  }

  const kargo = araToplam >= UCRETSIZ_KARGO_SINIRI ? 0 : KARGO_UCRETI;
  const toplam = araToplam - indirim + kargo;

  const taksit = taksitSecenekleri.find(function (t) {
    return t.sayi === secilenTaksit;
  });
  const odenecek = toplam + (toplam * taksit.vadeFarki) / 100;

  return { araToplam, indirim, kargo, toplam, odenecek };
}

// seçili para birimi
function secilenParaBirimi() {
  return document.getElementById("paraBirimi").value;
}

// tl yi seçilen dövize çeviriyor
function cevir(tutarTL) {
  const birim = secilenParaBirimi();
  if (birim === "TRY") return tutarTL;
  return tutarTL * kurlar[birim];
}


// sepeti ekrana basıyor
function sepetiGoster() {
  const liste = document.getElementById("sepetListesi");
  liste.innerHTML = "";

  sepet.forEach(function (urun) {
    const li = document.createElement("li");
    const ad = document.createElement("span");
    ad.textContent = urun.adet + " x " + urun.ad;
    const fiyat = document.createElement("span");
    fiyat.textContent = paraYaz(urun.adet * urun.fiyat);
    li.append(ad, fiyat);
    liste.appendChild(li);
  });
}

// toplam kısmını güncelliyor
function toplamlariGoster() {
  const t = tutarlariHesapla();
  const birim = secilenParaBirimi();

  let html = "<div><span>Ara toplam</span><span>" + paraYaz(t.araToplam) + "</span></div>";

  if (t.indirim > 0) {
    html += "<div><span>İndirim (" + uygulananKupon + ")</span><span>-" + paraYaz(t.indirim) + "</span></div>";
  }

  html += "<div><span>Kargo</span><span>" + (t.kargo === 0 ? "Ücretsiz" : paraYaz(t.kargo)) + "</span></div>";

  if (t.odenecek > t.toplam) {
    html += "<div><span>Vade farkı (" + secilenTaksit + " taksit)</span><span>" + paraYaz(t.odenecek - t.toplam) + "</span></div>";
  }

  html += '<div class="genel-toplam"><span>Ödenecek tutar</span><span>' + paraYaz(cevir(t.odenecek), birim) + "</span></div>";

  if (birim !== "TRY") {
    html += '<div class="soluk kucuk"><span>Türk lirası karşılığı</span><span>' + paraYaz(t.odenecek) + "</span></div>";
  }

  html += '<div class="soluk kucuk"><span>Fiyatlara %20 KDV dahildir</span><span></span></div>';

  document.getElementById("toplamlar").innerHTML = html;
  document.getElementById("odeButonu").textContent = paraYaz(cevir(t.odenecek), birim) + " öde";
}

// taksitleri gösteriyor dövizde taksit yok
function taksitleriGoster() {
  const alan = document.getElementById("taksitAlani");
  const liste = document.getElementById("taksitListesi");

  if (secilenParaBirimi() !== "TRY") {
    secilenTaksit = 1;
    liste.innerHTML = '<p class="soluk kucuk">Döviz ile ödemelerde taksit yapılamaz, ödeme peşin alınır.</p>';
    return;
  }

  const toplam = tutarlariHesapla().toplam;
  liste.innerHTML = "";

  taksitSecenekleri.forEach(function (secenek) {
    const odenecek = toplam + (toplam * secenek.vadeFarki) / 100;
    const label = document.createElement("label");

    const sol = document.createElement("span");
    const radyo = document.createElement("input");
    radyo.type = "radio";
    radyo.name = "taksit";
    radyo.value = secenek.sayi;
    radyo.checked = secenek.sayi === secilenTaksit;
    radyo.addEventListener("change", function () {
      secilenTaksit = secenek.sayi;
      toplamlariGoster();
    });

    const yazi = secenek.sayi === 1 ? "Peşin" : secenek.sayi + " x " + paraYaz(odenecek / secenek.sayi);
    sol.append(radyo, yazi);

    const sag = document.createElement("span");
    sag.className = "soluk";
    sag.textContent = paraYaz(odenecek);

    label.append(sol, sag);
    liste.appendChild(label);
  });

  alan.classList.remove("gizli");
}

// her şeyi tekrar hesaplayıp yeniliyor
function hepsiniGuncelle() {
  taksitleriGoster();
  toplamlariGoster();
}


// kupon kontrolü
document.getElementById("kuponFormu").addEventListener("submit", function (olay) {
  olay.preventDefault();
  const kod = document.getElementById("kupon").value.trim().toUpperCase();

  if (kod === "") {
    hataGoster("kupon", "Bir indirim kodu yaz.");
    return;
  }
  if (!(kod in kuponlar)) {
    hataGoster("kupon", "Bu kod geçerli değil.");
    return;
  }

  uygulananKupon = kod;
  hataGoster("kupon", "");
  document.getElementById("kuponHata").textContent = kuponlar[kod].aciklama + " uygulandı.";
  document.getElementById("kuponHata").style.color = "var(--basari)";
  hepsiniGuncelle();
});

document.getElementById("kupon").addEventListener("input", function () {
  document.getElementById("kuponHata").style.color = "";
  hataGoster("kupon", "");
});


// api den döviz kurlarını çekiyor
async function kurlariGetir() {
  const bilgi = document.getElementById("kurBilgisi");

  try {
    const cevap = await fetch("https://api.frankfurter.dev/v1/latest?base=TRY&symbols=USD,EUR");
    if (!cevap.ok) {
      throw new Error("Sunucu cevabı: " + cevap.status);
    }
    const veri = await cevap.json();
    kurlar = veri.rates;

    document.querySelector('#paraBirimi option[value="USD"]').disabled = false;
    document.querySelector('#paraBirimi option[value="USD"]').textContent = "ABD doları ($)";
    document.querySelector('#paraBirimi option[value="EUR"]').disabled = false;
    document.querySelector('#paraBirimi option[value="EUR"]').textContent = "Euro (€)";

    const tarih = new Date(veri.date).toLocaleDateString("tr-TR");
    bilgi.textContent =
      "1 $ = " + paraYaz(1 / kurlar.USD) + ", 1 € = " + paraYaz(1 / kurlar.EUR) + " (Avrupa Merkez Bankası, " + tarih + ")";
  } catch (hata) {
    console.warn("Kurlar alınamadı:", hata);
    bilgi.textContent = "Döviz kurları şu an alınamadı, ödeme sadece Türk lirası ile yapılabilir.";
    bilgi.style.color = "var(--hata)";
    document.querySelector('#paraBirimi option[value="USD"]').textContent = "ABD doları ($) - kullanılamıyor";
    document.querySelector('#paraBirimi option[value="EUR"]').textContent = "Euro (€) - kullanılamıyor";
  }
}

document.getElementById("paraBirimi").addEventListener("change", hepsiniGuncelle);

// kart numarasından markayı buluyor
function kartMarkasiBul(numara) {
  if (numara.startsWith("9792")) return "Troy";
  if (numara.startsWith("4")) return "Visa";
  if (/^5[1-5]/.test(numara) || /^2[2-7]/.test(numara)) return "Mastercard";
  return "";
}
// luhn ile kart numarası kontrolü
function luhnKontrol(numara) {
  let toplam = 0;
  let ikiyleCarp = false;

  for (let i = numara.length - 1; i >= 0; i--) {
    let rakam = Number(numara[i]);
    if (ikiyleCarp) {
      rakam = rakam * 2;
      if (rakam > 9) rakam = rakam - 9;
    }
    toplam += rakam;
    ikiyleCarp = !ikiyleCarp;
  }

  return toplam % 10 === 0;
}

// kart numarasına otomatik boşluk koyuyor
document.getElementById("kartNo").addEventListener("input", function () {
  const rakamlar = this.value.replace(/\D/g, "").slice(0, 16);
  const gruplar = rakamlar.match(/.{1,4}/g) || [];
  this.value = gruplar.join(" ");

  document.getElementById("kartMarkasi").textContent = kartMarkasiBul(rakamlar);
  hataGoster("kartNo", "");
});

// skt ye otomatik slash ekliyor
document.getElementById("sonKullanma").addEventListener("input", function (olay) {
  let rakamlar = this.value.replace(/\D/g, "").slice(0, 4);
  if (rakamlar.length > 2 || (rakamlar.length === 2 && olay.inputType !== "deleteContentBackward")) {
    rakamlar = rakamlar.slice(0, 2) + "/" + rakamlar.slice(2);
  }
  this.value = rakamlar;
  hataGoster("sonKullanma", "");
});

// cvv ye sadece rakam
document.getElementById("cvv").addEventListener("input", function () {
  this.value = this.value.replace(/\D/g, "");
  hataGoster("cvv", "");
});

document.getElementById("kartSahibi").addEventListener("input", function () {
  hataGoster("kartSahibi", "");
});

// kart bilgilerini kontrol ediyor
function kartFormunuKontrolEt() {
  const sahip = document.getElementById("kartSahibi").value.trim();
  const numara = document.getElementById("kartNo").value.replace(/\s/g, "");
  const skt = document.getElementById("sonKullanma").value;
  const cvv = document.getElementById("cvv").value;
  let gecerli = true;

  if (sahip === "") {
    hataGoster("kartSahibi", "Kart üzerindeki adı yaz.");
    gecerli = false;
  } else if (!/^[a-zA-ZçğıöşüÇĞİÖŞÜ ]+$/.test(sahip)) {
    hataGoster("kartSahibi", "Ad soyad sadece harflerden oluşmalı.");
    gecerli = false;
  } else if (!sahip.includes(" ")) {
    hataGoster("kartSahibi", "Ad ve soyadı birlikte yaz.");
    gecerli = false;
  } else {
    hataGoster("kartSahibi", "");
  }

  if (numara === "") {
    hataGoster("kartNo", "Kart numarasını yaz.");
    gecerli = false;
  } else if (numara.length !== 16) {
    hataGoster("kartNo", "Kart numarası 16 haneli olmalı.");
    gecerli = false;
  } else if (kartMarkasiBul(numara) === "") {
    hataGoster("kartNo", "Sadece Visa, Mastercard ve Troy kartları kabul ediliyor.");
    gecerli = false;
  } else if (!luhnKontrol(numara)) {
    hataGoster("kartNo", "Kart numarası hatalı, rakamları kontrol et.");
    gecerli = false;
  } else {
    hataGoster("kartNo", "");
  }

  const parcalar = skt.match(/^(\d{2})\/(\d{2})$/);
  if (skt === "") {
    hataGoster("sonKullanma", "Son kullanma tarihini yaz.");
    gecerli = false;
  } else if (parcalar === null) {
    hataGoster("sonKullanma", "AA/YY biçiminde yaz, örn: 08/29.");
    gecerli = false;
  } else {
    const ay = Number(parcalar[1]);
    const yil = 2000 + Number(parcalar[2]);
    const simdi = new Date();
    const buAy = simdi.getFullYear() * 12 + simdi.getMonth() + 1;
    const kartAyi = yil * 12 + ay;

    if (ay < 1 || ay > 12) {
      hataGoster("sonKullanma", "Ay 01 ile 12 arasında olmalı.");
      gecerli = false;
    } else if (kartAyi < buAy) {
      hataGoster("sonKullanma", "Kartının süresi dolmuş.");
      gecerli = false;
    } else if (kartAyi > buAy + 12 * 15) {
      hataGoster("sonKullanma", "Tarih çok ileride, kontrol et.");
      gecerli = false;
    } else {
      hataGoster("sonKullanma", "");
    }
  }

  if (!/^\d{3}$/.test(cvv)) {
    hataGoster("cvv", "Kartın arkasındaki 3 haneli kodu yaz.");
    gecerli = false;
  } else {
    hataGoster("cvv", "");
  }

  return gecerli;
}


// rastgele işlem no
function yeniIslemNumarasi() {
  return "VZ-" + String(Date.now()).slice(-8);
}

// ödemeyi kaydediyor kartın sadece son 4 hanesi tutuluyor
function islemiKaydet(durum) {
  const t = tutarlariHesapla();
  const numara = document.getElementById("kartNo").value.replace(/\s/g, "");

  const islem = {
    no: yeniIslemNumarasi(),
    tarih: new Date().toISOString(),
    musteri: document.getElementById("kartSahibi").value.trim(),
    tutar: Math.round(t.odenecek * 100) / 100,
    birim: secilenParaBirimi(),
    birimTutar: Math.round(cevir(t.odenecek) * 100) / 100,
    marka: kartMarkasiBul(numara),
    son4: numara.slice(-4),
    taksit: secilenTaksit,
    durum: durum
  };

  const islemler = islemleriGetir();
  islemler.push(islem);
  islemleriKaydet(islemler);
  return islem;
}

// ödeme sonrası makbuz
function makbuzuGoster(islem) {
  const bilgiler = [
    ["İşlem no", islem.no],
    ["Tutar", paraYaz(islem.birimTutar, islem.birim)],
    ["Kart", islem.marka + " •••• " + islem.son4],
    ["Taksit", islem.taksit === 1 ? "Peşin" : islem.taksit + " taksit"],
    ["Tarih", tarihYaz(islem.tarih)]
  ];

  const dl = document.getElementById("makbuzBilgileri");
  dl.innerHTML = "";
  for (const [baslik, deger] of bilgiler) {
    const dt = document.createElement("dt");
    dt.textContent = baslik;
    const dd = document.createElement("dd");
    dd.textContent = deger;
    dl.append(dt, dd);
  }

  document.getElementById("odemeAlani").classList.add("gizli");
  document.getElementById("makbuz").classList.remove("gizli");
  document.getElementById("makbuz").scrollIntoView({ behavior: "smooth", block: "start" });
}

// ödeme butonu
document.getElementById("odemeFormu").addEventListener("submit", function (olay) {
  olay.preventDefault();
  const mesaj = document.getElementById("odemeMesaji");
  const buton = document.getElementById("odeButonu");

  if (!kartFormunuKontrolEt()) {
    mesaj.className = "mesaj hatali";
    mesaj.textContent = "Kart bilgilerinde hata var, kırmızı yazan alanları düzelt.";
    return;
  }

  mesaj.className = "mesaj uyari";
  mesaj.textContent = "Bankanla bağlantı kuruluyor...";
  buton.disabled = true;
  buton.classList.add("yukleniyor");
  buton.textContent = "İşleniyor...";

  // banka bekleme efekti
  setTimeout(function () {
    buton.disabled = false;
    buton.classList.remove("yukleniyor");
    const numara = document.getElementById("kartNo").value.replace(/\s/g, "");

    if (numara === REDDEDILEN_KART) {
      islemiKaydet("reddedildi");
      mesaj.className = "mesaj hatali";
      mesaj.textContent = "Ödeme bankan tarafından reddedildi: yetersiz bakiye. Başka bir kartla tekrar deneyebilirsin.";
      toplamlariGoster();
      return;
    }

    const islem = islemiKaydet("basarili");
    mesaj.textContent = "";
    makbuzuGoster(islem);
  }, 1500);
});


sepetiGoster();
hepsiniGuncelle();
kurlariGetir();
