# GünYayla.com.tr — Kaynak, Telif ve Pipeline Geliştirme Raporu

Tarih: 2026-12-25  
Kapsam: Kaynak registry, RSS/HTML pipeline, telif kapısı, admin, frontend, hukuki sayfalar, testler.  
Canlı deployment YAPILMADI; commit/push YAPILMADI.

## 1. Kaynaklar

- Registry: **51** benzersiz kaynak; aktif **38**, pasif **13**.
- Resmî doğrulama: https://yozgat.gov.tr/kaymakamlarimiz (Merkez + 13 ilçe kaymakamlığı).
- Varsayılan: tam metin hiçbir kaynakta açık değil; yerel basın `link_only` + görsel `none`; resmî kaynaklar `factual_summary` + görsel `none`.

### Aktif kaynaklar
| Kaynak | Domain | Tür | İlçe | Yöntem | Mod | Aralık |
|---|---|---|---|---|---|---|
| Yozgat Valiliği | yozgat.gov.tr | official_government | Merkez | html/govcms | factual_summary | 60 dk |
| Yozgat Bozok Üniversitesi | bozok.edu.tr | university | Merkez | html/bozok | factual_summary | 60 dk |
| Yozgat İl Millî Eğitim Müdürlüğü | yozgat.meb.gov.tr | official_government | Merkez | rss/rss | factual_summary | 60 dk |
| Yozgat İl Sağlık Müdürlüğü | yozgatism.saglik.gov.tr | official_government | Merkez | html/saglik | factual_summary | 60 dk |
| Yozgat İl Emniyet Müdürlüğü | yozgat.pol.tr | official_government | Merkez | html/govcms | factual_summary | 60 dk |
| Yozgat İl Gençlik ve Spor Müdürlüğü | yozgat.gsb.gov.tr | official_government | Merkez | rss/rss | factual_summary | 60 dk |
| ÇEDAŞ (Çamlıbel Elektrik Dağıtım) | www.cedas.com.tr | public_service | Ulusal | html/cedas | link_only | 30 dk |
| Karayolları Genel Müdürlüğü | www.kgm.gov.tr | official_government | Ulusal | html/generic | link_only | 60 dk |
| TKDK | www.tkdk.gov.tr | official_government | Ulusal | rss/rss | factual_summary | 60 dk |
| T.C. Resmî Gazete | resmigazete.gov.tr | official_government | Ulusal | html/resmigazete | link_only | 60 dk |
| Akdağmadeni Kaymakamlığı | akdagmadeni.gov.tr | official_government | Akdağmadeni | html/govcms | factual_summary | 60 dk |
| Aydıncık Kaymakamlığı | yozgataydincik.gov.tr | official_government | Aydıncık | html/govcms | factual_summary | 60 dk |
| Boğazlıyan Kaymakamlığı | bogazliyan.gov.tr | official_government | Boğazlıyan | html/govcms | factual_summary | 60 dk |
| Çandır Kaymakamlığı | candir.gov.tr | official_government | Çandır | html/govcms | factual_summary | 60 dk |
| Çayıralan Kaymakamlığı | cayiralan.gov.tr | official_government | Çayıralan | html/govcms | factual_summary | 60 dk |
| Çekerek Kaymakamlığı | cekerek.gov.tr | official_government | Çekerek | html/govcms | factual_summary | 60 dk |
| Kadışehri Kaymakamlığı | kadisehri.gov.tr | official_government | Kadışehri | html/govcms | factual_summary | 60 dk |
| Saraykent Kaymakamlığı | saraykent.gov.tr | official_government | Saraykent | html/govcms | factual_summary | 60 dk |
| Sarıkaya Kaymakamlığı | sarikaya.gov.tr | official_government | Sarıkaya | html/govcms | factual_summary | 60 dk |
| Sorgun Kaymakamlığı | sorgun.gov.tr | official_government | Sorgun | html/govcms | factual_summary | 60 dk |
| Şefaatli Kaymakamlığı | sefaatli.gov.tr | official_government | Şefaatli | html/govcms | factual_summary | 60 dk |
| Yenifakılı Kaymakamlığı | yenifakili.gov.tr | official_government | Yenifakılı | html/govcms | factual_summary | 60 dk |
| Yerköy Kaymakamlığı | yerkoy.gov.tr | official_government | Yerköy | html/govcms | factual_summary | 60 dk |
| Aydıncık Belediyesi | yozgataydincik.bel.tr | municipality | Aydıncık | html/govcms | factual_summary | 60 dk |
| Akdağmadeni Belediyesi | akdagmadeni.bel.tr | municipality | Akdağmadeni | html/belweb | factual_summary | 60 dk |
| Çandır Belediyesi | candir.bel.tr | municipality | Çandır | rss/rss | factual_summary | 60 dk |
| Çayıralan Belediyesi | cayiralan.bel.tr | municipality | Çayıralan | html/belcms | factual_summary | 60 dk |
| Çekerek Belediyesi | cekerek.bel.tr | municipality | Çekerek | html/belcms | factual_summary | 60 dk |
| Kadışehri Belediyesi | kadisehri.bel.tr | municipality | Kadışehri | html/belcms | factual_summary | 60 dk |
| Sarıkaya Belediyesi | sarikaya.bel.tr | municipality | Sarıkaya | html/belcms | factual_summary | 60 dk |
| Sorgun Belediyesi | sorgun.bel.tr | municipality | Sorgun | html/belcms | factual_summary | 60 dk |
| Şefaatli Belediyesi | sefaatli.bel.tr | municipality | Şefaatli | html/belcms | factual_summary | 60 dk |
| Yenifakılı Belediyesi | www.yenifakili.bel.tr | municipality | Yenifakılı | html/belcms | factual_summary | 60 dk |
| Yerköy Belediyesi | yerkoy.bel.tr | municipality | Yerköy | html/belcms | factual_summary | 60 dk |
| Yozgat Hakimiyet | www.yozgathakimiyet.com.tr | local_press | - | rss/rss | link_only | 60 dk |
| Yozgat Olay | www.yozgatolay.com | local_press | - | rss/rss | link_only | 60 dk |
| İleri Gazetesi | www.ilerigazetesi.com.tr | local_press | - | rss/rss | link_only | 60 dk |
| Merhaba Yozgat | merhabayozgat.com | local_press | - | rss/rss | link_only | 60 dk |

