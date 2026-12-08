
/*
    PARKVISION - AKILLI OTOPARK YONETIMI
    Web Tasarimi ve Programlama I
    JavaScript dosyasi
*/

"use strict";

// 1. DEGISKENLER VE LOCAL STORAGE ANAHTARLARI

const SAYFA = document.body.dataset.page;
const ANAHTAR_ARACLAR = "parkvision_ek_araclar_v1";
const ANAHTAR_FAVORILER = "parkvision_favori_otoparklar_v1";
const ANAHTAR_TEMA = "parkvision_tema_v1";

let veriler = null;


// 2. LOCAL STORAGE: VERI OKUMA VE KAYDETME

function kayittanOku(anahtar, varsayilan) {
    try {
        const kayit = localStorage.getItem(anahtar);
        return kayit === null ? varsayilan : JSON.parse(kayit);
    } catch (hata) {
        console.warn("Tarayıcı verisi okunamadı:", hata);
        return varsayilan;
    }
}

function kaydet(anahtar, deger) {
    try {
        localStorage.setItem(anahtar, JSON.stringify(deger));
        return true;
    } catch (hata) {
        console.warn("Tarayıcı verisi kaydedilemedi:", hata);
        return false;
    }
}


// 3. YARDIMCI FONKSIYONLAR

function para(tutar) {
    return Number(tutar).toLocaleString("tr-TR", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }) + " TL";
}

function tarihYaz(tarih) {
    return new Date(tarih).toLocaleString("tr-TR");
}

function hucreOlustur(satir, bilgi) {
    const hucre = document.createElement("td");
    hucre.textContent = String(bilgi);
    satir.appendChild(hucre);
    return hucre;
}

function yuzde(otopark) {
    return Math.round(otopark.dolu / otopark.kapasite * 100);
}

function ekAraclar() {
    const sonuc = kayittanOku(ANAHTAR_ARACLAR, []);
    return Array.isArray(sonuc) ? sonuc : [];
}

function tumAraclar() {
    return [...veriler.araclar, ...ekAraclar()];
}


// 4. TEMA DEGISTIRME: DOM VE EVENT

function temayiUygula() {
    const koyu = kayittanOku(ANAHTAR_TEMA, false) === true;

    document.body.classList.toggle("theme-dark", koyu);

    const buton = document.getElementById("tema-btn");

    if (buton) {
        buton.textContent = koyu ? "☀ Açık tema" : "☾ Koyu tema";
        buton.setAttribute("aria-pressed", String(koyu));
    }
}

function temayiHazirla() {
    temayiUygula();

    document.getElementById("tema-btn").addEventListener("click", function () {
        const koyu = !document.body.classList.contains("theme-dark");

        if (!kaydet(ANAHTAR_TEMA, koyu)) {
            alert("Tema tercihi tarayıcıda saklanamadı.");
        }

        temayiUygula();
    });
}


// 5. DOLULUK GOSTERGESI OLUSTURMA

function ilerlemeEkle(hedef, oran) {
    const dis = document.createElement("div");
    dis.className = "progress";

    dis.setAttribute("role", "progressbar");
    dis.setAttribute("aria-valuemin", "0");
    dis.setAttribute("aria-valuemax", "100");
    dis.setAttribute("aria-valuenow", String(oran));

    const ic = document.createElement("div");
    ic.className = "progress-bar";
    ic.style.width = oran + "%";

    dis.appendChild(ic);
    hedef.appendChild(dis);
}


// 6. ANA SAYFA: ISTATISTIKLER

function anaSayfaHazirla() {
    document.getElementById("stat-otopark").textContent =
        veriler.otoparklar.length;

    document.getElementById("stat-alan").textContent =
        veriler.otoparklar.reduce(
            (toplam, x) => toplam + x.kapasite, 0
        );

    document.getElementById("stat-arac").textContent =
        tumAraclar().length;

    document.getElementById("stat-gelir").textContent =
        para(veriler.odemeler.reduce(
            (toplam, x) => toplam + x.tutar, 0
        ));

    const hedef = document.getElementById("anasayfa-otopark");
    hedef.textContent = "";

    for (const park of veriler.otoparklar.slice(0, 5)) {
        const kutu = document.createElement("div");
        kutu.className = "mini-lot";

        const baslik = document.createElement("div");
        baslik.className = "mini-lot-head";

        const ad = document.createElement("span");
        ad.textContent = park.ad;

        const oran = document.createElement("strong");
        oran.textContent = "%" + yuzde(park);

        baslik.append(ad, oran);
        kutu.appendChild(baslik);

        ilerlemeEkle(kutu, yuzde(park));
        hedef.appendChild(kutu);
    }
}


