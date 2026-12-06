import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom"; // read the search text from the page address
import axios from "axios";
import { Productcard } from "./ProductCard";

interface ApiProduct {
  id: number;
  name: string;
  price: number | string;
  image_type: string | null;
  ratings?: number | string | null; // UPDATED: rating from the API (0 to 5), optional
}
const API_URL = import.meta.env.VITE_API_URL;

// UPDATED: turns the API value into a number, or undefined when there is no usable rating
function parseRating(value: ApiProduct["ratings"]): number | undefined {
  if (value === null || value === undefined || value === "") return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
}

export function Productlist() {
  const [products, setProducts] = useState<ApiProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchParams] = useSearchParams();
  const search = (searchParams.get("q") ?? "").trim(); // what the customer typed in the search bar

  useEffect(() => {
    async function loadProducts() {
      try {
        const response = await axios.get<ApiProduct[]>(`${API_URL}/products`);
        setProducts(response.data);
      } catch {
        setError("Could not load products");
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, []);

  if (loading) return <p className="p-8 text-center">Loading...</p>;
  if (error) return <p className="p-8 text-center text-red-600">{error}</p>;

  // keep only the products whose name contains every word that was typed (ignores capital letters)
  const terms = search.toLowerCase().split(/\s+/).filter(Boolean);
  const visibleProducts = products.filter((product) =>
    terms.every((term) => product.name.toLowerCase().includes(term))
  );

  // message when nothing matches
  if (visibleProducts.length === 0) {
    return (
      <p className="p-8 text-center font-semibold text-[#001845]/70">
        {search ? `No products found for “${search}”. Try a different word.` : "No products available."}
      </p>
    );
  }

  return (
    <>
      {/* result count while searching */}
      {search && (
        <p
          aria-live="polite"
          className="mx-auto max-w-6xl px-6 pt-6 text-sm font-semibold text-[#001845]/70"
        >
          {visibleProducts.length} result{visibleProducts.length === 1 ? "" : "s"} for “{search}”
        </p>
      )}

      <div className="Product-List mx-auto grid max-w-6xl grid-cols-1 gap-4 px-6 py-8 sm:grid-cols-2 lg:grid-cols-4">
        {visibleProducts.map((product) => (
          <Productcard
            key={product.id}
            product={{
              id: product.id,
              name: product.name,
              price: Number(product.price),
              image: product.image_type
                ? `${API_URL}/products/${product.id}/image`
                : undefined,
              ratings: parseRating(product.ratings), // UPDATED: passed to the card
            }}
          />
        ))}
      </div>
    </>
  );
}