### Pasif kaynaklar ve nedenleri
| Kaynak | Domain | Neden |
|---|---|---|
| Yozgat Belediyesi | yozgat.bel.tr | robots_disallow_all |
| Yozgat İl Tarım ve Orman Müdürlüğü | yozgat.tarimorman.gov.tr | robots_disallow_all |
| Yozgat İl Özel İdaresi | yozgatilozelidaresi.gov.tr | dns_not_resolved |
| Yozgat İl Kültür ve Turizm Müdürlüğü | yozgat.ktb.gov.tr | connection_reset |
| AFAD | www.afad.gov.tr | tls_certificate_error |
| Meteoroloji Genel Müdürlüğü | www.mgm.gov.tr | js_api_unavailable |
| Devlet Su İşleri Genel Müdürlüğü | dsi.gov.tr | robots_disallow_all |
| İŞKUR | www.iskur.gov.tr | waf_request_rejected |
| TCDD Taşımacılık A.Ş. | www.tcddtasimacilik.gov.tr | spa_no_parseable_feed |
| ilan.gov.tr | www.ilan.gov.tr | sitemap_404_or_blocked |
| Boğazlıyan Belediyesi | bogazliyan.bel.tr | robots_disallow_all |
| Saraykent Belediyesi | saraykent.bel.tr | http_503 |
| Yozgat Çamlık | www.yozgatcamlik.com | robots_disallow_feed |

Doğrulama: RSS/Atom öncelikli; RSS olmayanlarda HTML liste/detay parser (`govcms`, `belcms`, `belweb`, `saglik`, `cedas`, `genel`). robots.txt, erişim engelleri, TLS, WAF, 404/503 kontrol edildi; engeller aşılmadı. Ulusal kaynaklar (`scope=national`) Yozgat/ilçe anahtar kelimeleriyle filtrelenir.

## 2. Kategoriler
16 kategori eklendi: Yozgat Gündem, İlçeler, Köyler, Belediye Hizmetleri, Tarım ve Hayvancılık, Eğitim, Sağlık, Ekonomi, İş İlanları, Spor, Kültür ve Sanat, Ulaşım, Hava Durumu, Elektrik ve Su Kesintileri, Resmî Duyurular, Afet ve Acil Durum.  
İlçe filtresi: Merkez + 13 ilçe. Landing: `/ilce/[district]`, `/kategori/[slug]`.

