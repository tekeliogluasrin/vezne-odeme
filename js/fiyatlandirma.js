
// paket bilgileri
const paketler = [
  {
    ad: "Başlangıç",
    aciklama: "Yeni açılan ve az satış yapan işletmeler için.",
    aylikUcret: 0,
    oran: 3.49,
    islemUcreti: 0.25, 
    ozellikler: ["Sanal POS ve ödeme linki", "Peşin ve 3 taksit", "E-posta ile destek"]
  },
  {
    ad: "İşletme",
    aciklama: "Düzenli satış yapan küçük ve orta işletmeler için.",
    aylikUcret: 499,
    oran: 2.49,
    islemUcreti: 0.25,
    oneCikan: true,
    ozellikler: ["Başlangıç paketindeki her şey", "6 taksite kadar", "Abonelik tahsilatı", "Telefonla destek"]
  },
  {
    ad: "Kurumsal",
    aciklama: "Yüksek hacimli ve birden çok şubesi olan firmalar için.",
    aylikUcret: 1999,
    oran: 1.79,
    islemUcreti: 0.25,
    ozellikler: ["İşletme paketindeki her şey", "Çoklu şube ve kullanıcı", "Aynı gün hesaba geçiş", "Size özel müşteri temsilcisi"]
  }
];

let secilenDonem = "aylik";

// yıllıkta 2 ay bedava oluyor ona göre aylık fiyat
function aylikKarsilik(paket) {
  if (secilenDonem === "yillik") {
    return (paket.aylikUcret * 10) / 12;
  }
  return paket.aylikUcret;
}

// paket kartlarını oluşturuyor
function paketleriGoster() {
  const kutu = document.getElementById("paketler");
  kutu.innerHTML = "";

  paketler.forEach(function (paket) {
    const kart = document.createElement("article");
    kart.className = paket.oneCikan ? "kart paket one-cikan" : "kart paket";

    let fiyatYazisi;
    let altYazi = "";
    if (paket.aylikUcret === 0) {
      fiyatYazisi = "Ücretsiz";
    } else {
      fiyatYazisi = paraYaz(aylikKarsilik(paket)) + " <small>/ ay</small>";
      if (secilenDonem === "yillik") {
        altYazi = "Yılda bir kez " + paraYaz(paket.aylikUcret * 10) + " faturalanır.";
      }
    }

    let ozellikListesi = "";
    for (const ozellik of paket.ozellikler) {
      ozellikListesi += "<li>" + ozellik + "</li>";
    }

    kart.innerHTML =
      (paket.oneCikan ? '<span class="ust-yazi">En çok tercih edilen</span>' : "") +
      "<h3>" + paket.ad + "</h3>" +
      '<p class="soluk">' + paket.aciklama + "</p>" +
      '<p class="fiyat">' + fiyatYazisi + "</p>" +
      '<p class="soluk kucuk">' + (altYazi || "&nbsp;") + "</p>" +
      "<p><strong>%" + paket.oran.toLocaleString("tr-TR") + "</strong> + " + paraYaz(paket.islemUcreti) + " / işlem</p>" +
      "<ul>" + ozellikListesi + "</ul>" +
      '<a href="basvuru.html?paket=' + encodeURIComponent(paket.ad) + '" class="' +
      (paket.oneCikan ? "buton" : "buton-ikincil") + '">Bu paketle başvur</a>';

    kutu.appendChild(kart);
  });
}

// aylık yıllık seçimi
document.getElementById("donemSecimi").addEventListener("click", function (olay) {
  const buton = olay.target.closest("button");
  if (!buton) return;

  secilenDonem = buton.dataset.donem;
  document.querySelectorAll("#donemSecimi button").forEach(function (b) {
    b.classList.toggle("secili", b === buton);
  });

  paketleriGoster();


  if (!document.getElementById("hesapTablosu").classList.contains("gizli")) {
    hesapla();
  }
});


