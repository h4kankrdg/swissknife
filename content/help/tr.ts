import type { HelpText } from '@/lib/tool-help'

/** Turkish. See en.ts. */
const help: Record<string, HelpText> = {
  'json-formatter': {
    title: 'JSON Düzenleme ve Doğrulama, Ücretsiz Online',
    steps: [
      'JSON’unuzu kutuya yapıştırın.',
      'Kolay okumak için JSON’u düzenle, olabildiğince küçültmek için JSON’u sıkıştır seçeneğini kullanın.',
      'Sonucu kopyalayın. JSON’da hata varsa hata mesajı onu bulmanıza yardımcı olur.',
    ],
    faq: [
      ['Özel JSON verilerini yapıştırmak güvenli mi?', 'JSON’unuz tarayıcınızda kontrol edilir ve düzenlenir. Hiçbir zaman bir sunucuya gönderilmez.'],
      ['Uzun bir sayı neden değişti?', 'Tarayıcılar çok büyük veya çok hassas sayıların hepsini tam olarak saklayamaz. Araç sizi uyarır ve sayının eski ve yeni hâlini gösterir. Böyle bir sayının değişmemesi için onu tırnak içine alarak metin olarak saklayın.'],
      ['Bir anahtar iki kez kullanılırsa ne olur?', 'Aynı nesnedeki yalnızca son değer korunur. Araç tekrarlanan anahtarları gösterir, böylece veri kaybı olup olmadığını kontrol edebilirsiniz.'],
    ],
  },
  'uuid-generator': {
    title: 'UUID Oluşturucu: Tek Seferde 100 UUID’ye Kadar',
    steps: ['Kaç UUID gerektiğini 1 ile 100 arasında girin.', 'UUID oluştur düğmesine basın.', 'Listenin tamamını kopyalayın. Her UUID ayrı satırdadır.'],
    faq: [
      ['Hangi UUID sürümü oluşturuluyor?', 'Rastgele verilerden oluşan 4. sürüm. İçinde saat veya cihazınızla ilgili bilgi bulunmaz.'],
      ['İki UUID aynı olabilir mi?', 'Teoride evet. Ancak 4. sürümde 122 rastgele bit olduğu için tekrar etmesi son derece düşük bir ihtimaldir.'],
      ['UUID’yi parola olarak kullanabilir miyim?', 'Kullanmamanız daha iyi olur. UUID’ler bir şeyleri tanımlamak içindir ve sık sık adreslerde ve kayıtlarda yer alır. Parola için Parola Oluşturucu’yu kullanın.'],
    ],
  },
  'sha256-hash': {
    title: 'Online SHA-256 Hash Oluşturucu: Metinden Hash',
    steps: ['Metninizi yazın veya yapıştırın.', 'SHA-256 oluştur düğmesine basın.', 'Her zaman 64 karakter olan özeti (hash) kopyalayın.'],
    faq: [
      ['SHA-256 özeti tekrar metne çevrilebilir mi?', 'Özeti geri çevirmenin bir yolu yoktur. Ancak kısa veya yaygın metinler, birçok tahminin özetiyle karşılaştırılarak bulunabilir. Bu yüzden özet, böyle metinleri gizlemez.'],
      ['Özet neden beklediğimden farklı?', 'Boşluklar ve satır sonları dahil her karakter önemlidir. Tek bir değişiklik bile tamamen farklı bir özet oluşturur. Bu araç metni UTF-8 olarak okur.'],
      ['Parola saklamak veya dosya kontrol etmek için kullanabilir miyim?', 'Hayır. Parolalar için Argon2 veya bcrypt gibi bu iş için tasarlanmış, daha yavaş bir yöntem gerekir. Araç dosyaların da özetini almaz, yalnızca metinlerle çalışır.'],
    ],
  },
  'text-case-converter': {
    title: 'Büyük Küçük Harf Çevirme, camelCase ve Fazlası',
    steps: ['Metninizi yazın veya yapıştırın.', 'Büyük harf, cümle düzeni veya snake_case gibi bir biçim seçin.', 'Metni dönüştür düğmesine basın ve sonucu kopyalayın.'],
    faq: [
      ['Hangi biçimleri seçebilirim?', 'Normal yazılar için cümle düzeni, her kelimenin ilk harfi büyük, tümü büyük ve tümü küçük harf; kod için camelCase, kebab-case ve snake_case.'],
      ['Kod biçimleri nerelerde kullanılır?', 'JavaScript adlarında genellikle camelCase, Python ve veritabanlarında snake_case, web adreslerinde ve CSS’te kebab-case kullanılır.'],
      ['Türkçedeki i ve ı kurallarına uyuyor mu?', 'Hayır. Araç, i harfini I yapan genel kuralı kullanır. Türkçede i harfinin büyüğü İ olduğu için Türkçe metinlerde bu harfleri kontrol edin.'],
    ],
  },
  'image-compressor': {
    title: 'Fotoğraf Küçültme ve Sıkıştırma, Yükleme Yok',
    steps: [
      'En fazla 50 MB boyutunda bir JPEG, PNG veya WebP görseli seçin.',
      'JPEG veya WebP’yi seçip kaliteyi ayarlayın. İsterseniz uzun kenarın piksel boyutunu da girin.',
      'Görseli sıkıştır düğmesine basın, boyutları karşılaştırın ve sonucu indirin.',
    ],
    faq: [
      ['Bir fotoğrafın boyutunu nasıl çok düşürebilirim?', 'En büyük boyutu girin. Telefon fotoğrafları çoğu zaman bir site veya e-posta için gerekenden çok daha büyüktür. Bu yüzden piksel sayısını azaltmak, genellikle kaliteyi düşürmekten daha çok işe yarar. 1920 pikselle başlayabilirsiniz.'],
      ['JPEG mi, WebP mi seçmeliyim?', 'WebP dosyaları çoğunlukla daha küçüktür ve saydam olabilir. JPEG, eski programlar dahil neredeyse her yerde açılır ama saydam alanları beyaz yapar.'],
      ['Fotoğrafın konumunu siliyor mu?', 'Evet. Yeni dosya yalnızca görüntüden oluşturulur, konum gibi bilgiler kopyalanmaz. Bunları kaliteyi değiştirmeden silmek için Meta Veri Görüntüleyici ve Temizleyici’yi kullanın.'],
    ],
  },
  'pdf-merger': {
    title: 'PDF Birleştirme: Ücretsiz ve Dosya Yüklemeden',
    steps: ['Toplam boyutu en fazla 200 MB olan en fazla 50 PDF seçin veya bırakın.', 'Okları kullanarak sıralayın.', 'PDF’leri birleştir düğmesine basın ve yeni dosyayı indirin.'],
    faq: [
      ['PDF’lerim yükleniyor mu?', 'Hayır. PDF’ler tarayıcınızda birleştirilir ve cihazınızdan çıkmaz. Sözleşme, fatura ve ödevler için kullanışlıdır.'],
      ['Birleştirince kalite düşer mi?', 'Hayır. Sayfalar olduğu gibi kopyalanır, metinlerin ve resimlerin kalitesi değişmez. Yer imleri ve bazı form özellikleri kopyalanmayabilir.'],
      ['PDF’mi neden ekleyemiyorum?', 'Dosya bozuk veya parola korumalı olabilir. Parolayı biliyorsanız PDF programınızda parolasız bir kopya kaydedip onu ekleyin.'],
    ],
  },
  'qr-generator': {
    title: 'Ücretsiz QR Kod Oluşturma: Süresiz, PNG ve SVG',
    steps: ['Bir bağlantı veya herhangi bir metin yazın ya da yapıştırın.', 'Hata düzeltme düzeyini seçip QR kod oluştur düğmesine basın.', 'Kodu telefonunuzla deneyin, sonra PNG veya SVG olarak indirin.'],
    faq: [
      ['Bu QR kodların süresi doluyor mu?', 'Hayır. Metniniz veya bağlantınız kodun içindedir ve sitemizden geçmez. Bağlantı yalnızca açtığı sayfa silinir veya taşınırsa çalışmaz.'],
      ['PNG mi, SVG mi indirmeliyim?', 'Baskı için SVG’yi seçin, çünkü her boyutta net kalır. PNG neredeyse her yerde açılır ve genişliği 2048 piksele kadar olabilir.'],
      ['Hangi hata düzeltme düzeyini seçmeliyim?', 'Kod çizilebilecek veya kısmen kapanabilecekse, örneğin bir etikette kullanılacaksa yüksek bir düzey seçin. Düşük düzeyde kod daha sade olur ve küçük boyutta daha kolay okunur.'],
    ],
  },
  'pdf-splitter': {
    title: 'PDF Bölme ve Sayfa Ayırma, Ücretsiz',
    steps: ['En fazla 200 MB boyutunda bir PDF seçin.', 'Korumak istediğiniz sayfaları 1-3, 5, 8- gibi yazın.', 'Yeni PDF oluştur düğmesine basıp dosyayı indirin. Orijinal dosyanız değişmez.'],
    faq: [
      ['PDF’den nasıl sayfa silebilirim?', 'Silmek istediğiniz sayfa dışındaki tüm sayfaları yazın. Örneğin 10 sayfalık bir PDF’den 4. sayfayı silmek için 1-3, 5-10 yazın.'],
      ['Sayfaların sırasını değiştirebilir miyim?', 'Evet. Sayfalar yazdığınız sırada yer alır. Örneğin 3, 1-2 yazarsanız 3. sayfa başa gelir.'],
      ['Her sayfayı ayrı dosya olarak kaydediyor mu?', 'Hayır. Seçtiğiniz tüm sayfalar yeni ve tek bir PDF’de yer alır. Birkaç dosya oluşturmak için aracı her dosya için ayrı kullanın.'],
    ],
  },
  'images-to-pdf': {
    title: 'JPG’den PDF’ye Çevirme: Fotoğraftan PDF Yapma',
    steps: ['Toplam boyutu en fazla 200 MB olan en fazla 50 JPEG, PNG veya WebP görseli ekleyin.', 'Görselleri sıralayın ve A4, ABD Letter veya her görselle aynı boyutu seçin.', 'PDF oluştur düğmesine basıp dosyayı indirin.'],
    faq: [
      ['Birden fazla fotoğrafı tek PDF yapabilir miyim?', 'Evet. Her fotoğraf, seçtiğiniz sırayla ayrı bir sayfada yer alır. Ödevler, fişler ve taranmış belgeler için kullanışlıdır.'],
      ['Fotoğraflarım kırpılır mı?', 'Hayır. Fotoğrafın tamamı görünür ve esnetilmez. A4 ve ABD Letter’da geniş fotoğraflar için yatay sayfa kullanılır.'],
      ['iPhone’daki HEIC fotoğrafları ekleyebilir miyim?', 'Henüz değil. Önce fotoğrafları JPEG olarak kaydedin veya dışa aktarın, sonra buraya ekleyin.'],
    ],
  },
  'audio-cutter': {
    title: 'Online MP3 ve Ses Kesme, Videodan Ses Alma',
    steps: ['En fazla 15 dakikalık ve 200 MB boyutunda bir ses veya video dosyası seçin.', 'Başlangıç ve bitiş sürelerini yazın veya oynatıcının konumunu kullanın.', 'Sesi kes düğmesine basın, kesiti dinleyin ve indirin.'],
    faq: [
      ['Kesit neden WAV dosyası oluyor?', 'WAV, açılan sesi yeniden sıkıştırmadan saklar. Genellikle MP3’ten büyüktür ama çoğu ses programında açılır.'],
      ['Videonun sesini kaydedebilir miyim?', 'Evet. Bir video seçtiğinizde yalnızca sesi kullanılır. Daha uzun videolar veya daha küçük dosyalar için Video Dönüştürücü’deki Yalnızca ses seçeneğini deneyin.'],
      ['Zil sesi yapabilir miyim?', 'İstediğiniz bölümü kesebilirsiniz ama telefonunuz başka bir biçim isteyebilir. Örneğin iPhone zil seslerinde WAV kullanılmaz.'],
    ],
  },
  'screen-recorder': {
    title: 'Ücretsiz Online Ekran Kaydı: Programsız, Filigransız',
    steps: [
      'Sesinizi de kaydetmek istiyorsanız mikrofon seçeneğini açın.',
      'Kaydı başlat düğmesine basın, sonra bir ekran, pencere veya sekme seçin.',
      'Kaydı durdur düğmesine basın ve sayfadan ayrılmadan önce videoyu indirin.',
    ],
    faq: [
      ['Bilgisayarın sesini kaydedebilir miyim?', 'Bu; tarayıcınıza, sisteminize ve neyi kaydettiğinize bağlıdır. Tarayıcınız sesi paylaşabiliyorsa kaydedeceğiniz şeyi seçerken bu seçeneği görürsünüz. Genellikle en iyi sonucu sekme kaydı verir.'],
      ['Telefonda çalışır mı?', 'Çoğu telefon tarayıcısı ekranı kaydedemediği için genellikle çalışmaz. Birçok telefonun kendi ekran kaydedicisi vardır.'],
      ['Kaydı MP4’e nasıl çevirebilirim?', 'Birçok tarayıcı kayıtları WebM olarak kaydeder. Kaydı Video Dönüştürücü’de açıp MP4’ü seçin.'],
    ],
  },
  'csv-json-converter': {
    title: 'CSV JSON Dönüştürücü: İki Yönlü ve Ücretsiz',
    steps: ['CSV’den JSON’a veya JSON’dan CSV’ye seçeneğini belirleyip verinizi yapıştırın.', 'Ayırıcıyı seçin. Veriniz CSV ise araç ayırıcıyı sizin için bulabilir.', 'Veriyi dönüştürün, varsa notları okuyun, sonra sonucu kopyalayın veya indirin.'],
    faq: [
      ['Excel neden her şeyi tek sütunda gösteriyor?', 'Excel sürümünüz noktalı virgül bekliyor olabilir. Bu, Türkiye’de ve Avrupa’nın büyük bölümünde yaygındır. Ayırıcı olarak noktalı virgülü seçip yeniden dönüştürün.'],
      ['007 gibi sayılar sıfırlarını kaybeder mi?', 'CSV’den JSON’a dönüştürürken kaybetmez, çünkü tüm değerler metin olarak kalır. Ancak bir CSV dosyasını doğrudan Excel’de açarsanız sıfırlar silinebilir. Bunun yerine o sütunu metin olarak içe aktarın.'],
      ['JSON içindeki listelere ne olur?', 'Bir CSV hücresi liste içeremez. Bu yüzden listeler ve iç içe nesneler hücreye JSON metni olarak yazılır. Araç bunu size bildirir.'],
    ],
  },
  'word-counter': {
    title: 'Kelime ve Karakter Sayma, Okuma Süresi Hesaplama',
    steps: ['Metninizi yazın veya yapıştırın.', 'Yazarken kelime, karakter, cümle ve paragraf sayılarını takip edin.', 'Baştan başlamak için Sıfırla düğmesine basın.'],
    faq: [
      ['Boşluklar karakter olarak sayılıyor mu?', 'Hem boşluklu hem boşluksuz karakter sayısını görürsünüz. Okulunuzun, sitenin veya uygulamanın hangisini kullandığını kontrol edin.'],
      ['Okuma süresi nasıl hesaplanıyor?', 'Dakikada 200 kelime okuduğunuz varsayılır. Zor metinleri ve sesli okumak genellikle daha uzun sürer.'],
      ['Cümle sayısı neden tahminî?', 'Nokta her zaman cümleyi bitirmez. “Dr.” gibi kısaltmalar cümle sonu olarak sayılabilir.'],
    ],
  },
  'password-generator': {
    title: 'Güçlü Şifre Oluşturma: Rastgele, Ücretsiz, Güvenli',
    steps: ['8 ile 128 karakter arasında bir uzunluk seçin.', 'Karakter türlerini seçin. İsterseniz O ve 0 gibi birbirine benzeyen karakterleri çıkarın.', 'Parola oluştur düğmesine basın, parolayı kopyalayın ve bir parola yöneticisine kaydedin.'],
    faq: [
      ['Şifremi kaydediyor musunuz?', 'Hayır. Şifreniz, cihazınızda tarayıcınızın güvenli rastgele sayı üretecisiyle oluşturulur. Bize hiçbir zaman ulaşmaz.'],
      ['Bir şifre ne kadar uzun olmalı?', 'Parola yöneticisi kullanıyorsanız 16 veya daha fazla karakter iyi bir seçimdir. Şifreyi uzatmak, genellikle bir iki sembol eklemekten daha çok işe yarar.'],
      ['Bit sayısı ne anlama geliyor?', 'Şifreyi tahmin etmenin ne kadar zor olduğunu gösteren bir tahmindir. Her ek bit, olası şifrelerin sayısını iki katına çıkarır.'],
    ],
  },
  'unit-converter': {
    title: 'Birim Çevirme: Uzunluk, Ağırlık, Sıcaklık ve Fazlası',
    steps: ['Uzunluk, ağırlık veya sıcaklık gibi bir tür seçin.', 'Miktarı yazın, sonra kaynak ve hedef birimi seçin.', 'Sonuç siz yazdıkça görünür. Ters yönde çevirmek için Değiştir düğmesine basın.'],
    faq: [
      ['Neleri çevirebilirim?', 'Uzunluk, ağırlık, sıcaklık, hacim, alan, hız, süre ve veri boyutunu. Örneğin santimetreyi inçe, libreyi kilograma veya santigratı fahrenhayta çevirebilirsiniz.'],
      ['ABD ve İngiliz galonu neden farklı?', 'Boyutları farklıdır. ABD galonu yaklaşık 3,79 litre, İngiliz galonu ise yaklaşık 4,55 litredir. Tarifte veya kılavuzda hangisinin kullanıldığını kontrol edin.'],
      ['MB ile MiB arasındaki fark nedir?', 'Burada 1 megabayt (MB) 1.000.000 bayt, 1 mebibayt (MiB) ise 1.048.576 bayttır. Bu yüzden bir disk, ikinci yöntemi kullanan bilgisayarda daha küçük görünebilir.'],
    ],
  },
  'fancy-text-generator': {
    title: 'Şekilli Yazı ve Süslü Nick: Kopyalanabilir 104 Stil',
    steps: ['En fazla 500 karakter yazın.', 'Stillere göz atın veya Harfler ya da Süslü gibi bir tür seçin.', 'Beğendiğiniz stili kopyalayıp profilinize, gönderinize veya oyuna yapıştırın.'],
    faq: [
      ['Instagram, TikTok veya Discord’da kullanabilir miyim?', 'Çoğunlukla evet. Stiller özel karakterlerden oluştuğu için normal metin gibi yapıştırılır. Bazı uygulamalar, özellikle kullanıcı adlarında belirli karakterleri engeller veya değiştirir.'],
      ['Bazı harfler neden kutu olarak görünüyor?', 'Kullandığınız cihaz veya uygulama o karakteri gösteremiyor. Başka bir stil deneyin ve nasıl göründüğünü başka birinin telefonunda da kontrol edin.'],
      ['Türkçe harfler çalışıyor mu?', 'Evet. ğ, ş ve ü gibi harflerin işaretleri birçok stilde korunur. Bir stilde bulunmayan harfler olduğu gibi kalır.'],
    ],
  },
  'background-remover': {
    title: 'Fotoğraf Arka Plan Silme: Ücretsiz, Yükleme Yok',
    steps: [
      'En fazla 50 MB boyutunda bir JPEG, PNG veya WebP fotoğraf seçin. Yapay zekâ modeli hemen inmeye başlayabilir.',
      'Arka planı kaldır düğmesine basın.',
      'Arka planı saydam bırakın veya bir renk seçin, sonra PNG’yi indirin.',
    ],
    faq: [
      ['Fotoğrafım yükleniyor mu?', 'Hayır. Yapay zekâ cihazınızda çalışır. Tarayıcınız ilk kullanımda Hugging Face’ten yapay zekâ modelini indirir (ekran kartı için 84 MB, işlemci için 42 MB). Fotoğrafınız oraya gönderilmez.'],
      ['İlk kullanım neden daha uzun sürüyor?', 'Beklemenin çoğu model indirildiği içindir. Tarayıcınız modeli genellikle sakladığı için sonraki fotoğraflar daha hızlıdır. İşlemcide her fotoğraf 20 saniye veya daha uzun sürebilir.'],
      ['Hangi fotoğraflarda daha iyi çalışır?', 'Net insan fotoğraflarında. Evcil hayvanlarda ve basit nesnelerde de çoğunlukla işe yarar. Cam, parlak veya desenli ürünler ise yarı saydam çıkabilir. Yaklaşık 24 megapikselden büyük fotoğraflar küçültülür.'],
    ],
  },
  transcriber: {
    title: 'Ses ve Videoyu Yazıya Dökme: Ücretsiz, 57 Dil',
    steps: [
      'En fazla 30 dakikalık ve 200 MB boyutunda bir ses veya video dosyası seçin.',
      'Konuşulan dili ve daha doğru ya da hızlı yapay zekâ modelini seçip Yazıya dök düğmesine basın.',
      'Metni kontrol edin. Sonra kopyalayın ya da metin, SRT veya VTT olarak indirin.',
    ],
    faq: [
      ['Ses kaydım yükleniyor mu?', 'Hayır. Yapay zekâ cihazınızda çalışır. Tarayıcınız ilk kullanımda seçtiğiniz modeli Hugging Face’ten indirir. Modellerin boyutu 76 ile 240 MB arasında olduğu için mümkünse Wi-Fi kullanın.'],
      ['Altyazı oluşturabilir miyim?', 'Evet. SRT veya VTT dosyasını indirip altyazı destekleyen bir oynatıcıda, düzenleme programında veya sitede videonuza ekleyin. Önce metni ve zamanlamayı kontrol edin.'],
      ['Ne kadar doğru?', 'En iyi sonucu net konuşmalar verir. Aksanlar, gürültü, aynı anda konuşan kişiler ve bazı diller daha fazla hataya neden olabilir. Adları ve sayıları mutlaka kontrol edin. Araç, kimin konuştuğunu belirtmez.'],
    ],
  },
  'video-converter': {
    title: 'Video Küçültme ve MP4’e Çevirme, Yükleme Yok',
    steps: [
      'En fazla 2 GB boyutunda bir MP4, MOV, MKV, WebM veya TS videosu seçin.',
      'MP4, Daha küçük MP4 veya Yalnızca ses seçeneğini belirleyin. İsterseniz başlangıç ve bitiş süresi girin.',
      'Dönüştür düğmesine basın. İşlem bitene kadar sekmeyi açık tutun, sonra yeni dosyayı indirin.',
    ],
    faq: [
      ['Bir videoyu 10 MB’a nasıl düşürebilirim?', 'Daha küçük MP4’ü seçip 10 yazın. Araç, bu boyuta sığması için kaliteyi ve görüntü boyutunu ayarlar. Uzun videolar küçük boyutta bulanık görünebilir, bu yüzden videoyu kısaltmak işe yarar.'],
      ['Videonun konumunu siliyor mu?', 'Evet. Yeni dosyada videoyla birlikte kaydedilen konum ve diğer etiketler bulunmaz. Videoda görünen veya duyulan hiçbir şeyi değiştirmez.'],
      ['Videom neden dönüştürülemiyor?', 'Araç, tarayıcınızın kendi video desteğini kullanır. Bu yüzden her video her tarayıcıda çalışmaz. Genellikle en fazla türü Chrome ve Edge destekler. Yeni dosya en fazla 500 MB olabilir.'],
    ],
  },
  'photo-upscaler': {
    title: 'Yapay Zekâ ile Fotoğraf Netleştirme ve Büyütme',
    steps: [
      'En fazla 50 MB boyutunda bir JPEG, PNG veya WebP fotoğraf seçin.',
      '2 veya 4 kat büyütmeyi seçip Fotoğrafı büyüt düğmesine basın.',
      'Sonuca gerçek boyutunda bakın, sonra PNG veya JPEG olarak indirin.',
    ],
    faq: [
      ['2 kat mı, 4 kat mı büyütmeliyim?', '2 katla başlayın. Özellikle yüzlerde genellikle daha doğal görünür. 4 katta yapay zekânın daha fazla ayrıntı eklemesi gerekir. Bu da gözleri, küçük yüzleri ve yazıları değiştirebilir.'],
      ['Fotoğrafım en fazla ne kadar büyük olabilir?', '2 kat büyütmede yaklaşık 4 megapiksel, 4 kat büyütmede yaklaşık 1 megapiksel. Sonuç en fazla yaklaşık 16,8 megapiksel olabilir.'],
      ['Okunmayan yazıları veya bulanık yüzleri netleştirir mi?', 'Buna güvenmeyin. Yapay zekâ eksik ayrıntıları tahmin eder ve yanılabilir. Sonucu kanıt olarak veya birinin kim olduğunu belirlemek için kullanmayın.'],
    ],
  },
  'metadata-remover': {
    title: 'Fotoğraftan Konum ve EXIF Bilgisi Silme, Ücretsiz',
    steps: [
      'En fazla 100 MB boyutunda bir JPEG, PNG, WebP veya PDF dosyası seçin.',
      'Aracın bulduğu konum, tarih, kamera veya yazar gibi gizli verilere bakın.',
      'Gizli verileri sil düğmesine basıp temiz dosyayı indirin. Orijinal dosya değişmez.',
    ],
    faq: [
      ['Bir fotoğraf evimin yerini gösterebilir mi?', 'Evet. Kameranız konumu kaydediyorsa evde çekilen bir fotoğrafta evin koordinatları olabilir. Bazı uygulamalar fotoğraf paylaşılırken bunları siler ama bazıları silmez. Araç, konum verisi bulursa sizi uyarır.'],
      ['EXIF bilgilerini silmek kaliteyi düşürür mü?', 'Hayır. Görüntü verileri aynen kopyalanır ve yeniden kaydedilmez. Fotoğrafın doğru görünmesi için döndürme ayarı ve renk bilgileri korunur ama HDR verileri gibi ekler silinir.'],
      ['PDF, HEIC ve videolarda çalışır mı?', 'PDF’lerde çalışır ama yorumlar, form girişleri ve ekler dosyada kalır. HEIC fotoğraflar henüz desteklenmiyor. Videolar için konumu kopyalamayan Video Dönüştürücü’yü kullanın.'],
    ],
  },
  'web-toolkit': {
    title: 'CSS Yükleme Animasyonları, Çubuklar ve Buton Efektleri',
    steps: [
      'Yükleme animasyonları veya İlerleme çubukları gibi bir efekt türü seçin.',
      'Rengi, boyutu ve hızı değiştirin. Önizlemeler hemen güncellenir.',
      'Kodu kopyala düğmesine basıp kodu sayfanıza yapıştırın. Ayrı ayrı kopyalamak için HTML ve CSS’yi göster bölümünü açın.',
    ],
    faq: [
      ['Kodu kendi sitemde veya bir müşterinin sitesinde kullanabilir miyim?', 'Evet. Ticari projeler dahil ücretsiz kullanabilirsiniz ve kaynak göstermeniz gerekmez. Kodu değiştirebilir ve paylaşabilirsiniz. Kod olduğu gibi, hiçbir garanti verilmeden sunulur. Bu izin yalnızca bu aracın verdiği HTML ve CSS için geçerlidir.'],
      ['JavaScript veya kütüphane gerekir mi?', 'Animasyonlar için gerekmez, yalnızca HTML ve CSS kullanırlar. Gerçek ilerlemeyi göstermek için kendi kodunuzun --value ve aria-valuenow değerlerini güncellemesi gerekir. Dairedeki sayı da güncellenmelidir. Düğmelerin ve anahtarların kullanıldıklarında bir iş yapması için de kendi kodunuz gerekir.'],
      ['Bir efekti aynı sayfada birden fazla kullanabilir miyim?', 'Evet. CSS’yi bir kez ekleyin ve HTML’yi tekrarlayın. Birine farklı renk vermek için style özelliğine --color ekleyin, örneğin style="--color: blue". Zaten bir style özelliği varsa rengi onun içine ekleyin. Düğmelerde ve onay kutularında --text renginin yeni renk üzerinde kolay okunduğunu da kontrol edin.'],
      ['Efektler hangi tarayıcılarda çalışır?', 'Efektler color-mix() gibi modern CSS özellikleri kullanır. Bu yüzden çok eski tarayıcılar bazı efektleri yanlış gösterebilir. Sayfanızı ziyaretçilerinizin kullandığı tarayıcılarda kontrol edin.'],
    ],
  },
  'file-transfer': {
    title: 'Linkle Dosya Paylaşma: Ücretsiz ve Şifreli',
    steps: [
      'Yükle ve link al seçeneğine basın, sonra en fazla 100 MB boyutunda bir dosya seçin.',
      'Linkinizi kopyalayıp gönderin. Link, bu sayfayı kapattıktan sonra da 7 gün çalışır.',
      '2 GB’a kadar dosyalar için Doğrudan gönder seçeneğini kullanın ve dosya kaydedilene kadar sayfayı açık tutun.',
    ],
    faq: [
      ['Site dosyalarımı görebilir mi?', 'Hayır. Tarayıcınız her dosyayı ve adını yüklemeden önce, yalnızca linkte bulunan bir anahtarla şifreler. Ne biz ne de dosyaları saklayan Vercel bunları açabilir.'],
      ['Dosyalar ne kadar süre saklanır?', 'Yüklenen dosyalar 7 gün sonra silinir. Dosyaları yüklediğiniz cihazda bu sayfadan daha erken silebilirsiniz. Doğrudan gönderilen dosyalar hiç saklanmaz.'],
      ['Neden şu anda dosya yükleyemiyorum?', 'Ücretsiz depolama alanı küçük. Bu yüzden alan dolduğunda veya bir günde çok sayıda dosya yüklendiğinde yüklemeler durur. Bir ayda çok kullanılırsa indirmeler de durabilir. Daha sonra tekrar deneyin veya Doğrudan gönder seçeneğini kullanın.'],
      ['Biri zararlı bir şey paylaşırsa ne olur?', 'İndirme sayfasındaki Bu dosyayı bildir seçeneğini kullanın. Birkaç kez bildirilen dosyalar kontrol edilene kadar engellenir. Bu site dosyalarda virüs kontrolü yapamaz, bu yüzden yalnızca güvendiğiniz kişilerden gelen dosyaları açın.'],
      ['Bir dosyayı virüs için tarayabilir miyim?', 'Tarama kullanılabildiğinde, indirdiğiniz en fazla 4 MB’lık bir dosyayı VirusTotal ile taramayı seçebilirsiniz. Bu işlem dosyayı VirusTotal’a yükler. VirusTotal dosyayı saklar ve paylaşabilir, bu yüzden özel dosyaları taramayın. Sitenin tamamı dakikada yalnızca birkaç tarama yapabilir ve temiz bir sonuç dosyanın güvenli olduğunu kanıtlamaz.'],
    ],
  },
}

export default help
