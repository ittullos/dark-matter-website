import Product from "./Product";

import type { StoreProduct } from "../types";

// Wishlists saved in the browser before the StoreProduct shape existed hold
// raw Printful data; skip anything that can't render rather than crashing.
const isRenderable = (p: any): p is StoreProduct =>
  p &&
  Array.isArray(p.variants) &&
  p.variants.length > 0 &&
  p.variants.every((v) => v && v.id && typeof v.price === "number");

const ProductGrid = ({ products }: { products: StoreProduct[] }) => {
  const renderable = (products ?? []).filter(isRenderable);
  if (renderable.length === 0) return null;

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {renderable.map((product) => (
        <Product key={product.id} {...product} />
      ))}
    </div>
  );
};

export default ProductGrid;
