// form alanlarının kontrol kuralları
const kurallar = [
  {
    alan: "firma",
    kontrol: function (deger) {
      if (deger === "") return "Firma unvanını yaz.";
      if (deger.length < 3) return "Firma unvanı en az 3 karakter olmalı.";
      return "";
    }
  },
  {
    alan: "vergiNo",
    kontrol: function (deger) {
      if (deger === "") return "Vergi numarasını yaz.";
      if (!/^\d+$/.test(deger)) return "Sadece rakam yazmalısın.";
      if (deger.length !== 10 && deger.length !== 11) return "Vergi no 10 hane, TC kimlik no 11 hane olmalı.";
      return "";
    }
  },
  {
    alan: "sektor",
    kontrol: function (deger) {
      return deger === "" ? "Listeden bir sektör seç." : "";
    }
  },
  {
    alan: "website",
    kontrol: function (deger) {
      if (deger === "") return "";
      if (!/^https?:\/\/[^\s.]+\.[^\s]{2,}$/.test(deger)) return "Adresi https:// ile başlayarak tam yaz.";
      return "";
    }
  },
  {
    alan: "yetkili",
    kontrol: function (deger) {
      if (deger === "") return "Yetkili kişinin adını yaz.";
      if (!/^[a-zA-ZçğıöşüÇĞİÖŞÜ ]+$/.test(deger)) return "Ad soyad sadece harflerden oluşmalı.";
      if (!deger.includes(" ")) return "Ad ve soyadı birlikte yaz.";
      return "";
    }
  },
  {
    alan: "eposta",
    kontrol: function (deger) {
      if (deger === "") return "E-posta adresini yaz.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(deger)) return "Geçerli bir e-posta yaz, örn: ad@firma.com";
      return "";
    }
  },
  {
    alan: "telefon",
    kontrol: function (deger) {
      const rakamlar = deger.replace(/[\s()-]/g, "");
      if (rakamlar === "") return "Telefon numaranı yaz.";
      if (!/^05\d{9}$/.test(rakamlar)) return "05 ile başlayan 11 haneli bir numara yaz.";
      return "";
    }
  }
];

// tüm alanları kontrol edip hata sayısını dönüyor
function formuKontrolEt() {
  let hataSayisi = 0;

  kurallar.forEach(function (kural) {
    const deger = document.getElementById(kural.alan).value.trim();
    const mesaj = kural.kontrol(deger);
    hataGoster(kural.alan, mesaj);
    if (mesaj !== "") hataSayisi++;
  });

  if (!document.getElementById("kvkk").checked) {
    document.getElementById("kvkkHata").textContent = "Devam etmek için onay vermelisin.";
    hataSayisi++;
  } else {
    document.getElementById("kvkkHata").textContent = "";
  }

  return hataSayisi;
}

// başvuru gönderme
document.getElementById("basvuruFormu").addEventListener("submit", function (olay) {
  olay.preventDefault();
  const mesaj = document.getElementById("basvuruMesaji");
  const hataSayisi = formuKontrolEt();

  if (hataSayisi > 0) {
    mesaj.className = "mesaj hatali";
    mesaj.textContent = hataSayisi + " alanda hata var. Kırmızı yazan yerleri düzelt.";

    const ilkHatali = document.querySelector("#basvuruFormu .hatali");
    if (ilkHatali) ilkHatali.focus();
    return;
  }

  const basvuruNo = "B-" + String(Date.now()).slice(-6);
  const firma = document.getElementById("firma").value.trim();
  const eposta = document.getElementById("eposta").value.trim();
  const paket = document.getElementById("paket").value;

  mesaj.className = "mesaj basarili";
  mesaj.textContent =
    "Teşekkürler, " + firma + " için " + paket + " paketi başvurun alındı. Başvuru numaran " + basvuruNo +
    ". Gerçek bir sitede " + eposta + " adresine bilgi gönderilirdi.";

  this.reset();
  document.getElementById("notSayac").textContent = "0 / 500";
});


// yazmaya başlayınca hatayı kaldırıyor
kurallar.forEach(function (kural) {
  document.getElementById(kural.alan).addEventListener("input", function () {
    hataGoster(kural.alan, "");
  });
});

document.getElementById("kvkk").addEventListener("change", function () {
  document.getElementById("kvkkHata").textContent = "";
});

// karakter sayacı
document.getElementById("not").addEventListener("input", function () {
  document.getElementById("notSayac").textContent = this.value.length + " / 500";
});


const adresParametreleri = new URLSearchParams(window.location.search);
const gelenPaket = adresParametreleri.get("paket");
if (gelenPaket) {
  document.getElementById("paket").value = gelenPaket;
}