## 3. Telif ve hukuki kontroller
İncelenen resmî metinler (https://www.mevzuat.gov.tr/):
- **5846 FSEK m.31** (resmen yayımlanan mevzuat/kararlar), **m.35** (iktibas, kaynak gösterimi), **m.36** (gazete içeriği/günlük haber iktibası; kaynak-tarih-yazar), **m.37** (haber niteliğinde sınırlı kullanım).
- **5187 Basın Kanunu m.4** (iletişim bilgileri, ilk yayın/güncelleme tarihinin değişmemesi), **m.7** (beyanname), **m.10** (içeriklerin 2 yıl muhafazası), **m.14** (düzeltme-cevap, 1 gün), **m.24** (kaynak göstermeden yeniden yayım yasağı).
- **6102 TTK** haksız rekabet, **6698 KVKK**, kişilik hakları ve gerektiğinde **5651**.

Uygulananlar:
1. Kaynak göstermeyi otomatik izin saymayan **copyright gate**; `ALLOW_FULLTEXT=false` varsayılan.
2. `licensed_fulltext` için açık izin yoksa `factual_summary`'ye düşürme.
3. Yerel basın zorunlu `link_only`; röportaj/köşe/özel haber/ajans içeriğinde özet yerine link-only.
4. Görsel izni `permitted` değilse feature image gönderilmez/hotlink yok. Eski arşiv dış görselleri frontend'de temsili görselle değiştirilir (silme yok).
5. 50-100 kelime hedef özet; 40-130 dışı, red yanıtı veya kaynakta olmayan rakam içeren AI özeti reddedilir. **50-100 kelime hukuki güvenli sınır değildir.**
6. Hassas içerik manuel onaya gider (fail-closed).
7. AI erişilemezse link-only fallback; link-only/zayıf sayfalarda noindex, sitemap dışı.
8. Ret/kaldırma sonrası URL kara listeye alınır; audit log tutulur.
9. AI maliyeti: önce deterministik parse/dedupe/filtre; yerel Ollama `gemma3:1b`, ücretli API yok; token/maliyet `/admin/pipeline`'da.

## 4. Mevcut arşiv risk taraması
- Canlı sitemap: **72.116 URL** (45.000 + 27.116).
- Son 120 haberden örnek (tam arşiv değil): 120/120 `otomatik`, 120/120 kaynak bağlantılı; **118/120 dış hotlink görsel** (aa.com.tr, teimg.com, merhabayozgat.com, daktilo.com, yozgatcamlik.com, yozgathakimiyet.com.tr); **9/120** 2.000+ karakter uzun kaynak metni; **7/120** hassas içerik eşleşmesi.
- Toplu silme yapılmadı. Tam tarama: `GHOST_ADMIN_API_KEY=... npm run audit:archive` (rapor `/data/archive-audit.json`); kuyruğa almak: `-- --enqueue --enqueue-limit=200`.

## 5. Hukuki sayfalar + 5187 checklist
Sayfalar: `/yasal/kunye`, `/yasal/iletisim`, `/yasal/icerik-telif-politikasi`, `/yasal/gizlilik`, `/yasal/duzeltme-cevap-hakki`, `/yasal/icerik-kaldirma-talebi` (form + audit log), `/yasal/kvkk`, `/yasal/kullanim-kosullari`.

5187 internet haber sitesi checklist (gerçek bilgi uydurulmadı):
- [ ] Ticari unvan / gerçek kişi bilgisi — kullanıcıdan
- [ ] Tam iş yeri adresi — kullanıcıdan
- [ ] İletişim telefonu — kullanıcıdan
- [ ] Elektronik tebligat (KEP) adresi — kullanıcıdan
- [ ] Yer sağlayıcı adı/adresi — kullanıcıdan
- [ ] Sorumlu müdür bilgisi — kullanıcı/hukukçu
- [ ] Cumhuriyet Başsavcılığı beyannamesi (m.7) — teyit edilmeli
- [ ] 2 yıl içerik muhafazası (m.10) — altyapı/yedek politikası ile teyit
- [x] İlk yayın/güncelleme tarihlerinin değişmemesi — kod destekliyor
- [x] Düzeltme/cevap ve kaldırma kanalları + audit log — hazır
- Not: Hukuki sayfalar tek başına sorumluluğu ortadan kaldırmaz.

## 6. Değiştirilen/eklenen dosyalar
- Registry: `bot/sources.default.json`, `nextjs/src/data/defaultSources.json`.
- Bot: `bot/lib/{constants,text,copyright,dedupe,storage,http,fetchers,ai,ghost,pipeline,archiveAudit}.js`, `bot/index.js`, `bot/entrypoint.sh`, `bot/Dockerfile`, `bot/package.json`, `bot/scripts/audit-archive.js`, `bot/tests/*`.
- Next lib: `ghost.ts`, `pipelineStore.ts`, `sourceDefaults.ts`, `newsConstants.ts`, `tagColors.ts`, `publishToGhost.ts`, `i18n.ts`, `i18n-server.ts`.
- UI: `NewsCard.tsx`, `RemovalRequestForm.tsx`, `LanguageSwitcher.tsx`, `ui/Navbar.tsx`, `layout.tsx`, `haberler/[slug]/page.tsx`, `haberler/page.tsx`, `ilce/[district]/page.tsx`, `kategori/[slug]/page.tsx`, `rss.xml/route.ts`, `api/sitemap/[...path]/route.ts`, `yasal/[slug]/page.tsx`.
- Admin: `admin/{rss-sources,review,copyright,pipeline}/page.tsx`, `api/admin/{rss-sources,review,copyright,pipeline-stats,pipeline/fetch,rss-bot/restart}/route.ts`, `api/content-removal/route.ts`.
- Diğer: `nextjs/src/locales/*`, `nextjs/tests/regression.test.mjs`, `nextjs/package.json`, `nextjs/next.config.js`, `Makefile`.

## 7. Migration ve test sonuçları
- Eski `/data/sources.json` (`{name,url}`) geriye uyumlu; tek seferlik v2 migration (`sources-migration.json` marker + `sources.json.bak-pre-v2`) mevcut kayıtları korur, eksik resmî kaynakları ekler. Eski `processed-guids.json` string kayıtları atlanır; Ghost verisi silinmez. Yeni DB migration yok.
- Bot testleri: **45/45** geçti (`cd bot && npm test`).
- Frontend/admin regresyon: **8/8** geçti (`cd nextjs && npm test`).
- `npx tsc --noEmit`: temiz. `npm run build`: başarılı.
- 38 aktif kaynak canlı fetch smoke testinde yanıt verdi (AFAD TLS zinciri nedeniyle pasif).

## 8. AI maliyet tahmini
- Yerel Ollama, ücretli API yok → **$0 API maliyeti**. İlk taramada üst sınır ~38×10 öğe; link-only yerel basın ve dedupe AI öncesi. Tipik çağrı ~240 token; 300 çağrı ≈ 72.000 token (yerel). Sonraki turlarda sadece yeni içerik.

## 9. Staging / deployment / rollback
- Deployment yapılmadı. Staging planı: DB ve `/data` yedeği → mevcut Next build/bot imajını sakla → deploy → `/admin/rss-sources` migration kontrolü → manuel fetch → `/admin/review`, `/admin/copyright`, `/admin/pipeline`, landing sayfaları, `/rss.xml`, `/sitemap.xml`, `/sitemap-pages.xml`, `/yasal/*` doğrulama.
- Rollback: eski imaj/build + DB dump + `/data` yedeği; yayın politikası değişiklikleri (yerel basın link-only, eski dış görsellerin gizlenmesi) için kullanıcı onayı.

## 10. Kullanıcı/hukukçu onayı gerekenler
1. 5187 künye bilgileri (unvan, adres, telefon, KEP, yer sağlayıcı, sorumlu müdür, beyanname).
2. Eski arşiv dış görsellerin gizlenmesi ve uzun metinli otomatik içeriklerin inceleme kuyruğuna alınması.
3. `robots.txt Disallow: /` kaynaklar ve AFAD için açık izin/uygun erişim.
4. Yerel basınla yazılı telif/özet izni.
5. Hukuki sayfaların avukat incelemesi.

## 11. Commit / deployment
- Commit SHA: **commit yapılmadı** (HEAD `a0e0c07` üzerinde değişiklikler; git kuralı gereği commit/push yok).
- Deployment: **yapılmadı** (staging/production erişimi yoktu).
