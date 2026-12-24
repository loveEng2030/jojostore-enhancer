import { useState } from "react";
import { BadgeCheck, Minus, Plus } from "lucide-react";
import { colorHex, productWaLink, type Product } from "@/lib/data";
import { useI18n } from "@/lib/i18n";
import { useTaxonomy } from "@/lib/site-content";
import { Button } from "@/components/ui/button";
import { ImageLightbox, ImageZoomHint } from "@/components/site/ImageLightbox";

export function ProductCard({ product }: { product: Product }) {
  const { t, tx, tColor } = useI18n();
  const { categories } = useTaxonomy();
  const cat = categories.find((c) => c.id === product.categoryId);
  const name = tx(product.name, product.nameEn);
  const [selectedColor, setSelectedColor] = useState(product.colors[0] ?? "");
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const min = Math.max(1, product.minOrderQuantity ?? 1);
  const stock = product.stockQuantity;
  const unavailable = stock !== undefined && stock !== null && stock < min;
  const [quantity, setQuantity] = useState(min);
  const safeQuantity = Math.min(Math.max(quantity, min), stock ?? Infinity);
  const selectedImage = product.colorImages?.[selectedColor] ?? product.image;

  return (
    <article className="group overflow-hidden rounded-3xl bg-card ring-1 ring-border transition-shadow hover:shadow-xl hover:shadow-foreground/5">
      <div className="relative aspect-[4/5] overflow-hidden">
        <Button
          type="button"
          variant="ghost"
          onClick={() => setLightboxOpen(true)}
          className="group absolute inset-0 z-0 h-full w-full rounded-none p-0"
          aria-label={`${t("common.viewImage")} — ${name}`}
        >
        <img
          key={selectedImage}
          src={selectedImage}
          alt={name}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-all duration-300 group-hover:scale-105"
        />
          <ImageZoomHint />
        </Button>
        <div className="pointer-events-none absolute end-3 top-3 z-10 flex gap-2">
          <span className="rounded-full bg-card/95 px-3 py-1 text-xs font-bold text-foreground ring-1 ring-border">
            Code {product.code.split("-")[1]}
          </span>
          {product.isNew && (
            <span className="rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">
              {t("common.new")}
            </span>
          )}
        </div>
      </div>

      <div className="space-y-3 p-5">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{cat ? tx(cat.name, cat.nameEn) : product.category}</span>
          <span className="font-bold text-primary" dir="ltr">
            {product.code}
          </span>
        </div>

        <h3 className="font-heading text-base font-bold leading-snug">
          {name}
        </h3>

        <div className="flex flex-wrap gap-1.5">
          {product.colors.map((c) => (
            <Button
              key={c}
              type="button"
              variant="outline"
              onClick={() => setSelectedColor(c)}
              aria-pressed={selectedColor === c}
              title={product.colorImages?.[c] ? `${t("common.showColor")} ${tColor(c)}` : tColor(c)}
              className={`h-8 rounded-full px-2.5 text-xs ${
                selectedColor === c ? "border-primary bg-primary/10 text-primary ring-1 ring-primary" : "text-muted-foreground"
              }`}
            >
              <span
                className="h-3.5 w-3.5 rounded-full ring-1 ring-border"
                style={{ backgroundColor: colorHex[c] ?? "#ddd" }}
              />
              {tColor(c)}
            </Button>
          ))}
        </div>


        {product.specs && (
          <ul className="space-y-1 rounded-xl bg-muted/50 p-3 text-xs leading-relaxed text-muted-foreground">
            {product.specs
              .split("\n")
              .map((l) => l.trim())
              .filter(Boolean)
              .map((l, i) => (
                <li key={i} className="flex gap-1.5">
                  <span className="text-primary">•</span>
                  {l}
                </li>
              ))}
          </ul>
        )}

        <div className="flex flex-wrap gap-1.5">
          {product.sizes.map((s) => (
            <span
              key={s}
              className="flex h-8 min-w-8 items-center justify-center rounded-lg border border-border px-2 text-xs font-bold text-foreground"
            >
              {s}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3 border-t border-border pt-4 text-sm">
          <div><span className="block text-xs text-muted-foreground">{t("product.price")}</span><strong className="font-heading text-lg text-primary">{product.price == null ? t("product.askPrice") : `${product.price.toLocaleString()} ج.م`}</strong></div>
          <div><span className="block text-xs text-muted-foreground">{t("product.stock")}</span><strong>{stock == null ? t("product.contactStock") : `${stock} ${t("product.pieces")}`}</strong></div>
        </div>
        <p className="text-xs text-muted-foreground">{t("product.minOrder")}: {min} {t("product.pieces")}</p>
        {!unavailable && <div className="flex items-center justify-between gap-3">
          <label htmlFor={`qty-${product.code}`} className="text-xs font-bold">{t("product.quantity")}</label>
          <div className="flex h-9 items-center rounded-md border border-border">
            <Button type="button" variant="ghost" size="icon" className="h-8 w-8" aria-label="تقليل الكمية" onClick={() => setQuantity(Math.max(min, safeQuantity - 1))} disabled={safeQuantity <= min}><Minus className="h-4 w-4" /></Button>
            <input id={`qty-${product.code}`} type="number" min={min} max={stock ?? undefined} value={quantity} onChange={(e) => { const next = Number(e.target.value); setQuantity(Number.isFinite(next) ? next : min); }} onBlur={() => setQuantity(unavailable ? min : safeQuantity)} className="w-12 bg-transparent text-center text-sm outline-none" aria-label={t("product.quantity")} />
            <Button type="button" variant="ghost" size="icon" className="h-8 w-8" aria-label="زيادة الكمية" onClick={() => setQuantity(safeQuantity + 1)} disabled={stock != null && safeQuantity >= stock}><Plus className="h-4 w-4" /></Button>
          </div>
        </div>}
        <div className="flex items-center justify-between gap-2 pt-1">
          {unavailable ? <span className="font-bold text-destructive">{t("product.outOfStock")}</span> : <Button asChild className="rounded-full"><a href={productWaLink(product, safeQuantity, selectedColor)} target="_blank" rel="noreferrer">{t("common.orderNow")}</a></Button>}
          {!unavailable && <span className="flex items-center gap-1 text-xs font-medium text-primary"><BadgeCheck className="h-4 w-4" />{t("common.available")}</span>}
        </div>
      </div>
      <ImageLightbox
        src={selectedImage}
        alt={`${name} — ${tColor(selectedColor)}`}
        open={lightboxOpen}
        onOpenChange={setLightboxOpen}
      />
    </article>
  );
}