// 7. OTOPARKLAR: ARAMA, FILTRELEME VE FAVORILER

function otoparkSayfasiHazirla() {
    const ara = document.getElementById("otopark-ara");
    const ilce = document.getElementById("ilce-filtre");
    const bos = document.getElementById("bos-filtre");
    const kartlar = document.getElementById("otopark-kartlar");
    const tablo = document.getElementById("otopark-tablo");
    const sayac = document.getElementById("otopark-sayac");
    const mesaj = document.getElementById("otopark-mesaj");

    const ilceler = [...new Set(
        veriler.otoparklar.map(x => x.ilce)
    )].sort((a, b) => a.localeCompare(b, "tr"));

    for (const ad of ilceler) {
        const secenek = document.createElement("option");
        secenek.value = ad;
        secenek.textContent = ad;
        ilce.appendChild(secenek);
    }

    function listele() {
        const kelime = ara.value.trim().toLocaleLowerCase("tr-TR");
        const favoriler = kayittanOku(ANAHTAR_FAVORILER, []);

        const sonuc = veriler.otoparklar.filter(function (park) {
            const metin = (
                park.ad + " " + park.ilce + " " + park.bolge
            ).toLocaleLowerCase("tr-TR");

            return metin.includes(kelime) &&
                (!ilce.value || park.ilce === ilce.value) &&
                (
                    bos.value === "tumu" ||
                    (bos.value === "bos" && park.kapasite > park.dolu) ||
                    (
                        bos.value === "favori" &&
                        Array.isArray(favoriler) &&
                        favoriler.includes(park.id)
                    )
                );
        });

        kartlar.textContent = "";
        tablo.textContent = "";

        sayac.textContent = sonuc.length + " otopark listeleniyor";

        if (sonuc.length === 0) {
            const bosMesaj = document.createElement("p");
            bosMesaj.className = "empty-state";
            bosMesaj.textContent =
                "Arama kriterlerine uygun otopark bulunamadı.";

            kartlar.appendChild(bosMesaj);
        }

        for (const park of sonuc) {
            const kart = document.createElement("article");
            kart.className = "lot-card";

            const ust = document.createElement("div");
            ust.className = "lot-card-top";

            const adAlani = document.createElement("div");

            const h3 = document.createElement("h3");
            h3.textContent = park.ad;

            const konum = document.createElement("p");
            konum.className = "lot-location";
            konum.textContent = park.ilce + " / " + park.bolge;

            adAlani.append(h3, konum);

            const oran = document.createElement("span");
            oran.className = "occupancy";
            oran.textContent = "%" + yuzde(park) + " dolu";

            ust.append(adAlani, oran);
            kart.appendChild(ust);

            ilerlemeEkle(kart, yuzde(park));

            const alt = document.createElement("div");
            alt.className = "lot-footer";

            const aciklama = document.createElement("span");
            aciklama.textContent =
                (park.kapasite - park.dolu) +
                " boş / " +
                park.kapasite +
                " alan • " +
                para(park.saatlikUcret) +
                "/saat";

            const favori = document.createElement("button");
            favori.type = "button";
            favori.className = "favorite-button";

            const secili =
                Array.isArray(favoriler) &&
                favoriler.includes(park.id);

            favori.textContent =
                secili ? "★ Favoride" : "☆ Favorile";

            favori.setAttribute("aria-pressed", String(secili));

            favori.setAttribute(
                "aria-label",
                park.ad +
                (secili ? " favorilerden çıkar" : " favorilere ekle")
            );

            favori.addEventListener("click", function () {
                const guncel = kayittanOku(ANAHTAR_FAVORILER, []);
                const temiz = Array.isArray(guncel) ? guncel : [];

                const sonraki = temiz.includes(park.id)
                    ? temiz.filter(id => id !== park.id)
                    : [...temiz, park.id];

                mesaj.textContent = kaydet(
                    ANAHTAR_FAVORILER,
                    sonraki
                )
                    ? "Favori tercihiniz kaydedildi."
                    : "Favori tercihi kaydedilemedi.";

                listele();
            });

            alt.append(aciklama, favori);
            kart.appendChild(alt);
            kartlar.appendChild(kart);

            const satir = document.createElement("tr");

            [
                park.ad,
                park.ilce,
                park.kapasite,
                park.dolu,
                park.kapasite - park.dolu,
                para(park.saatlikUcret)
            ].forEach(x => hucreOlustur(satir, x));

            tablo.appendChild(satir);
        }
    }

    ara.addEventListener("input", listele);
    ilce.addEventListener("change", listele);
    bos.addEventListener("change", listele);

    listele();
}


