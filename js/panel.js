
let islemler = islemleriGetir();
let aktifFiltre = "hepsi";

// durum isimleri
const durumAdlari = {
  basarili: "Başarılı",
  reddedildi: "Reddedildi",
  iade: "İade edildi"
};


// üstteki özet kartları
function ozetiGoster() {
  const bugunMetni = new Date().toDateString();
  let bugunToplam = 0;
  let genelToplam = 0;
  let basariliSayi = 0;

  for (const islem of islemler) {
    if (islem.durum === "basarili") {
      genelToplam += islem.tutar;
      basariliSayi++;
      if (new Date(islem.tarih).toDateString() === bugunMetni) {
        bugunToplam += islem.tutar;
      }
    }
  }

  const iadeSayi = islemler.filter(function (i) {
    return i.durum === "iade";
  }).length;
  const oran = islemler.length === 0 ? 0 : ((basariliSayi + iadeSayi) / islemler.length) * 100;

  document.getElementById("bugunTutar").textContent = paraYaz(bugunToplam);
  document.getElementById("toplamTutar").textContent = paraYaz(genelToplam);
  document.getElementById("islemSayisi").textContent = islemler.length;
  document.getElementById("basariOrani").textContent = "%" + Math.round(oran);
}

// filtre arama ve sıralamaya göre listeliyor
function islemleriListele() {
  const aranan = document.getElementById("arama").value.trim().toLocaleLowerCase("tr");
  const siralama = document.getElementById("siralama").value;

  const gosterilecekler = islemler.filter(function (islem) {
    if (aktifFiltre !== "hepsi" && islem.durum !== aktifFiltre) {
      return false;
    }
    const metin = (islem.musteri + " " + islem.no).toLocaleLowerCase("tr");
    return metin.includes(aranan);
  });

  gosterilecekler.sort(function (a, b) {
    if (siralama === "yeni") return b.tarih.localeCompare(a.tarih);
    if (siralama === "eski") return a.tarih.localeCompare(b.tarih);
    if (siralama === "yuksek") return b.tutar - a.tutar;
    return a.tutar - b.tutar;
  });

  const tbody = document.getElementById("islemListesi");
  tbody.innerHTML = "";

  gosterilecekler.forEach(function (islem) {
    tbody.appendChild(satirOlustur(islem));
  });

  const yazi = document.getElementById("sonucYazisi");
  yazi.textContent = gosterilecekler.length === 0 ? "Bu seçime uyan işlem yok." : gosterilecekler.length + " işlem gösteriliyor.";
}

// tablo hücresi oluşturuyor
function hucre(baslik, icerik, sinif) {
  const td = document.createElement("td");
  td.dataset.baslik = baslik;
  if (sinif) td.className = sinif;
  if (typeof icerik === "string") {
    td.textContent = icerik;
  } else {
    td.appendChild(icerik);
  }
  return td;
}

// her işlem için bir satır
function satirOlustur(islem) {
  const tr = document.createElement("tr");
  const birim = islem.birim || "TRY";

  let tutarYazisi = paraYaz(islem.birimTutar || islem.tutar, birim);
  if (birim !== "TRY") {
    tutarYazisi += " (" + paraYaz(islem.tutar) + ")";
  }

  const etiket = document.createElement("span");
  etiket.className = "durum-etiketi " + islem.durum;
  etiket.textContent = durumAdlari[islem.durum];

  let islemHucresi;
  if (islem.durum === "basarili") {
    islemHucresi = document.createElement("button");
    islemHucresi.type = "button";
    islemHucresi.className = "iade-butonu";
    islemHucresi.textContent = "İade et";
    islemHucresi.addEventListener("click", function () {
      iadeEt(islem.no);
    });
  } else {
    islemHucresi = document.createElement("span");
  }

  const taksit = islem.taksit > 1 ? " · " + islem.taksit + " taksit" : "";

  tr.append(
    hucre("İşlem no", islem.no),
    hucre("Tarih", tarihYaz(islem.tarih)),
    hucre("Müşteri", islem.musteri),
    hucre("Kart", islem.marka + " •••• " + islem.son4 + taksit),
    hucre("Tutar", tutarYazisi, "sayi"),
    hucre("Durum", etiket),
    hucre("", islemHucresi)
  );
  return tr;
}


// iade işlemi
function iadeEt(islemNo) {
  const islem = islemler.find(function (i) {
    return i.no === islemNo;
  });

  const onay = confirm(islem.musteri + " adlı müşteriye " + paraYaz(islem.tutar) + " iade edilsin mi?");
  if (!onay) return;

  islem.durum = "iade";
  islemleriKaydet(islemler);
  ozetiGoster();
  islemleriListele();
}


// filtre butonları
document.getElementById("filtreler").addEventListener("click", function (olay) {
  const buton = olay.target.closest("button");
  if (!buton) return;

  aktifFiltre = buton.dataset.filtre;
  document.querySelectorAll("#filtreler button").forEach(function (b) {
    b.classList.toggle("secili", b === buton);
  });
  islemleriListele();
});

document.getElementById("arama").addEventListener("input", islemleriListele);
document.getElementById("siralama").addEventListener("change", islemleriListele);

// demo verileri sıfırlama
document.getElementById("sifirlaButonu").addEventListener("click", function () {
  if (!confirm("Demo ödemelerin silinip örnek işlemlere dönülsün mü?")) return;
  localStorage.removeItem(ISLEM_ANAHTARI);
  islemler = islemleriGetir();
  ozetiGoster();
  islemleriListele();
});

ozetiGoster();
islemleriListele();
