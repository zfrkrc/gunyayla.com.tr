import test from "node:test"
import assert from "node:assert/strict"
import { normalizeText, canonicalizeUrl, titleSimilarity, classifyCategory, detectDistrict, isYozgatRelated, detectSensitive, numbersSupported, makeSlug, cleanTitle } from "../lib/text.js"

test("Türkçe normalizasyon ve slug", () => {
  assert.equal(normalizeText("Yozgat'ın Çekerek ilçesinde Şefaatli"), "yozgat in cekerek ilcesinde sefaatli")
  assert.equal(makeSlug("Yozgat'ta Tarım ve Hayvancılık Desteği"), "yozgat-tarim-hayvancilik-destegi")
  assert.equal(cleanTitle("YOZGAT VALİLİĞİ - 2026 Yılı Duyurusu"), "2026 Yılı Duyurusu")
})

test("canonical URL takip parametrelerini temizler", () => {
  assert.equal(canonicalizeUrl("http://www.Example.com/haber/?utm_source=x&ref=gunyayla&id=2#yorum"), "https://example.com/haber?id=2")
})

test("başlık benzerliği aynı olayı yakalar, farklıyı ayırır", () => {
  assert.ok(titleSimilarity("Sarıkaya'da hayvancılıkta dikkat çeken çalışma", "Sarıkaya hayvancılık çalışması dikkat çekti") > 0.6)
  assert.ok(titleSimilarity("Sarıkaya'da hayvancılıkta dikkat çeken çalışma", "Yozgat'ta asfalt çalışması tamamlandı") < 0.2)
})

test("kategori sınıflandırma deterministik", () => {
  assert.equal(classifyCategory("resmi-duyurular", "Yozgat'ta planlı elektrik kesintisi", ""), "elektrik-su-kesintileri")
  assert.equal(classifyCategory("resmi-duyurular", "AFAD deprem tatbikatı", ""), "afet-acil-durum")
  assert.equal(classifyCategory("gundem", "Yozgat Bozok Üniversitesi öğrenci alımı", ""), "egitim")
  assert.equal(classifyCategory("gundem", "Yozgatspor maçı kazandı", ""), "spor")
})

test("ilçe tespiti kaynak ve metinden yapılır", () => {
  assert.equal(detectDistrict("Sorgun", "Bir duyuru"), "sorgun")
  assert.equal(detectDistrict("Merkez", "Çekerek ilçesinde yeni hizmet binası"), "cekerek")
  assert.equal(detectDistrict(null, "Yozgat merkezde toplantı"), "merkez")
})

test("ulusal kaynak Yozgat filtresi", () => {
  assert.equal(isYozgatRelated("Ankara'da yeni kanun yayımlandı"), false)
  assert.equal(isYozgatRelated("Yozgat ve Sorgun'da yağış bekleniyor"), true)
  assert.equal(isYozgatRelated("Akdağmadeni ilçesinde duyuru"), true)
})

test("hassas içerik tespiti", () => {
  assert.ok(detectSensitive("Çocuk mağdur hakkında soruşturma").length > 0)
  assert.equal(detectSensitive("Belediye arsa ihalesi ilanı").length, 0)
})

test("AI özetindeki desteklenmeyen rakam reddedilir", () => {
  assert.equal(numbersSupported("Toplantı 500 kişiyle yapıldı", "Toplantıya 500 kişi katıldı"), true)
  assert.equal(numbersSupported("Toplantı 750 kişiyle yapıldı", "Toplantıya 500 kişi katıldı"), false)
})
