import { AdDisplay } from "@/components/AdDisplay"

export function ProductShowcase() {
  return (
    <section className="mt-10" aria-label="Ürünlerimiz">
      <div className="flex items-center gap-3 mb-5">
        <span className="w-1 h-6 bg-primary rounded-full" />
        <h2 className="text-lg font-bold text-gray-100">Ürünlerimiz</h2>
        <div className="flex-1 border-t border-white/10" />
      </div>
      <AdDisplay category="urunler" />
    </section>
  )
}
