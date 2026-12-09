// sss soruları
const sorular = [
  {
    soru: "Şahıs şirketiyim, başvurabilir miyim?",
    cevap: "Evet. Şahıs şirketi, limited ve anonim şirketler başvurabilir. Vergi levhan ve kimlik bilgilerin yeterli."
  },
  {
    soru: "Para hesabıma ne zaman geçer?",
    cevap: "Başarılı işlemlerin tutarı, komisyon düşüldükten sonra ertesi iş günü banka hesabına aktarılır."
  },
  {
    soru: "Hangi kartlar kabul ediliyor?",
    cevap: "Visa, Mastercard ve Troy logolu banka ve kredi kartları. Kredi kartlarında 2, 3 ve 6 taksit yapılabilir."
  },
  {
    soru: "Müşterinin kart bilgilerini ben mi saklıyorum?",
    cevap: "Hayır. Kart bilgisi Vezne'nin ödeme sayfasında girilir, senin sistemine sadece işlem numarası ve kartın son 4 hanesi gelir."
  },
  {
    soru: "Sözleşmeyi istediğim zaman bitirebilir miyim?",
    cevap: "Evet. Taahhüt yok. Aylık ücretli paketlerde içinde bulunduğun ayın sonunda paketin kapanır."
  }
];

// soruları basıyor tıklayınca cevap açılıyor
function sorulariGoster() {
  const kutu = document.getElementById("sssListesi");

  sorular.forEach(function (madde, sira) {
    const buton = document.createElement("button");
    buton.type = "button";
    buton.className = "sss-soru";
    buton.textContent = madde.soru;
    buton.setAttribute("aria-expanded", "false");
    buton.setAttribute("aria-controls", "cevap" + sira);

    const cevap = document.createElement("div");
    cevap.id = "cevap" + sira;
    cevap.className = "sss-cevap";
    const ic = document.createElement("div");
    const yazi = document.createElement("p");
    yazi.textContent = madde.cevap;
    ic.appendChild(yazi);
    cevap.appendChild(ic);

    buton.addEventListener("click", function () {
      const acikMi = cevap.classList.toggle("acik");
      buton.setAttribute("aria-expanded", acikMi);
    });

    const kapsayici = document.createElement("div");
    kapsayici.className = "sss-madde";
    kapsayici.append(buton, cevap);
    kutu.appendChild(kapsayici);
  });
}

sorulariGoster();
