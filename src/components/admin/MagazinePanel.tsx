import { useEffect, useState } from "react";
import { Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { signedImageUrl } from "@/lib/catalog-store";
import { Button } from "@/components/ui/button";

type Post = {
  id: string;
  title_ar: string;
  title_en: string;
  description_ar: string;
  description_en: string;
  image_url: string;
  published: boolean;
};

const empty = { title_ar: "", title_en: "", description_ar: "", description_en: "", published: true };

export function MagazinePanel() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState<Post | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const reload = async () => {
    const { data } = await supabase.from("magazine_posts").select("*").order("created_at", { ascending: false });
    setPosts(data ?? []);
  };
  useEffect(() => { void reload(); }, []);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.title_ar.trim() || (!editing && !file)) { setMessage("اكتب العنوان واختر صورة"); return; }
    setBusy(true); setMessage("");
    try {
      let imageUrl = editing?.image_url ?? "";
      if (file) {
        const ext = file.name.split(".").pop() ?? "jpg";
        const path = `magazine/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
        const { error } = await supabase.storage.from("product-images").upload(path, file, { cacheControl: "31536000" });
        if (error) throw error;
        imageUrl = await signedImageUrl(path);
      }
      const payload = { ...form, title_en: form.title_en.trim() || form.title_ar.trim(), image_url: imageUrl };
      const result = editing
        ? await supabase.from("magazine_posts").update(payload).eq("id", editing.id)
        : await supabase.from("magazine_posts").insert(payload);
      if (result.error) throw result.error;
      setForm(empty); setEditing(null); setFile(null); setMessage(editing ? "تم تعديل المنشور" : "تمت إضافة المنشور"); await reload();
    } catch { setMessage("حصلت مشكلة أثناء الحفظ، جرّب تاني"); }
    setBusy(false);
  };

  const startEdit = (post: Post) => { setEditing(post); setForm({ title_ar: post.title_ar, title_en: post.title_en, description_ar: post.description_ar, description_en: post.description_en, published: post.published }); setFile(null); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const cancel = () => { setEditing(null); setForm(empty); setFile(null); setMessage(""); };
  const remove = async (id: string) => { setBusy(true); await supabase.from("magazine_posts").delete().eq("id", id); await reload(); setBusy(false); };

  return <div>
    <form onSubmit={submit} className="space-y-4 rounded-3xl bg-card p-6 ring-1 ring-border">
      <div className="flex items-center justify-between"><h2 className="font-heading text-xl font-bold">{editing ? "تعديل منشور" : "إضافة منشور للمجلة"}</h2>{editing && <Button type="button" variant="ghost" size="icon" onClick={cancel} aria-label="إلغاء التعديل"><X className="h-4 w-4" /></Button>}</div>
      <div className="grid gap-3 md:grid-cols-2">
        <input value={form.title_ar} onChange={(e) => setForm((v) => ({ ...v, title_ar: e.target.value }))} placeholder="العنوان بالعربي" className="rounded-2xl border border-border bg-background px-4 py-3 text-sm" />
        <input value={form.title_en} onChange={(e) => setForm((v) => ({ ...v, title_en: e.target.value }))} placeholder="العنوان بالإنجليزي" className="rounded-2xl border border-border bg-background px-4 py-3 text-sm" />
        <textarea value={form.description_ar} onChange={(e) => setForm((v) => ({ ...v, description_ar: e.target.value }))} rows={5} placeholder="محتوى المنشور بالعربي" className="rounded-2xl border border-border bg-background px-4 py-3 text-sm" />
        <textarea value={form.description_en} onChange={(e) => setForm((v) => ({ ...v, description_en: e.target.value }))} rows={5} placeholder="محتوى المنشور بالإنجليزي" className="rounded-2xl border border-border bg-background px-4 py-3 text-sm" />
        <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="rounded-2xl border border-border bg-background px-4 py-2.5 text-sm" />
        <label className="flex items-center gap-2 text-sm font-bold"><input type="checkbox" checked={form.published} onChange={(e) => setForm((v) => ({ ...v, published: e.target.checked }))} /> منشور للزوار</label>
      </div>
      {message && <p className="text-sm font-bold text-primary">{message}</p>}
      <Button type="submit" disabled={busy} className="rounded-full">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}{editing ? "حفظ التعديل" : "إضافة المنشور"}</Button>
    </form>
    <div className="mt-8 grid gap-4 sm:grid-cols-2">{posts.map((post) => <article key={post.id} className="overflow-hidden rounded-2xl bg-card ring-1 ring-border"><img src={post.image_url} alt={post.title_ar} className="aspect-[16/9] w-full object-cover" /><div className="p-4"><div className="flex items-start justify-between gap-3"><div><p className="font-bold">{post.title_ar}</p><p className="mt-1 text-xs text-muted-foreground">{post.published ? "منشور" : "مسودة"}</p></div><div className="flex"><Button type="button" variant="ghost" size="icon" onClick={() => startEdit(post)} aria-label="تعديل"><Pencil className="h-4 w-4" /></Button><Button type="button" variant="ghost" size="icon" onClick={() => remove(post.id)} disabled={busy} aria-label="حذف"><Trash2 className="h-4 w-4 text-destructive" /></Button></div></div></div></article>)}</div>
  </div>;
}