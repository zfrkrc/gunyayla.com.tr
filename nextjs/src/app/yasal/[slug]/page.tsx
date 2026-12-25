import Link from 'next/link';
import { notFound } from 'next/navigation';
import { RemovalRequestForm } from '@/components/RemovalRequestForm';

type Section = { title: string; paragraphs?: string[]; bullets?: string[] };
type LegalPageData = { title: string; summary: string; sections: Section[] };

const CONTACT = {
  operator: 'Zafer Karaca (ZK)',
  address: 'İstanbul, Türkiye',
  email: 'zafer@zaferkaraca.net',
  phone: '0534 663 64 64',
  updated: '18.12.2026',
};

const PAGES: Record<string, LegalPageData> = {
  kvkk: {
    title: 'KVKK Aydınlatma Metni',
    summary: 'Günyayla Haber Duyuru kapsamında kişisel verilerin işlenmesine ilişkin aydınlatma metni.',
    sections: [
      {
        title: '1. Veri Sorumlusu',
        paragraphs: [
          '6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) kapsamında veri sorumlusu, Günyayla Haber Duyuru hizmetini işleten Zafer Karaca (ZK) olup iletişim bilgileri bu sayfanın sonundadır.',
        ],
      },
      {
        title: '2. İşlenen Veriler',
        bullets: [
          'Hesap ve iletişim verileri: ad soyad, e-posta, telefon (varsa), kullanıcı hesabı bilgileri, şifre özeti (hash), oturum kayıtları.',
          'Bülten verileri: e-posta adresi, abonelik tarihi ve izin/abonelik durumu.',
          'Kullanıcı içerikleri: yorumlar, haber başvuruları (ad, e-posta, telefon, başlık, içerik), yüklenen görseller ve bunlara ilişkin işlem kayıtları.',
          'Teknik veriler: IP adresi, tarayıcı/cihaz bilgisi, çerez kayıtları, analitik veriler ve güvenlik/hata logları.',
        ],
      },
      {
        title: '3. İşleme Amaçları',
        bullets: [
          'Haber ve duyuru içeriklerinin yayımlanması, galeri ve köy sayfalarının sunulması.',
          'Yorum ve haber başvurularının alınması, moderasyonu, yayımlanması ve şikâyetlerin yönetilmesi.',
          'Bülten gönderimi ve abonelik yönetimi; pazarlama iletileri için açık rıza/onay kaydı.',
          'Site güvenliği, kötüye kullanımın önlenmesi, hata ayıklama ve kullanım istatistikleri.',
          'Talep ve şikâyetlerin yanıtlanması, yasal yükümlülüklerin yerine getirilmesi.',
        ],
      },
      {
        title: '4. Hukuki Sebepler',
        paragraphs: [
          'Veriler; hizmetin sunulması ve sözleşmenin ifası, hukuki yükümlülükler, meşru menfaat (güvenlik, moderasyon, analitik) ve gerektiğinde açık rıza hukuki sebeplerine dayanılarak işlenir. Bülten ve ticari elektronik iletiler için onay/çıkış imkânı sağlanır.',
        ],
      },
      {
        title: '5. Aktarım',
        paragraphs: [
          'Veriler; barındırma/CDN, e-posta/bülten (Ghost), veritabanı, depolama, analitik (Google Analytics gibi), güvenlik ve teknik hizmet sağlayıcılarına, yalnızca hizmetin gerektirdiği ölçüde ve gizlilik yükümlülükleri çerçevesinde aktarılabilir. Yurt dışına aktarım yapılması hâlinde KVKK m.9 şartlarına uyulur. Yetkili kamu kurumlarına mevzuat uyarınca bilgi verilebilir.',
        ],
      },
      {
        title: '6. Saklama Süresi',
        paragraphs: [
          'Kişisel veriler, işleme amacının gerektirdiği süre boyunca ve ilgili mevzuatta öngörülen saklama süreleri sonuna kadar saklanır. Bülten üyeliği iptal edildiğinde veya talep üzerine veriler, yasal zorunluluklar saklı kalmak kaydıyla silinir, yok edilir veya anonim hâle getirilir. Güvenlik ve erişim logları sınırlı süreyle tutulur.',
        ],
      },
      {
        title: '7. Güvenlik',
        paragraphs: [
          'Şifreler açık metin olarak saklanmaz; geri döndürülemeyen özetleme yöntemleri kullanılır. Yetkisiz erişimi önlemek için erişim kontrolü, rol bazlı yetkilendirme, TLS ve sunucu güvenlik önlemleri uygulanır.',
        ],
      },
      {
        title: '8. Haklarınız',
        paragraphs: [
          'KVKK m.11 uyarınca verilerinizin işlenip işlenmediğini öğrenme, bilgi talep etme, işleme amacını öğrenme, aktarıldığı üçüncü kişileri bilme, düzeltme, silme/yok etme, işlemeye itiraz etme ve zararın giderilmesini talep etme haklarına sahipsiniz.',
          'Başvurularınızı zafer@zaferkaraca.net adresine kimliğinizi tespit edici bilgilerle iletebilirsiniz. Talepler en geç 30 gün içinde yanıtlanır.',
        ],
      },
    ],
  },
  gizlilik: {
    title: 'Gizlilik ve Çerez Politikası',
    summary: 'Günyayla Haber Duyuru’da verilerin, çerezlerin ve üçüncü taraf hizmetlerin nasıl işlendiğini açıklar.',
    sections: [
      {
        title: '1. Genel',
        paragraphs: [
          'Bu politika, Günyayla Haber Duyuru üzerinden toplanan bilgilerin nasıl kullanıldığını, çerezleri ve üçüncü taraflarla ilişkileri açıklar. Kişisel verilerin işlenmesine ilişkin ayrıntılı bilgi için KVKK Aydınlatma Metni’ni inceleyin.',
        ],
      },
      {
        title: '2. Çerezler ve Analitik',
        bullets: [
          'Zorunlu çerezler: oturum yönetimi, güvenlik, dil/tema tercihleri ve form doğrulama için kullanılır.',
          'Analitik/performans çerezleri: Google Analytics (GA4) gibi araçlarla sayfa kullanımı ve trafik istatistikleri için kullanılabilir.',
          'Çerezleri tarayıcı ayarlarınızdan silebilir veya engelleyebilirsiniz; zorunlu çerezlerin engellenmesi bazı özellikleri etkileyebilir.',
        ],
      },
      {
        title: '3. Sunucu Kayıtları ve Güvenlik',
        paragraphs: [
          'Güvenlik, hata ayıklama ve kötüye kullanımın önlenmesi için IP adresi, istek zamanı, cihaz/tarayıcı bilgisi ve işlem kayıtları sınırlı süreyle tutulur. Yetkisiz erişime karşı erişim kontrolleri ve günlükleme uygulanır.',
        ],
      },
      {
        title: '4. Üçüncü Taraflar',
        paragraphs: [
          'Barındırma/CDN, alan adı, e-posta/bülten (Ghost), depolama (MinIO), veritabanı, Google Analytics ve güvenlik hizmetleri için hizmet sağlayıcıları kullanılabilir. Bu sağlayıcılar verileri yalnızca hizmetin gerektirdiği ölçüde işler. Üçüncü taraf sitelerin kendi gizlilik politikaları geçerlidir.',
        ],
      },
      {
        title: '5. Haklarınız ve İletişim',
        paragraphs: [
          'Gizlilik talepleriniz için KVKK Aydınlatma Metni’ndeki başvuru yöntemini kullanabilir veya zafer@zaferkaraca.net adresine yazabilirsiniz. Bu politika gerektiğinde güncellenir; güncel sürüm bu sayfada yayımlanır.',
        ],
      },
    ],
  },
  'kullanim-kosullari': {
    title: 'Kullanım Koşulları',
    summary: 'Günyayla Haber Duyuru sitesi ve kullanıcı içeriklerine ilişkin koşullar.',
    sections: [
      {
        title: '1. Kabul',
        paragraphs: [
          'Günyayla Haber Duyuru’nu kullanarak, hesap oluşturarak, yorum yaparak veya haber başvurusu göndererek bu Kullanım Koşulları’nı, Gizlilik ve Çerez Politikası’nı ve KVKK Aydınlatma Metni’ni okuduğunuzu ve kabul ettiğinizi beyan edersiniz.',
        ],
      },
      {
        title: '2. İçerik ve Sorumluluk',
        paragraphs: [
          'Sitede yayımlanan haber, duyuru ve diğer içerikler bilgilendirme amaçlıdır. Dış kaynaklardan alınan bilgilerin doğruluğu garanti edilmez; resmî işlemler öncesinde ilgili kurumlardan teyit alınmalıdır. Harici bağlantıların içeriğinden ilgili siteler sorumludur.',
        ],
      },
      {
        title: '3. Kullanıcı İçerikleri ve Şikâyet',
        paragraphs: [
          'Yorum, haber başvurusu, görsel ve diğer kullanıcı içeriklerinin haklarına sahip olduğunuzu veya gerekli izinleri aldığınızı kabul edersiniz. Hukuka aykırı, hakaret içeren, kişilik haklarını ihlal eden, spam veya yanıltıcı içerikler yasaktır; bu içerikler yayımlanmayabilir veya kaldırılabilir.',
          'Şikâyet, telif hakkı ihlali, kişisel veri ihlali veya içerik kaldırma taleplerinizi zafer@zaferkaraca.net adresine konu ve ilgili bağlantıyı belirterek iletebilirsiniz. Talepler makul süre içinde incelenir; gerekli görülen içerikler kaldırılabilir veya erişim kısıtlanabilir.',
        ],
      },
      {
        title: '4. Bülten ve İletişim',
        paragraphs: [
          'Bülten aboneliği, onay verdiğiniz e-posta adresine haber ve duyuru gönderimi için kullanılır. Her bülten iletisinde abonelikten çıkma imkânı bulunur; ayrıca /abonelik-iptal sayfasından veya zafer@zaferkaraca.net adresinden talepte bulunabilirsiniz. Abonelikten çıkma talepleri en kısa sürede, en geç 3 iş günü içinde işlenir.',
        ],
      },
      {
        title: '5. Yasaklı Kullanım ve Değişiklikler',
        bullets: [
          'Sisteme zarar verme, izinsiz erişim, otomatik aşırı yük bindirme, güvenlik önlemlerini aşma veya tersine mühendislik.',
          'Başka kişilerin kişisel verilerini izinsiz paylaşma veya hukuka aykırı amaçla kullanma.',
          'Hizmeti üçüncü kişilerin haklarını ihlal edecek şekilde kullanma.',
        ],
      },
      {
        title: '6. Fikri Mülkiyet ve Uygulanacak Hukuk',
        paragraphs: [
          'Site yazılımı, tasarımı ve özgün içerikleri ZK’ya aittir. Kullanıcı tarafından gönderilen içeriklerin hakları kullanıcıda kalır; yayımlanması için gerekli sınırlı kullanım izni verilmiş sayılır. Koşullar gerektiğinde güncellenebilir; uyuşmazlıklarda Türkiye Cumhuriyeti hukuku ve İstanbul mahkemeleri uygulanır.',
        ],
      },
    ],
  },
  iletisim: {
    title: 'İletişim ve Künye',
    summary: 'Günyayla Haber Duyuru için işletme, veri sorumlusu ve başvuru bilgileri.',
    sections: [
      {
        title: 'İşletme / Veri Sorumlusu',
        paragraphs: [
          'Günyayla Haber Duyuru hizmetini işleten: Zafer Karaca (ZK)',
          'Adres: İstanbul, Türkiye',
          'E-posta: zafer@zaferkaraca.net',
          'Telefon: 0534 663 64 64',
          'Web: https://gunyayla.com.tr',
        ],
      },
      {
        title: 'Başvuru ve Şikâyetler',
        paragraphs: [
          'KVKK başvuruları, destek talepleri, içerik şikâyetleri, telif bildirimleri, bülten abonelik iptali ve güvenlik bildirimleri için zafer@zaferkaraca.net adresini kullanabilirsiniz. Talebinizde konuyu, ilgili sayfa/bağlantıyı ve gerekli bilgileri paylaşmanız süreci hızlandırır.',
          'Başvurular en geç 30 gün içinde yanıtlanır; bülten abonelik iptalleri en geç 3 iş günü içinde işlenir.',
        ],
      },
    ],
  },

  kunye: {
    title: 'Künye',
    summary: 'GünYayla Haber sitesinin sahibi, iletişim bilgileri ve 5187 sayılı Basın Kanunu kapsamındaki künye bilgileri.',
    sections: [
      {
        title: '1. Yayın Sahibi / İşletmeci',
        paragraphs: [
          'GünYayla Haber (gunyayla.com.tr) hizmetini işleten: Zafer Karaca (ZK)',
          'Adres: İstanbul, Türkiye',
          'E-posta: zafer@zaferkaraca.net',
          'Telefon: 0534 663 64 64',
          'Web: https://gunyayla.com.tr',
        ],
      },
      {
        title: '2. 5187 Sayılı Basın Kanunu Kapsamındaki Bilgiler',
        paragraphs: [
          '5187 sayılı Basın Kanunu m.4 uyarınca internet haber sitelerinde; faaliyet gösterilen iş yeri adresi, ticari unvan, elektronik posta adresi, iletişim telefonu, elektronik tebligat adresi ile yer sağlayıcısının adı ve adresi, kullanıcıların ana sayfadan doğrudan ulaşabileceği şekilde iletişim başlığı altında bulundurulur.',
          'Ticari unvan, tam iş yeri adresi, iletişim telefonu, elektronik tebligat adresi, yer sağlayıcı bilgileri ve sorumlu müdür bilgileri henüz kesinleşmediği için bu sayfada uydurulmamıştır. Bu bilgiler site yönetimi tarafından sağlandığında güncellenecektir.',
        ],
      },
      {
        title: '3. Sorumluluk Notu',
        paragraphs: [
          'Bu sayfada yer alan bilgiler ve diğer hukuki sayfalar tek başına sorumluluğu ortadan kaldırmaz. Yayınlanan içeriklerden doğan hukuki sorumluluk, ilgili mevzuat çerçevesinde yayın sahibi ve ilgili kişilerde kalır.',
        ],
      },
    ],
  },
  'icerik-telif-politikasi': {
    title: 'İçerik ve Telif Hakları Politikası',
    summary: 'Kaynak kullanımı, özetleme, görsel kullanımı, yapay zekâ kullanımı ve telif haklarına ilişkin politika.',
    sections: [
      {
        title: '1. Yaklaşımımız',
        paragraphs: [
          'GünYayla Haber, Yozgat merkez ve ilçelerine ilişkin resmî kurum duyurularını ve yerel basın kaynaklarını takip ederek okurlarına ulaştırır. Kaynak göstermek tek başına yayın izni anlamına gelmez; her kaynağın kullanım koşulları, robots.txt kuralları ve telif durumu ayrıca değerlendirilir.',
          'Varsayılan olarak tam metin yayınlama kapalıdır. Açık izin veya doğrulanmış hukuki dayanak olmadan kaynak metnin tamamı yayınlanmaz.',
        ],
      },
      {
        title: '2. 5846 Sayılı Fikir ve Sanat Eserleri Kanunu',
        bullets: [
          'FSEK m.31: Resmen yayımlanan veya ilan olunan kanun, Cumhurbaşkanlığı kararnamesi, yönetmelik, tebliğ, genelge ve kazai kararların çoğaltılması, yayılması, işlenmesi veya herhangi bir suretle bunlardan faydalanma serbesttir.',
          'FSEK m.35: İktibas serbestisi kapsamında alıntı yapılabilmesi için alıntının belli olacak şekilde yapılması, kaynak ve eser sahibinin belirtilmesi gerekir; bu sınır, haber özeti adı altında bütün bir içeriğin kopyalanmasına izin vermez.',
          'FSEK m.36: Günlük havadis ve haberlerin iktibası ile gazete/dergi makalelerinin izinsiz alınmasına ilişkin kurallar çerçevesinde kaynak, tarih, sayı ve yazar bilgisi gösterilir; iktibas hakkı saklı tutulan içerikler için ayrıca izin gerekir.',
          'FSEK m.37: Haber niteliğinde ve bilgilendirme kapsamını aşmamak kaydıyla günlük hadiselere bağlı parça kullanımı sınırlıdır; hak sahibinin hukuki menfaatlerine zarar verecek veya eserden normal yararlanmaya aykırı biçimde kullanılamaz.',
        ],
      },
      {
        title: '3. 5187 Sayılı Basın Kanunu ve Diğer Mevzuat',
        bullets: [
          '5187 m.4: İnternet haber sitelerinde iletişim bilgileri, içeriğin ilk kez sunulduğu tarih ve sonraki güncelleme tarihleri her erişimde değişmeyecek şekilde gösterilir.',
          '5187 m.10: İnternet haber sitelerinde yayınlanan içerikler, gerektiğinde Cumhuriyet Başsavcılığına teslim edilmek üzere doğruluğu ve bütünlüğü sağlanmış şekilde iki yıl süreyle muhafaza edilir.',
          '5187 m.14: Düzeltme ve cevap hakkı kapsamındaki talepler, internet haber sitelerinde en geç bir gün içinde ilgili yayının sayfasında URL bağlantısıyla yayımlanır.',
          '5187 m.24: Süreli yayında yayımlanmış haber, yazı ve resimleri kaynak göstermeksizin yeniden yayımlamak yaptırıma tabidir; yeniden yayım hakkı saklı tutulmuşsa izin gerekir.',
          '6102 sayılı TTK haksız rekabet hükümleri, 6698 sayılı KVKK ve kişilik hakları ile gerektiğinde 5651 sayılı Kanun hükümleri de içerik ve kaynak kullanımında dikkate alınır.',
        ],
      },
      {
        title: '4. Kaynak Kullanımı ve Özetleme',
        bullets: [
          'Resmî kurum ve belediye kaynaklarında öncelikle RSS/Atom, izinli API, ardından HTML listeleri kullanılır; robots.txt ve erişim kurallarına uyulur, engel/CAPTCHA/paywall aşılmaz.',
          'Yerel basın kaynaklarında varsayılan yayın modu bağlantı (link-only) veya kısa olgusal özettir. Özgün röportaj, köşe yazısı, özel haber ve ajans içerikleri izinsiz çoğaltılmaz.',
          'Kısa olgusal özetlerde hedef 50-100 kelimedir. Bu aralık hukuki olarak güvenli bir sınır değildir; özetin kaynak metnin ayırt edici ifadelerini ve anlatımını kopyalamaması, tarih/isim/rakam/konum bilgilerini değiştirmemesi ve bilgi uydurmaması esastır.',
          'Her içerikte kaynak adı, orijinal URL, kaynak yayın tarihi, varsa muhabir/ajans bilgisi gösterilir. Ulusal kaynaklardan yalnızca Yozgat ve ilçeleriyle ilgili içerikler alınır.',
          'Aynı olay birden fazla kaynaktan geldiğinde URL, içerik hash’i ve başlık benzerliğiyle tekilleştirilir; birincil resmî kaynak önceliklendirilir.',
        ],
      },
      {
        title: '5. Görseller ve Yapay Zekâ',
        bullets: [
          'İzinsiz fotoğraf, video, logo ve thumbnail yayınlanmaz veya hotlink edilmez. Görsel izni doğrulanmamış kaynaklarda görsel kullanılmaz; kategori bazlı temsili görsel kullanılabilir.',
          'Yapay zekâ ile üretilen temsili görseller “Temsili görsel (AI)” olarak etiketlenir.',
          'Özetleme için mevcut düşük maliyetli/yerel model altyapısı kullanılır. AI erişilemezse içerik yalnızca kaynağa bağlantı (link-only) olarak yayımlanır veya manuel incelemeye alınır.',
          'Kişisel veri, çocuklar, mağdurlar, suç isnatları ve hassas içerikler manuel onaya gönderilir; hukuki belirsizlikte fail-closed davranılır.',
        ],
      },
      {
        title: '6. İhlal Bildirimi ve Kaldırma',
        paragraphs: [
          'Telif hakkı ihlali, kişilik hakkı ihlali, kişisel veri veya hatalı içerik bildirimlerinizi İçerik Kaldırma Talebi sayfasından veya zafer@zaferkaraca.net adresinden iletebilirsiniz. Talepler incelenir, gerekli görülen içerikler yayından kaldırılır veya düzeltilir; incelenen içeriklerin yeniden otomatik yayınlanmasını engelleyen kayıtlar tutulur.',
          'Bu politika bilgilendirme amaçlıdır; hukuki danışmanlık teşkil etmez ve tek başına sorumluluğu ortadan kaldırmaz.',
        ],
      },
    ],
  },
  'duzeltme-cevap-hakki': {
    title: 'Düzeltme ve Cevap Hakkı',
    summary: '5187 sayılı Basın Kanunu m.14 kapsamında düzeltme ve cevap hakkının kullanımı.',
    sections: [
      {
        title: '1. Hak Sahipleri ve Süre',
        paragraphs: [
          'Süreli yayınlarda ve internet haber sitelerinde kişilerin şeref ve haysiyetini ihlal edici veya kişilerle ilgili gerçeğe aykırı yayım yapılması halinde, bundan zarar gören kişi yayım tarihinden itibaren iki ay içinde düzeltme ve cevap yazısı gönderebilir. Düzeltme ve cevap hakkına sahip kişinin ölmesi halinde bu hak mirasçılardan biri tarafından kullanılabilir ve süreye bir ay eklenir.',
          'Düzeltme ve cevap yazısı suç unsuru içermemeli ve üçüncü kişilerin hukuken korunan menfaatlerine aykırı olmamalıdır.',
        ],
      },
      {
        title: '2. Yayımlama Yükümlülüğü',
        paragraphs: [
          'İnternet haber sitelerinde sorumlu müdür, düzeltme ve cevap yazısını hiçbir düzeltme ve ekleme yapmaksızın, yazıyı aldığı tarihten itibaren en geç bir gün içinde ilgili yayının yer aldığı sayfada URL bağlantısı sağlamak suretiyle aynı puntolarla ve aynı şekilde yayımlar.',
          'Yayın hakkında erişimin engellenmesi ve/veya içeriğin çıkarılması kararının uygulanması ya da internet haber sitesi tarafından içeriğin kendiliğinden çıkarılması durumunda, düzeltme ve cevap metni ilgili yayının yapıldığı internet haber sitesinde ilk yirmi dört saati ana sayfada olmak üzere bir hafta süreyle yayımlanır.',
          'Düzeltme ve cevapta buna neden olan eser belirtilir; düzeltme ve cevap ilgili yazıdan uzun olamaz.',
        ],
      },
      {
        title: '3. Başvuru Yöntemi',
        paragraphs: [
          'Talebinizi zafer@zaferkaraca.net adresine “Düzeltme ve Cevap Talebi” konu başlığıyla; talebe konu içeriğin bağlantısı, yayım tarihi, düzeltme/cevap metni ve iletişim bilgilerinizle iletebilirsiniz.',
          'Süresi içinde yayımlanmaması veya mevzuata aykırı yayımlanması halinde ilgili kişi 5187 m.14 uyarınca bulunduğu yer sulh ceza hâkiminden karar verilmesini talep edebilir.',
        ],
      },
    ],
  },
  'icerik-kaldirma-talebi': {
    title: 'İçerik Kaldırma Talebi',
    summary: 'Telif hakkı, kişilik hakkı, kişisel veri veya hatalı içerik bildirimi için kaldırma talebi oluşturma.',
    sections: [
      {
        title: '1. Hangi Talepler İçin?',
        bullets: [
          '5846 sayılı FSEK kapsamında telif hakkı ihlali iddiaları (eser, fotoğraf, video, haber metni).',
          'Kişilik hakları, şeref ve haysiyet ihlali veya gerçeğe aykırı yayım.',
          '6698 sayılı KVKK kapsamında kişisel veri ihlali veya silme/düzeltme talepleri.',
          '5651 sayılı Kanun veya ilgili mevzuat kapsamındaki hukuka aykırılık iddiaları.',
          'Maddi hata, yanlış tarih/isim/konum veya güncelliğini yitirmiş bilgi düzeltmeleri.',
        ],
      },
      {
        title: '2. Gerekli Bilgiler',
        paragraphs: [
          'Talebinizde içeriğin tam URL’si, talep gerekçesi, hak sahipliğinizi veya ilginizi gösteren bilgiler ve iletişim bilgileriniz yer almalıdır. Telif bildirimlerinde eser sahipliği/ yetki belgesi ve ihlal edildiği iddia edilen eserin tanımı eklenmelidir.',
          'Talepler audit log’a kaydedilir; içerik incelenir, gerekli görülürse yayından kaldırılır veya düzeltilir. İncelenen içeriklerin yeniden otomatik yayınlanmasını engellemek üzere kara liste kaydı oluşturulur.',
        ],
      },
      {
        title: '3. Süreç ve Haklar',
        paragraphs: [
          'Başvurular en kısa sürede, en geç 30 gün içinde yanıtlanır. Acil kişisel güvenlik veya çocuklara ilişkin taleplerde öncelik uygulanır. Talebin reddi halinde gerekçe bildirilir; ilgili mevzuat kapsamında yetkili mercilere başvuru hakkınız saklıdır.',
          'Bu form, talebinizi incelememiz için gerekli bilgileri toplar; doğrudan hukuki başvuru yerine geçmez ve tek başına sorumluluğu ortadan kaldırmaz.',
        ],
      },
    ],
  },
};

