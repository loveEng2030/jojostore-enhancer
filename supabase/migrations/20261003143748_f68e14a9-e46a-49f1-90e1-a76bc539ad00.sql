CREATE TABLE public.product_commerce (
  product_code text PRIMARY KEY,
  price numeric(12,2),
  stock_quantity integer,
  min_order_quantity integer NOT NULL DEFAULT 1,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT product_commerce_price_nonnegative CHECK (price IS NULL OR price >= 0),
  CONSTRAINT product_commerce_stock_nonnegative CHECK (stock_quantity IS NULL OR stock_quantity >= 0),
  CONSTRAINT product_commerce_min_order_positive CHECK (min_order_quantity >= 1)
);
GRANT SELECT ON public.product_commerce TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.product_commerce TO authenticated;
GRANT ALL ON public.product_commerce TO service_role;
ALTER TABLE public.product_commerce ENABLE ROW LEVEL SECURITY;
CREATE POLICY "product commerce public read" ON public.product_commerce FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "admins create product commerce" ON public.product_commerce FOR INSERT TO authenticated WITH CHECK (private.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "admins update product commerce" ON public.product_commerce FOR UPDATE TO authenticated USING (private.has_role(auth.uid(), 'admin'::public.app_role)) WITH CHECK (private.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "admins delete product commerce" ON public.product_commerce FOR DELETE TO authenticated USING (private.has_role(auth.uid(), 'admin'::public.app_role));
CREATE TRIGGER product_commerce_updated_at BEFORE UPDATE ON public.product_commerce FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();