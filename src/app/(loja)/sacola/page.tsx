import type { Metadata } from "next";
import { describePaymentMethods, siteConfig } from "@/config/site";
import { getProducts } from "@/lib/catalog";
import { CartView, type CartProduct } from "./cart-view";

export const metadata: Metadata = { title: "Sacola", robots: { index: false } };

export default async function CartPage() {
  // Catálogo em cache: a página da sacola só mostra preços atuais do servidor
  const products: CartProduct[] = (await getProducts()).map((p) => ({
    slug: p.slug,
    name: p.name,
    brand: p.brand,
    price_cents: p.price_cents,
    image: p.images[0] ?? null,
    in_stock: p.in_stock,
  }));

  return (
    <section className="py-10">
      <h1 className="font-display text-4xl">Sua sacola</h1>
      <p className="mt-2 text-sm text-soft">
        Confira os produtos e envie tudo de uma vez pelo WhatsApp. Pagamento por {describePaymentMethods(siteConfig.paymentMethods)}, combinado na conversa.
      </p>
      <CartView products={products} />
    </section>
  );
}