const NAV = [
  ['kunye', 'Künye'],
  ['iletisim', 'İletişim'],
  ['icerik-telif-politikasi', 'İçerik ve Telif Hakları Politikası'],
  ['gizlilik', 'Gizlilik Politikası'],
  ['duzeltme-cevap-hakki', 'Düzeltme ve Cevap Hakkı'],
  ['icerik-kaldirma-talebi', 'İçerik Kaldırma Talebi'],
  ['kvkk', 'KVKK Aydınlatma'],
  ['kullanim-kosullari', 'Kullanım Koşulları'],
] as const;

export function generateStaticParams() {
  return NAV.map(([slug]) => ({ slug }));
}

export default async function LegalPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = PAGES[slug];
  if (!page) notFound();

  return (
    <div className="mx-auto max-w-4xl py-6">
      <article className="rounded-2xl border border-white/10 bg-[#0f0f16] p-6 sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Yasal Bilgilendirme</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-gray-100 sm:text-4xl">{page.title}</h1>
        <p className="mt-2 text-sm text-gray-400">{page.summary}</p>
        <p className="mt-1 text-xs text-gray-500">Son güncelleme: {CONTACT.updated}</p>
        <nav className="mt-6 flex flex-wrap gap-x-4 gap-y-1 border-y border-white/10 py-3 text-xs text-gray-400" aria-label="Yasal bağlantılar">
          {NAV.map(([itemSlug, label]) => (
            <Link key={itemSlug} href={`/yasal/${itemSlug}`} className="hover:text-primary">{label}</Link>
          ))}
          <Link href="/abonelik-iptal" className="hover:text-primary">Abonelikten çık</Link>
        </nav>
        {page.sections.map((section) => (
          <section key={section.title} className="mt-8">
            <h2 className="text-lg font-semibold text-gray-100">{section.title}</h2>
            {section.paragraphs?.map((paragraph) => (
              <p key={paragraph} className="mt-3 text-sm leading-7 text-gray-400">{paragraph}</p>
            ))}
            {section.bullets ? (
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-gray-400">
                {section.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
              </ul>
            ) : null}
          </section>
        ))}
        {slug === 'icerik-kaldirma-talebi' && (
          <section className="mt-10 rounded-xl border border-white/10 bg-[#050508] p-5">
            <h2 className="text-lg font-semibold text-gray-100">Kaldırma / Düzeltme Talebi Formu</h2>
            <p className="mt-1 text-xs text-gray-500">Form gönderimi audit log’a kaydedilir. Zorunlu alanlar işaretlidir.</p>
            <RemovalRequestForm />
          </section>
        )}
        {slug === 'icerik-telif-politikasi' || slug === 'icerik-kaldirma-talebi' || slug === 'kunye' ? (
          <p className="mt-8 rounded-lg border border-amber-500/20 bg-amber-500/5 p-4 text-xs leading-6 text-amber-200/80">
            Not: Bu sayfa ve diğer hukuki sayfalar tek başına hukuki sorumluluğu ortadan kaldırmaz; nihai hukuki değerlendirme için uzman görüşü alınmalıdır.
          </p>
        ) : null}
        <div className="mt-10 border-t border-white/10 pt-5 text-xs text-gray-500">
          <strong className="text-gray-200">{CONTACT.operator}</strong> · {CONTACT.address} ·{' '}
          <a href={`mailto:${CONTACT.email}`} className="text-primary underline">{CONTACT.email}</a> ·{' '}
          <a href="tel:+905346636464" className="text-primary underline">{CONTACT.phone}</a>
        </div>
      </article>
    </div>
  );
}
