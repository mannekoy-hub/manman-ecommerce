import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom"; 
import axios from "axios";
import { Productcard } from "./Product-List(parent)-n-Card/ProductCard";
import { Searchbar } from "./SearchBar";

const API = import.meta.env.VITE_API_URL;

interface ApiProduct {
  id: number;
  name: string;
  price: number | string;
  image_type: string | null;
  category_id?: number | null; // UPDATED
}

interface ApiCategory {
  id: number;
  name: string;
}

type SortKey = "default" | "price-asc" | "price-desc" | "name"; // UPDATED

export function CategoryContent() {
  const [products, setProducts] = useState<ApiProduct[]>([]);
  const [categories, setCategories] = useState<ApiCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchParams, setSearchParams] = useSearchParams();

  const search = (searchParams.get("q") ?? "").trim();
  const categoryId = searchParams.get("category") ?? ""; // "" means All
  const sort = (searchParams.get("sort") ?? "default") as SortKey;

  // UPDATED: load products and categories once
  useEffect(() => {
    async function load() {
      try {
        const [p, c] = await Promise.all([
          axios.get<ApiProduct[]>(`${API}/products`),
          axios.get<ApiCategory[]>(`${API}/categories`),
        ]);
        setProducts(p.data);
        setCategories(c.data);
      } catch {
        setError("Could not load products");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);


  function updateParam(key: string, value: string) {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value) next.set(key, value);
        else next.delete(key);
        return next;
      },
      { replace: true }
    );
  }

  // UPDATED: filter by category and search words, then sort
  const visibleProducts = useMemo(() => {
    const terms = search.toLowerCase().split(/\s+/).filter(Boolean);
    const list = products.filter((p) => {
      const inCategory = !categoryId || String(p.category_id) === categoryId;
      const matchesSearch = terms.every((t) => p.name.toLowerCase().includes(t));
      return inCategory && matchesSearch;
    });

    if (sort === "price-asc") list.sort((a, b) => Number(a.price) - Number(b.price));
    else if (sort === "price-desc") list.sort((a, b) => Number(b.price) - Number(a.price));
    else if (sort === "name") list.sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [products, categoryId, search, sort]);

  const tabBase =
    "shrink-0 cursor-pointer rounded-full border px-4 py-2 text-sm font-bold transition duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 active:scale-95";
  const tabOn = "border-[#001845] bg-[#001845] text-white";
  const tabOff = "border-gray-300 bg-white text-[#001845] hover:border-[#001845] hover:bg-sky-50";

  return (
    <main className="mx-auto max-w-6xl px-4 pt-6 pb-8 sm:px-6"> {/* UPDATED: no pb-24 here, BottomNav already adds it to the body */}
      <h1 className="text-3xl font-black text-[#001845] sm:text-4xl">Categories</h1>

      {/* Search */}
      <div className="mt-4">
        <Searchbar />
      </div>

      {/* Category tabs (scroll sideways on phones) */}
      <div
        className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0"
        role="tablist"
        aria-label="Product categories"
      >
        <button
          type="button"
          role="tab"
          aria-selected={categoryId === ""}
          onClick={() => updateParam("category", "")}
          className={`${tabBase} ${categoryId === "" ? tabOn : tabOff}`}
        >
          All
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            type="button"
            role="tab"
            aria-selected={categoryId === String(c.id)}
            onClick={() => updateParam("category", String(c.id))}
            className={`${tabBase} ${categoryId === String(c.id) ? tabOn : tabOff}`}
          >
            {c.name}
          </button>
        ))}
      </div>

      {/* Count + sort */}
      <div className="mt-3 flex items-center justify-between gap-3">
        <p aria-live="polite" className="text-sm font-semibold text-[#001845]/70">
          {loading
            ? "Loading..."
            : `${visibleProducts.length} product${visibleProducts.length === 1 ? "" : "s"}${
                search ? ` for “${search}”` : ""
              }`}
        </p>
        <label className="flex items-center gap-2 text-sm font-semibold text-[#001845]">
          Sort
          <select
            value={sort}
            onChange={(e) => updateParam("sort", e.target.value === "default" ? "" : e.target.value)}
            className="cursor-pointer rounded-full border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <option value="default">Featured</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
            <option value="name">Name: A to Z</option>
          </select>
        </label>
      </div>

      {/* Content */}
      {error ? (
        <p className="p-8 text-center font-semibold text-red-600">{error}</p>
      ) : loading ? (
        // UPDATED: loading skeleton
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-64 animate-pulse rounded-2xl bg-sky-50" />
          ))}
        </div>
      ) : visibleProducts.length === 0 ? (
        <p className="p-8 text-center font-semibold text-[#001845]/70">
          No products found. Try another category or search word.
        </p>
      ) : (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {visibleProducts.map((product) => (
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
    </main>
  );
}