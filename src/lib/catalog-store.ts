import { supabase } from "@/integrations/supabase/client";
import { categories, products as staticProducts, sections, type Product } from "@/lib/data";
import type { SiteCategory, SiteSection } from "@/lib/site-content";

export type CatalogProduct = Product & { dbId?: string };
type CatalogTaxonomy = {
  sections: readonly Pick<SiteSection, "id" | "name" | "nameEn">[];
  categories: readonly Pick<SiteCategory, "id" | "sectionId" | "name" | "nameEn">[];
};

export function categoryLabel(
  categoryId: string,
  taxonomy: CatalogTaxonomy = { sections, categories },
): string {
  const c = taxonomy.categories.find((x) => x.id === categoryId);
  if (!c) return categoryId;
  const s = taxonomy.sections.find((x) => x.id === c.sectionId);
  return s ? `${s.name} - ${c.name}` : c.name;
}

const SIGNED_URL_TTL = 60 * 60 * 24 * 365 * 5;

export async function signedImageUrl(path: string) {
  const { data, error } = await supabase.storage
    .from("product-images")
    .createSignedUrl(path, SIGNED_URL_TTL);
  if (error) throw error;
  return data.signedUrl;
}

export async function fetchCatalog(taxonomy?: CatalogTaxonomy): Promise<CatalogProduct[]> {
  const { data: sessionData } = await supabase.auth.getSession();
  const isSignedIn = Boolean(sessionData.session);

  const [{ data: rows }, hiddenRes, commerceRes] = await Promise.all([
    supabase.from("products").select("*").order("created_at", { ascending: false }),
    // hidden_products is admin-only; anonymous visitors simply get no rows.
    isSignedIn
      ? supabase.from("hidden_products").select("code")
      : Promise.resolve({ data: [] as { code: string }[] }),
    supabase.from("product_commerce").select("*"),
  ]);

  const hiddenCodes = new Set((hiddenRes.data ?? []).map((h) => h.code));

  const added: CatalogProduct[] = (rows ?? []).map((r) => ({
    dbId: r.id,
    code: r.code,
    name: r.name,
    nameEn: r.name_en || r.name,
    categoryId: r.category_id,
    category: categoryLabel(r.category_id, taxonomy),
    colors: r.colors ?? [],
    sizes: r.sizes ?? [],
    image: r.image_url,
    ...(r.color_images ? { colorImages: r.color_images as Partial<Record<string, string>> } : {}),
    ...(r.specs ? { specs: r.specs } : {}),
    isNew: r.is_new,
    price: r.price,
    stockQuantity: r.stock_quantity,
    minOrderQuantity: r.min_order_quantity,
  }));

  const commerce = new Map((commerceRes.data ?? []).map((row) => [row.product_code, row]));
  return [...added, ...staticProducts]
    .filter((p) => !hiddenCodes.has(p.code))
    .map((p) => {
      const sale = commerce.get(p.code);
      return sale ? { ...p, price: sale.price, stockQuantity: sale.stock_quantity, minOrderQuantity: sale.min_order_quantity } : p;
    });
}

export async function fetchHiddenCodes(): Promise<string[]> {
  const { data } = await supabase.from("hidden_products").select("code");
  return (data ?? []).map((h) => h.code);
}
