import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { BookOpen } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";

type Post = { id: string; title_ar: string; title_en: string; description_ar: string; description_en: string; image_url: string; created_at: string };

export const Route = createFileRoute("/magazine")({
  head: () => ({ meta: [
    { title: "مجلة جوجو | صيحات ونصائح الموضة" },
    { name: "description", content: "مجلة جوجو للأزياء: أحدث الصيحات، التشكيلات، والنصائح لتجار الملابس." },
    { property: "og:title", content: "مجلة جوجو | جوجو ستور" },
    { property: "og:description", content: "اكتشف أحدث منشورات وصيحات جوجو ستور." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: MagazinePage,
});

function MagazinePage() {
  const { tx } = useI18n();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => { let alive = true; supabase.from("magazine_posts").select("*").eq("published", true).order("created_at", { ascending: false }).then(({ data }) => { if (alive) { setPosts(data ?? []); setLoaded(true); } }); return () => { alive = false; }; }, []);
  return <main className="mx-auto max-w-6xl px-4 pb-8 pt-32">
    <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-xs font-bold text-primary"><BookOpen className="h-4 w-4" /> مجلة جوجو</span>
    <h1 className="mt-4 font-heading text-4xl font-extrabold md:text-5xl">مجلة جوجو</h1>
    <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground md:text-base">أحدث صيحات الموضة، تشكيلات جوجو، ونصائح مختارة للتجار.</p>
    {loaded && posts.length === 0 ? <p className="mt-12 rounded-2xl bg-card p-10 text-center text-muted-foreground ring-1 ring-border">قريبًا أول عدد من مجلة جوجو.</p> : <div className="mt-10 grid gap-6 md:grid-cols-2">{posts.map((post, index) => <article key={post.id} className={index === 0 ? "md:col-span-2" : ""}><div className={index === 0 ? "grid overflow-hidden rounded-2xl bg-card ring-1 ring-border md:grid-cols-2" : "overflow-hidden rounded-2xl bg-card ring-1 ring-border"}><img src={post.image_url} alt={tx(post.title_ar, post.title_en)} className={index === 0 ? "h-full min-h-80 w-full object-cover" : "aspect-[16/9] w-full object-cover"} /><div className="p-6 md:p-8"><p className="text-xs font-bold text-primary">{new Date(post.created_at).toLocaleDateString("ar-EG")}</p><h2 className="mt-3 font-heading text-2xl font-extrabold">{tx(post.title_ar, post.title_en)}</h2><p className="mt-4 whitespace-pre-line text-sm leading-7 text-muted-foreground">{tx(post.description_ar, post.description_en)}</p></div></div></article>)}</div>}
  </main>;
}