PARKVISION - WEB TASARIMI VE PROGRAMLAMA I PROJESI
===================================================

1) ZIP dosyasini sag tik > Tumunu Ayikla ile cikarin.
2) VS Code > File > Open Folder > ParkVision_Web_Proje klasorunu secin.
3) ONEMLI: data.json Fetch API ile yuklenir. index.html dosyasina cift tiklamak bazi tarayicilarda Fetch'i engeller.
4) Kolay yol: VS Code Extensions > "Live Server" eklentisini kurun (Ritwick Dey). index.html'e sag tik > Open with Live Server.
5) Alternatif: VS Code Terminal > New Terminal acin, proje klasorundayken su komutu yazin:
   py -m http.server 5500
   Ardindan tarayicida http://localhost:5500/index.html adresini acin.
   Python kurulu degilse Live Server yolunu kullanin.
6) Ust menuden 4 sayfa arasinda gezin. Otopark arama, ilce filtresi, favoriler, arac ekleme/silme ve ucret hesaplamayi deneyin.
7) Tema, favoriler ve eklenen araclar Local Storage ile sadece tarayicida saklanir.

DOSYALAR
--------
index.html       : Ana sayfa, genel istatistikler
otoparklar.html  : Otopark kartlari, filtre, favori, tablo
araclar.html    : Arac listesi, form dogrulama, Local Storage
odemeler.html   : Ucret hesaplama, gelir grafigi, odeme tablosu
style.css       : Harici CSS, Flexbox, Grid, responsive medya sorgulari
script.js       : JavaScript, DOM, events, array/object, for, function, Fetch, Local Storage
data.json       : Ornek proje verileri
images/parking.svg : Orijinal SVG illusturasyon
media/parkvision-tanitim.mp4 : Sessiz, 3 asamali kisa tanitim videosu

ONEMLI: Bu bir ders demosudur. Canli MySQL baglantisi YOKTUR. data.json verileri ornek/temsili olup MySQL'in birebir otomatik yedegi degildir. Arac eklemek MySQL'e yazmaz. Gercek MySQL baglantisi icin ayri bir PHP/Node.js backend ve API gerekir. MySQL parolasini JS/HTML veya GitHub'a koymayin.

GITHUB TESLIMI
--------------
1) GitHub.com'da yeni public veya hocanizin kabul ettigi erisimde repository acin: parkvision-web
2) VS Code > Terminal > New Terminal:
   git init
   git add .
   git commit -m "ParkVision temel web uygulamasi"
   git branch -M main
   git remote add origin https://github.com/KULLANICI_ADINIZ/parkvision-web.git
   git push -u origin main
3) Git kullanici ayari eksikse git config --global user.name "Ad Soyad" ve git config --global user.email "eposta" komutlari gerekir.
4) GitHub sayfasindaki repository baglantisini teslim edin. Kodlarda sifre/API key bulunmamali.
5) Git'in kurulu oldugunu git --version ile kontrol edin.
6) Hocanin onerdigi gibi sonraki degisikliklerde farkli commit mesajlari kullanin.

TEST LISTESI
------------
[ ] 4 HTML sayfasi menuden aciliyor
[ ] CSS responsive: tarayiciyi daraltinca tasma yok
[ ] Otopark ara ve ilce filtresi calisiyor
[ ] Favori secip F5 yapinca secim korunuyor
[ ] Arac ekleyip F5 yapinca yeni arac korunuyor
[ ] Ayni plaka ikinci kez eklenemiyor
[ ] 90 dakika ve 50 TL/saat ile 100 TL sonucu aliniyor (Kadikoy Merkez)
[ ] Tema degistirilip F5 yapinca korundugu goruluyor
[ ] F12 > Console'da kirmizi JS hatasi yok
[ ] ZIP ve GitHub baglantisi hazir

DERS SUNUMUNDA ANLATIM
----------------------
HTML semantik etiketlerle dort sayfa kuruldu. CSS Flexbox/Grid ve media query kullanildi. JavaScript ile DOM/event, form dogrulama, fonksiyon, dongu, array/object kullanildi. JSON verileri Fetch API ile okundu. Local Storage ile demo araclar, favoriler ve tema korunuyor. SQL projesi ayri ve bagimsiz.
