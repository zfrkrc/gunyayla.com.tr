import Link from 'next/link';
import { notFound } from 'next/navigation';

type Section = { title: string; paragraphs?: string[]; bullets?: string[] };
type LegalPageData = { title: string; summary: string; sections: Section[] };

const CONTACT = {
  operator: 'Zafer Karaca (ZK)',
  address: 'İstanbul, Türkiye',
  email: 'zafer@zaferkaraca.net',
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
};

const NAV = [
  ['kvkk', 'KVKK Aydınlatma'],
  ['gizlilik', 'Gizlilik ve Çerez'],
  ['kullanim-kosullari', 'Kullanım Koşulları'],
  ['iletisim', 'İletişim / Künye'],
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
        <div className="mt-10 border-t border-white/10 pt-5 text-xs text-gray-500">
          <strong className="text-gray-200">{CONTACT.operator}</strong> · {CONTACT.address} ·{' '}
          <a href={`mailto:${CONTACT.email}`} className="text-primary underline">{CONTACT.email}</a>
        </div>
      </article>
    </div>
  );
}