// paketin aylık toplam maliyeti
function maliyetHesapla(paket, ciro, islemSayisi) {
  const sabit = aylikKarsilik(paket);
  const komisyon = (ciro * paket.oran) / 100;
  const islemUcretleri = islemSayisi * paket.islemUcreti;
  const toplam = sabit + komisyon + islemUcretleri;

  return {
    ad: paket.ad,
    sabit: sabit,
    komisyon: komisyon,
    islemUcretleri: islemUcretleri,
    toplam: toplam,
    net: ciro - toplam
  };
}

// hesaplayıcı form kontrolü
function formuKontrolEt() {
  const ciro = Number(document.getElementById("ciro").value);
  const islemSayisi = Number(document.getElementById("islemSayisi").value);
  let gecerli = true;

  if (document.getElementById("ciro").value === "") {
    hataGoster("ciro", "Aylık ciroyu yaz.");
    gecerli = false;
  } else if (ciro <= 0 || ciro > 100000000) {
    hataGoster("ciro", "0 ile 100.000.000 ₺ arasında bir tutar yaz.");
    gecerli = false;
  } else {
    hataGoster("ciro", "");
  }

  if (document.getElementById("islemSayisi").value === "") {
    hataGoster("islemSayisi", "İşlem sayısını yaz.");
    gecerli = false;
  } else if (!Number.isInteger(islemSayisi) || islemSayisi < 1) {
    hataGoster("islemSayisi", "İşlem sayısı 1 veya daha büyük bir tam sayı olmalı.");
    gecerli = false;
  } else if (gecerli && ciro / islemSayisi < 1) {
    hataGoster("islemSayisi", "Ortalama işlem tutarı 1 ₺'den az çıkıyor, değerleri kontrol et.");
    gecerli = false;
  } else {
    hataGoster("islemSayisi", "");
  }

  return gecerli;
}

// paketleri karşılaştırıp en uygununu buluyor
function hesapla() {
  const ciro = Number(document.getElementById("ciro").value);
  const islemSayisi = Number(document.getElementById("islemSayisi").value);

  const sonuclar = paketler.map(function (paket) {
    return maliyetHesapla(paket, ciro, islemSayisi);
  });

  let enUygun = sonuclar[0];
  for (const sonuc of sonuclar) {
    if (sonuc.toplam < enUygun.toplam) {
      enUygun = sonuc;
    }
  }

  const tbody = document.querySelector("#hesapTablosu tbody");
  tbody.innerHTML = "";

  sonuclar.forEach(function (sonuc) {
    const satir = document.createElement("tr");
    if (sonuc === enUygun) {
      satir.className = "en-uygun";
    }
    satir.innerHTML =
      "<td>" + sonuc.ad + (sonuc === enUygun ? " <strong>(en uygun)</strong>" : "") + "</td>" +
      '<td class="sayi">' + paraYaz(sonuc.sabit) + "</td>" +
      '<td class="sayi">' + paraYaz(sonuc.komisyon) + "</td>" +
      '<td class="sayi">' + paraYaz(sonuc.islemUcretleri) + "</td>" +
      '<td class="sayi"><strong>' + paraYaz(sonuc.toplam) + "</strong></td>" +
      '<td class="sayi">' + paraYaz(sonuc.net) + "</td>";
    tbody.appendChild(satir);
  });

  document.getElementById("hesapTablosu").classList.remove("gizli");

  let enPahali = sonuclar[0];
  for (const sonuc of sonuclar) {
    if (sonuc.toplam > enPahali.toplam) {
      enPahali = sonuc;
    }
  }
  const fark = enPahali.toplam - enUygun.toplam;
  const ortalamaSepet = ciro / islemSayisi;

  document.getElementById("hesapOzet").innerHTML =
    "Ortalama işlem tutarın " + paraYaz(ortalamaSepet) + ". Bu rakamlarla en uygun paket <strong>" + enUygun.ad +
    "</strong>; " + enPahali.ad + " paketine göre ayda " + paraYaz(fark) + " daha az ödersin.";
}

// hesapla butonu
document.getElementById("hesapFormu").addEventListener("submit", function (olay) {
  olay.preventDefault();
  if (formuKontrolEt()) {
    hesapla();
  }
});

["ciro", "islemSayisi"].forEach(function (alanId) {
  document.getElementById(alanId).addEventListener("input", function () {
    hataGoster(alanId, "");
  });
});

paketleriGoster();
