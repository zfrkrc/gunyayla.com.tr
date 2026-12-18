import Link from 'next/link';

export default function UnsubscribePage() {
  return (
    <div className="mx-auto max-w-2xl py-10">
      <article className="rounded-2xl border border-white/10 bg-[#0f0f16] p-6 sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Bülten</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-gray-100">Abonelikten çık</h1>
        <p className="mt-4 text-sm leading-7 text-gray-400">
          Günyayla Haber Duyuru bülten aboneliğinizi sonlandırmak için bülten e-postanızdaki
          bağlantıyı kullanabilir veya aşağıdaki e-posta adresine “Abonelikten çık” konulu bir mesaj gönderebilirsiniz.
        </p>
        <a
          href="mailto:zafer@zaferkaraca.net?subject=Abonelikten%20%C3%A7%C4%B1k&body=B%C3%BClten%20aboneli%C4%9Fimi%20sonland%C4%B1rmak%20istiyorum.%20E-posta%20adresim%3A%20"
          className="mt-6 inline-flex rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white hover:bg-primary-hover"
        >
          Abonelikten çık talebi gönder
        </a>
        <p className="mt-4 text-xs leading-6 text-gray-500">
          Talebiniz en geç 3 iş günü içinde işlenir. Bülten iletilerimizde ayrıca doğrudan abonelikten çıkma bağlantısı bulunur.
        </p>
        <div className="mt-8 flex flex-wrap gap-x-4 gap-y-1 border-t border-white/10 pt-5 text-xs text-gray-400">
          <Link href="/yasal/kvkk" className="hover:text-primary">KVKK Aydınlatma</Link>
          <Link href="/yasal/gizlilik" className="hover:text-primary">Gizlilik ve Çerez</Link>
          <Link href="/yasal/iletisim" className="hover:text-primary">İletişim</Link>
        </div>
      </article>
    </div>
  );
}
