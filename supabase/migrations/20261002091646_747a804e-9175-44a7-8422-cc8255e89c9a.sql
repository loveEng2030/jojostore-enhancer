ALTER TABLE public.products ADD COLUMN price numeric(12,2), ADD COLUMN stock_quantity integer, ADD COLUMN min_order_quantity integer NOT NULL DEFAULT 1;
ALTER TABLE public.products ADD CONSTRAINT products_price_nonnegative CHECK (price IS NULL OR price >= 0), ADD CONSTRAINT products_stock_nonnegative CHECK (stock_quantity IS NULL OR stock_quantity >= 0), ADD CONSTRAINT products_min_order_positive CHECK (min_order_quantity >= 1);

CREATE TABLE public.magazine_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title_ar text NOT NULL,
  title_en text NOT NULL DEFAULT '',
  description_ar text NOT NULL DEFAULT '',
  description_en text NOT NULL DEFAULT '',
  image_url text NOT NULL,
  published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.magazine_posts TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.magazine_posts TO authenticated;
GRANT ALL ON public.magazine_posts TO service_role;
ALTER TABLE public.magazine_posts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "visitors read published magazine posts" ON public.magazine_posts FOR SELECT TO anon, authenticated USING (published = true);
CREATE POLICY "admins read all magazine posts" ON public.magazine_posts FOR SELECT TO authenticated USING (private.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "admins create magazine posts" ON public.magazine_posts FOR INSERT TO authenticated WITH CHECK (private.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "admins edit magazine posts" ON public.magazine_posts FOR UPDATE TO authenticated USING (private.has_role(auth.uid(), 'admin'::public.app_role)) WITH CHECK (private.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "admins remove magazine posts" ON public.magazine_posts FOR DELETE TO authenticated USING (private.has_role(auth.uid(), 'admin'::public.app_role));
CREATE TRIGGER magazine_posts_updated_at BEFORE UPDATE ON public.magazine_posts FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();