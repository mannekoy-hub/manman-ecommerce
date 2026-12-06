import { Link } from "react-router-dom";

export default function CategorySection() {
  const categories = [
    { name: "Electronics", to: "/category?category=1" },
    { name: "Fashion", to: "/category?category=2" },
    { name: "Home & Living", to: "/category?category=3" },
    { name: "Sports", to: "/category?category=4" },
    { name: "Foods", to: "/category?category=5" },
    { name: "Books", to: "/category?category=6" },
  ];

  return (
    <section className="mb-12">
      <h2 className="text-3xl font-black text-[#001845] mb-6 sm:mb-8">Shop by category</h2>
      <div className="flex flex-wrap gap-3">
        {categories.map((cat) => (
          <Link
            key={cat.name}
            to={cat.to}
            className="px-6 py-3 rounded-full border-2 border-blue-600 text-[#001845] font-bold text-sm uppercase tracking-wide transition hover:bg-blue-600 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            {cat.name}
          </Link>
        ))}
      </div>
    </section>
  );
}
