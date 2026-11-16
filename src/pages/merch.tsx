import { GetStaticProps } from "next";
import shuffle from "lodash.shuffle";

import { printful } from "../lib/printful-client";
import { formatVariantName } from "../lib/format-variant-name";
import { getSelfProducts } from "../lib/self-merch";
import type { StoreProduct } from "../types";

import ProductGrid from "../components/ProductGrid";

type MerchPageProps = {
  products: StoreProduct[];
};

const Merch: React.FC<MerchPageProps> = ({ products }) => {
  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <h1 className="text-3xl font-bold mb-4">Merch</h1>
      <p className="text-lg text-gray-400 mb-6">
        Browse and purchase our exclusive merchandise.
      </p>
      {products && products.length > 0 ? (
        <ProductGrid products={products} />
      ) : (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">
            New merch is on the way. Please check back soon!
          </p>
        </div>
      )}
    </div>
  );
};

const UNAVAILABLE_STATUSES = [
  "discontinued",
  "out_of_stock",
  "temporary_out_of_stock",
];

const fetchPrintfulProducts = async (): Promise<StoreProduct[]> => {
  if (!process.env.PRINTFUL_API_KEY) {
    console.warn("PRINTFUL_API_KEY not found, skipping Printful products");
    return [];
  }

  try {
    const { result: productIds } = await printful.get("sync/products");

    const allProducts = await Promise.all(
      productIds.map(async ({ id }) => await printful.get(`sync/products/${id}`))
    );

    return allProducts
      .map(({ result: { sync_product, sync_variants } }): StoreProduct => ({
        id: String(sync_product.id),
        name: sync_product.name,
        fulfillment: "printful",
        variants: sync_variants
          .filter((v) => !v.is_ignored)
          .map((v) => ({
            id: v.external_id,
            name: formatVariantName(v.name),
            price: Number(v.retail_price),
            currency: v.currency || "USD",
            image:
              v.files?.find(({ type }) => type === "preview")?.preview_url ??
              sync_product.thumbnail_url ??
              null,
            url: `/api/products/${v.external_id}`,
            available: !UNAVAILABLE_STATUSES.includes(v.availability_status),
          })),
      }))
      .filter((p) => p.variants.length > 0);
  } catch (error) {
    // Return no Printful products instead of failing the build.
    console.error("Error fetching products from Printful:", error);
    return [];
  }
};

export const getStaticProps: GetStaticProps<MerchPageProps> = async () => {
  const printfulProducts = await fetchPrintfulProducts();

  return {
    props: {
      // Limited runs first, in the order listed in content/merch.json.
      products: [...getSelfProducts(), ...shuffle(printfulProducts)],
    },
    // Re-fetch Printful at most every 10 minutes so product changes there
    // show up without a redeploy.
    revalidate: 600,
  };
};

export default Merch;
