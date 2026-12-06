import { useEffect, useState } from "react";
import axios from "axios";
import { Productcard } from "./ProductCard";

const API = import.meta.env.VITE_API_URL;

interface ApiProduct {
  id: number;
  name: string;
  price: number | string;
  image_type: string | null;
}

export default function FeaturedProducts() {
  const [products, setProducts] = useState<ApiProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios
      .get<ApiProduct[]>(`${API}/products`)
      .then((res) => {
        setProducts(res.data.slice(0, 8));
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, []);

  return (
    <section className="mb-12">
      <h2 className="text-3xl font-black text-[#001845] mb-6 sm:mb-8">Featured</h2>
      {loading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-64 animate-pulse rounded-2xl bg-sky-50" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {products.map((product) => (
            <Productcard
              key={product.id}
              product={{
                id: product.id,
                name: product.name,
                price: Number(product.price),
                image: product.image_type ? `${API}/products/${product.id}/image` : undefined,
              }}
            />
          ))}
        </div>
      )}
    </section>
  );
}