// 8. ARACLAR: LISTELEME, EKLEME, SILME VE FORM DOGRULAMA

function aracSayfasiHazirla() {
    const form = document.getElementById("arac-formu");
    const tablo = document.getElementById("arac-tablo");
    const mesaj = document.getElementById("arac-mesaj");
    const ara = document.getElementById("arac-ara");
    const sayac = document.getElementById("arac-sayac");

    function listele() {
        const kelime = ara.value.trim().toLocaleLowerCase("tr-TR");

        const araclar = tumAraclar().filter(a =>
            (
                a.plaka + " " + a.marka + " " + a.model
            ).toLocaleLowerCase("tr-TR").includes(kelime)
        );

        sayac.textContent = araclar.length + " araç";
        tablo.textContent = "";

        if (araclar.length === 0) {
            const satir = document.createElement("tr");
            const hucre = hucreOlustur(satir, "Araç bulunamadı.");
            hucre.colSpan = 6;
            tablo.appendChild(satir);
        }

        for (const arac of araclar) {
            const satir = document.createElement("tr");

            [
                arac.id,
                arac.kullaniciId,
                arac.plaka,
                arac.marka,
                arac.model
            ].forEach(x => hucreOlustur(satir, x));

            const islem = document.createElement("td");
            const eklenen = ekAraclar().some(a => a.id === arac.id);

            if (eklenen) {
                const sil = document.createElement("button");
                sil.className = "small-button";
                sil.type = "button";
                sil.textContent = "Sil";

                sil.setAttribute(
                    "aria-label",
                    arac.plaka + " demo aracını sil"
                );

                sil.addEventListener("click", function () {
                    const kalanAraclar = ekAraclar().filter(
                        a => a.id !== arac.id
                    );

                    if (kaydet(ANAHTAR_ARACLAR, kalanAraclar)) {
                        mesaj.textContent = "Demo araç kaydı silindi.";
                        listele();
                    } else {
                        mesaj.textContent =
                            "Silme işlemi kaydedilemedi.";
                    }
                });

                islem.appendChild(sil);
            } else {
                const etiket = document.createElement("span");
                etiket.className = "tag";
                etiket.textContent = "Örnek veri";
                islem.appendChild(etiket);
            }

            satir.appendChild(islem);
            tablo.appendChild(satir);
        }
    }

    form.addEventListener("submit", function (event) {
        event.preventDefault();

        const kullaniciId = Number(
            document.getElementById("kullanici-id").value
        );

        const plaka = document.getElementById("plaka")
            .value.trim()
            .toLocaleUpperCase("tr-TR")
            .replace(/\s+/g, " ");

        const marka = document.getElementById("marka").value.trim();
        const model = document.getElementById("model").value.trim();

        if (
            !Number.isInteger(kullaniciId) ||
            kullaniciId < 1 ||
            !plaka ||
            !marka ||
            !model
        ) {
            mesaj.textContent =
                "Lütfen bütün alanları doğru doldurun.";
            return;
        }

        if (!/^[0-9]{2}\s?[A-ZÇĞİÖŞÜ]{1,3}\s?[0-9]{2,4}$/.test(plaka)) {
            mesaj.textContent =
                "Plaka biçimini kontrol edin. Örnek: 34 ABC 999";
            return;
        }

        const plakaVar = tumAraclar().some(
            a => a.plaka.replace(/\s/g, "") === plaka.replace(/\s/g, "")
        );

        if (plakaVar) {
            mesaj.textContent = "Bu plakaya ait araç zaten mevcut.";
            return;
        }

        const tumu = tumAraclar();
        const id = Math.max(0, ...tumu.map(a => a.id)) + 1;

        const yeni = {
            id,
            kullaniciId,
            plaka,
            marka,
            model
        };

        if (!kaydet(ANAHTAR_ARACLAR, [...ekAraclar(), yeni])) {
            mesaj.textContent =
                "Tarayıcı kaydı başarısız. Depolama iznini kontrol edin.";
            return;
        }

        form.reset();

        mesaj.textContent =
            "Araç eklendi! Sayfayı yenileseniz de bu tarayıcıda kalır.";

        listele();
    });

    document.getElementById("demo-sifirla").addEventListener(
        "click",
        function () {
            if (kaydet(ANAHTAR_ARACLAR, [])) {
                mesaj.textContent =
                    "Eklediğiniz demo araçları temizlendi. Örnek veriler korundu.";
                listele();
            } else {
                mesaj.textContent =
                    "Tarayıcı kayıtları temizlenemedi.";
            }
        }
    );

    ara.addEventListener("input", listele);

    listele();
}


