import type { Metadata } from "next"
import Script from "next/script"
import Link from "next/link"
import "./globals.css"
import { Navbar } from "@/components/ui/Navbar"
import { SubscribeButton } from "@/components/SubscribeButton"
import { getSiteSettings } from "@/lib/ghost"
import { getServerLang } from "@/lib/i18n-server"
import { getDictionary } from "@/lib/i18n"
import { normalizeNavigation } from "@/lib/nav"

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings()
  return {
    title: settings?.title || "GünYayla Haber",
    description: settings?.description || "Güncel haberler ve galeri",
    icons: {
      icon: [
        { url: "/favicon.ico" },
        { url: "/favicon.png", type: "image/png", sizes: "256x256" },
      ],
      apple: "/favicon.png",
    },
    alternates: {
      canonical: "https://gunyayla.com.tr",
      types: { "application/rss+xml": "https://gunyayla.com.tr/rss.xml" },
    },
  }
}

function darken(hex: string, amount: number) {
  const num = parseInt(hex.replace("#", ""), 16)
  const r = Math.max(0, (num >> 16) - amount)
  const g = Math.max(0, ((num >> 8) & 0xff) - amount)
  const b = Math.max(0, (num & 0xff) - amount)
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSiteSettings()
  const siteTitle = settings?.title || "GünYayla"
  const siteDescription = settings?.description || "Güncel haberler, galeriler ve daha fazlası."
  const accentColor = settings?.accent_color || "#E8A020"
  const logo = settings?.logo || null
  const navigation = settings?.navigation || []
  const footerNav = normalizeNavigation(navigation)
  const secondaryNav = settings?.secondary_navigation || []
  const gaId = process.env.NEXT_PUBLIC_GA_ID
  const lang = await getServerLang()
  const dict = getDictionary(lang)

  const cssVars = {
    "--color-primary": accentColor,
    "--color-primary-hover": darken(accentColor, 20),
    "--color-primary-light": accentColor + "1a",
    "--color-primary-dark": darken(accentColor, 60),
  } as React.CSSProperties

  return (
    <html lang={lang} style={cssVars}>
      <body className="min-h-screen bg-[#050508] text-gray-100">
        {gaId ? (
          <>
            {/* Google tag (gtag.js) — GA4 */}
            <Script
              async
              src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
              strategy="beforeInteractive"
            />
            <Script id="ga4-init" strategy="beforeInteractive">
              {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${gaId}');`}
            </Script>
          </>
        ) : null}
        <Navbar siteTitle={siteTitle} logo={logo} navigation={navigation} lang={lang} dict={dict.nav} />
        <main className="max-w-7xl mx-auto px-4 py-6">
          {children}
        </main>
        <footer className="bg-[#0f0f16] border-t border-white/10 mt-12">
          <div className="max-w-7xl mx-auto px-4 py-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
              <div>
                <h3 className="text-sm font-bold text-gray-100 mb-3">{siteTitle}</h3>
                <p className="text-xs text-gray-400 leading-relaxed">{siteDescription}</p>
              </div>
              <div>
                <h3 className="text-sm font-bold text-gray-100 mb-3">{dict.footer.pages}</h3>
                <ul className="space-y-1.5">
                  {navigation.length > 0 ? footerNav.map((item) => (
                    <li key={item.url}>
                      <Link href={item.url} className="text-xs text-gray-400 hover:text-primary transition">{item.label}</Link>
                    </li>
                  )) : (
                    <>
                      <li><Link href="/" className="text-xs text-gray-400 hover:text-primary transition">{dict.nav.news}</Link></li>
                      <li><Link href="/koy" className="text-xs text-gray-400 hover:text-primary transition">{dict.nav.village}</Link></li>
                      <li><Link href="/kategori" className="text-xs text-gray-400 hover:text-primary transition">Kategoriler</Link></li>
                      <li><Link href="/haberler" className="text-xs text-gray-400 hover:text-primary transition">{dict.nav.allNews}</Link></li>
                      <li><Link href="/reklam" className="text-xs text-gray-400 hover:text-primary transition">{dict.nav.advertise}</Link></li>
                      <li><Link href="/hakkimizda" className="text-xs text-gray-400 hover:text-primary transition">Hakkımızda</Link></li>
                    </>
                  )}
                  <li><Link href="/haber-gonder" className="text-xs text-amber-400 hover:text-amber-300 transition">{dict.nav.sendNews}</Link></li>
                </ul>
              </div>
              <div>
                <h3 className="text-sm font-bold text-gray-100 mb-3">{dict.footer.categories}</h3>
                <ul className="space-y-1.5">
                  <li><Link href="/kategori/gundem" className="text-xs text-gray-400 hover:text-primary transition">{dict.footer.agenda}</Link></li>
                  <li><Link href="/kategori/spor" className="text-xs text-gray-400 hover:text-primary transition">{dict.footer.sports}</Link></li>
                  <li><Link href="/kategori/ekonomi" className="text-xs text-gray-400 hover:text-primary transition">{dict.footer.economy}</Link></li>
                  <li><Link href="/kategori/resmi-duyurular" className="text-xs text-gray-400 hover:text-primary transition">Resmî Duyurular</Link></li>
                  <li><Link href="/kategori/ilceler" className="text-xs text-gray-400 hover:text-primary transition">İlçeler</Link></li>
                  <li><Link href="/ilce/merkez" className="text-xs text-gray-400 hover:text-primary transition">Merkez</Link></li>
                </ul>
              </div>
              <div>
                <h3 className="text-sm font-bold text-gray-100 mb-3">{dict.footer.newsletter}</h3>
                <p className="text-xs text-gray-400 mb-3">{dict.footer.newsletterDesc}</p>
                <SubscribeButton />
                <p className="mt-2 text-[11px] text-gray-500">
                  <Link href="/abonelik-iptal" className="underline hover:text-primary">Bülten aboneliğinden çık</Link>
                </p>
              </div>
            </div>
            <div className="mb-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 border-t border-white/5 pt-5 text-[11px] text-gray-500">
              <Link href="/hakkimizda" className="hover:text-primary">Hakkımızda</Link>
              <Link href="/yasal/kunye" className="hover:text-primary">Künye</Link>
              <Link href="/yasal/iletisim" className="hover:text-primary">İletişim</Link>
              <Link href="/yasal/icerik-telif-politikasi" className="hover:text-primary">İçerik ve Telif Hakları Politikası</Link>
              <Link href="/yasal/gizlilik" className="hover:text-primary">Gizlilik Politikası</Link>
              <Link href="/yasal/duzeltme-cevap-hakki" className="hover:text-primary">Düzeltme ve Cevap Hakkı</Link>
              <Link href="/yasal/icerik-kaldirma-talebi" className="hover:text-primary">İçerik Kaldırma Talebi</Link>
              <Link href="/yasal/kvkk" className="hover:text-primary">KVKK Aydınlatma</Link>
              <Link href="/yasal/kullanim-kosullari" className="hover:text-primary">Kullanım Koşulları</Link>
              <Link href="/rss.xml" className="hover:text-primary">RSS</Link>
              <Link href="/abonelik-iptal" className="hover:text-primary">Abonelikten çık</Link>
            </div>
            <div className="border-t border-white/5 pt-6 text-center text-xs text-gray-400">
              © {new Date().getFullYear()} {siteTitle} — {dict.footer.rights}
              <span className="zk-design-credit" style={{ display: "inline-block", marginLeft: 8, opacity: 0.85 }}>Made by{" "}<a href="https://zaferkaraca.net" target="_blank" rel="noopener" style={{ color: "inherit", textDecoration: "none", fontWeight: 600 }}>ZK · zaferkaraca.net</a></span>
            </div>
          </div>
        </footer>
      </body>
    </html>
  )
}
