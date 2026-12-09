
const ISLEM_ANAHTARI = "vezneIslemler";

// sayıyı tl formatına çeviriyor
function paraYaz(tutar, birim) {
  return tutar.toLocaleString("tr-TR", {
    style: "currency",
    currency: birim || "TRY"
  });
}

// tarihi okunur hale getiriyor
function tarihYaz(isoMetin) {
  const tarih = new Date(isoMetin);
  return tarih.toLocaleString("tr-TR", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

// örnek işlemler için geçmiş tarih üretiyor
function oncekiZaman(gun, saat) {
  const tarih = new Date();
  tarih.setDate(tarih.getDate() - gun);
  tarih.setHours(saat, 15 + gun * 7, 0, 0);
  return tarih.toISOString();

}

// panel boş görünmesin diye örnek işlemler
function ornekIslemler() {
  return [
    { no: "VZ-48210375", tarih: oncekiZaman(0, 10), musteri: "Elif Kaya", tutar: 1249.9, marka: "Visa", son4: "4242", taksit: 1, durum: "basarili" },
    { no: "VZ-48209112", tarih: oncekiZaman(0, 9), musteri: "Mert Demir", tutar: 389, marka: "Mastercard", son4: "4444", taksit: 1, durum: "basarili" },
    { no: "VZ-48197740", tarih: oncekiZaman(1, 16), musteri: "Zeynep Arslan", tutar: 2750, marka: "Visa", son4: "0002", taksit: 3, durum: "reddedildi" },
    { no: "VZ-48190021", tarih: oncekiZaman(1, 13), musteri: "Burak Şahin", tutar: 649, marka: "Troy", son4: "0011", taksit: 1, durum: "iade" },
    { no: "VZ-48176634", tarih: oncekiZaman(2, 11), musteri: "Ayşe Yıldız", tutar: 4999, marka: "Mastercard", son4: "4444", taksit: 6, durum: "basarili" },
    { no: "VZ-48160457", tarih: oncekiZaman(3, 15), musteri: "Can Öztürk", tutar: 175.5, marka: "Visa", son4: "4242", taksit: 1, durum: "basarili" },
    { no: "VZ-48151208", tarih: oncekiZaman(4, 12), musteri: "Selin Aydın", tutar: 920, marka: "Troy", son4: "0011", taksit: 2, durum: "basarili" }
  ];
}

// localstorage dan işlemleri alıyor yoksa örnekleri koyuyor
function islemleriGetir() {
  const veri = localStorage.getItem(ISLEM_ANAHTARI);

  if (veri === null) {
    const ornekler = ornekIslemler();
    islemleriKaydet(ornekler);
    return ornekler;
  }

  try {
    return JSON.parse(veri);
  } catch (hata) {
    console.warn("İşlem kayıtları okunamadı:", hata);
    return [];
  }
}

// işlemleri localstorage a kaydediyor
function islemleriKaydet(liste) {
  localStorage.setItem(ISLEM_ANAHTARI, JSON.stringify(liste));
}

// hata mesajını alanın altına yazıyor
function hataGoster(alanId, mesaj) {
  const hataYeri = document.getElementById(alanId + "Hata");
  if (hataYeri) {
    hataYeri.textContent = mesaj;
  }
  document.getElementById(alanId).classList.toggle("hatali", mesaj !== "");
}

const menuButonu = document.getElementById("menuButonu");
const anaMenu = document.getElementById("anaMenu");

// mobilde menüyü aç kapa
menuButonu.addEventListener("click", function () {
  const acikMi = anaMenu.classList.toggle("acik");
  menuButonu.setAttribute("aria-expanded", acikMi);
});


// scroll yaptıkça kartlar beliriyor
document.addEventListener("DOMContentLoaded", function () {
  const ogeler = document.querySelectorAll(
    ".giris-ic > *, .sayfa-basligi, .bolum h2, .izgara-3 > .kart, .adimlar li, .sss-madde, " +
    ".cagri, .ozet-kartlari .kart, .odeme-duzeni > .kart, .basvuru-duzeni > *, .hesaplayici > *"
  );

  const gozlemci = new IntersectionObserver(
    function (girdiler) {
      girdiler.forEach(function (girdi) {
        if (girdi.isIntersecting) {
          girdi.target.classList.add("gorundu");
          gozlemci.unobserve(girdi.target);
        }
      });
    },
    { rootMargin: "0px 0px -40px 0px" }
  );

  ogeler.forEach(function (oge) {

    const sira = Array.from(oge.parentElement.children).indexOf(oge);
    oge.style.setProperty("--gecikme", Math.min(sira, 5) * 70 + "ms");
    oge.classList.add("belir");
    gozlemci.observe(oge);
  });
});