// 9. ODEME: UCRET HESAPLAMA VE RAPORLAR

function ucretHesapla(dakika, saatlikUcret) {
    return Math.ceil(dakika / 60) * saatlikUcret;
}

function odemeSayfasiHazirla() {
    const secim = document.getElementById("ucret-otopark");
    const sonuc = document.getElementById("ucret-sonucu");

    for (const park of veriler.otoparklar) {
        const secenek = document.createElement("option");
        secenek.value = park.id;

        secenek.textContent =
            park.ad + " (" + para(park.saatlikUcret) + "/saat)";

        secim.appendChild(secenek);
    }

    document.getElementById("ucret-formu").addEventListener(
        "submit",
        function (event) {
            event.preventDefault();

            const dakika = Number(
                document.getElementById("park-suresi").value
            );

            const park = veriler.otoparklar.find(
                x => x.id === Number(secim.value)
            );

            if (
                !park ||
                !Number.isSafeInteger(dakika) ||
                dakika < 1 ||
                dakika > 525600
            ) {
                sonuc.textContent =
                    "Lütfen otopark seçin ve 1–525600 arasında geçerli dakika girin.";
                return;
            }

            const saat = Math.ceil(dakika / 60);

            sonuc.textContent =
                "Ücretlendirilen süre: " +
                saat +
                " saat • Ödenecek tutar: " +
                para(ucretHesapla(dakika, park.saatlikUcret));
        }
    );

    const toplam = veriler.odemeler.reduce(
        (t, o) => t + o.tutar,
        0
    );

    document.getElementById("toplam-gelir").textContent = para(toplam);

    document.getElementById("odeme-sayac").textContent =
        veriler.odemeler.length + " adet örnek ödeme kaydı";

    const gelirler = veriler.otoparklar.map(park => ({
        park,
        toplam: veriler.odemeler
            .filter(o => o.otoparkId === park.id)
            .reduce((t, o) => t + o.tutar, 0)
    })).sort((a, b) => b.toplam - a.toplam);

    const enYuksek = Math.max(
        1,
        ...gelirler.map(x => x.toplam)
    );

    const grafik = document.getElementById("gelir-grafik");
    grafik.textContent = "";

    for (const kayit of gelirler) {
        const satir = document.createElement("div");
        satir.className = "revenue-row";

        const ad = document.createElement("span");
        ad.textContent = kayit.park.ad;

        const sayi = document.createElement("strong");
        sayi.textContent = para(kayit.toplam);

        satir.appendChild(ad);

        ilerlemeEkle(
            satir,
            Math.round(kayit.toplam / enYuksek * 100)
        );

        satir.appendChild(sayi);
        grafik.appendChild(satir);
    }

    const tablo = document.getElementById("odeme-tablo");

    for (const odeme of [...veriler.odemeler].sort(
        (a, b) => b.id - a.id
    )) {
        const satir = document.createElement("tr");

        const park = veriler.otoparklar.find(
            x => x.id === odeme.otoparkId
        );

        [
            odeme.id,
            odeme.oturumId,
            park ? park.ad : "Bilinmiyor",
            para(odeme.tutar),
            tarihYaz(odeme.tarih),
            odeme.yontem
        ].forEach(x => hucreOlustur(satir, x));

        tablo.appendChild(satir);
    }
}


// 10. FETCH API: JSON VERISINI YUKLEME VE HATA KONTROLU

async function baslat() {
    temayiHazirla();

    try {
        const cevap = await fetch("./data.json", {
            cache: "no-store"
        });

        if (!cevap.ok) {
            throw new Error("HTTP " + cevap.status);
        }

        veriler = await cevap.json();

        if (
            !Array.isArray(veriler.otoparklar) ||
            !Array.isArray(veriler.araclar) ||
            !Array.isArray(veriler.odemeler)
        ) {
            throw new Error("JSON veri biçimi hatalı");
        }

        if (SAYFA === "anasayfa") {
            anaSayfaHazirla();
        } else if (SAYFA === "otoparklar") {
            otoparkSayfasiHazirla();
        } else if (SAYFA === "araclar") {
            aracSayfasiHazirla();
        } else if (SAYFA === "odemeler") {
            odemeSayfasiHazirla();
        }

    } catch (hata) {
        console.error("JSON yükleme hatası:", hata);

        const mesaj = document.getElementById("veri-hatasi");

        if (mesaj) {
            mesaj.hidden = false;
            mesaj.textContent =
                "Veriler yüklenemedi. Projeyi dosyaya çift tıklayarak değil, " +
                "VS Code Live Server veya yerel HTTP sunucusu üzerinden açın. (" +
                hata.message + ")";
        }
    }
}

baslat();
