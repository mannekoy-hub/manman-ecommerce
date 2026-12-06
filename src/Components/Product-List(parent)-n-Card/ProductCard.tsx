import { useState } from "react"; // for the "adding" state
import { useNavigate } from "react-router-dom";
import { useCart } from "../../context/CartContext";

interface ProductcardProps {
    product: {
        id: number;
        name: string;
        price: number;
        image?: string;
        ratings?: number; // 0 to 5, shows "No ratings yet" when missing
    };
}

function Stars({ value }: { value: number }) {
    const filled = Math.round(Math.min(5, Math.max(0, value)));
    return (
        <span aria-hidden="true" className="flex text-sm leading-none">
            {[1, 2, 3, 4, 5].map((n) => (
                <span key={n} className={n <= filled ? "text-amber-400" : "text-slate-200"}>
                    ★
                </span>
            ))}
        </span>
    );
}

export function Productcard({ product }: ProductcardProps) {
    const { addToCart } = useCart();
    const navigate = useNavigate();
    const [adding, setAdding] = useState(false); // true while adding to the cart

    const handleAddToCart = async () => {
        // only logged-in users have a cart, others go to login
        if (!localStorage.getItem("token")) {
            navigate("/login");
            return;
        }
        if (adding) return; // ignore double clicks
        setAdding(true);
        try {
            // the server looks up the name and price, so we send only the id
            await addToCart({ id: product.id });
        } finally {
            setAdding(false);
        }
    };

    return (
        // UPDATED: no border, bigger radius, soft navy shadow like the cart rows
        <div className="flex flex-col rounded-3xl bg-white p-3 shadow-[0_8px_24px_rgba(0,24,69,0.50)] transition duration-200 hover:shadow-[0_12px_32px_rgba(0,24,69,5.2)]">
            {/* UPDATED: light blue image background like the cart thumbnails */}
            <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl bg-blue-50">
                {product.image && (
                    <img
                        src={product.image}
                        alt={product.name}
                        className="h-full w-full object-contain p-2"
                    />
                )}
            </div>

            <div className="flex flex-1 flex-col pt-3">
                {/* UPDATED: heavier title */}
                <h3 title={product.name} className="truncate text-sm font-extrabold text-[#001845]">
                    {product.name}
                </h3>

                <div className="mt-1 flex items-center gap-1.5">
                    {product.ratings !== undefined ? (
                        <span
                            className="flex items-center gap-1.5"
                            aria-label={`Rated ${product.ratings} out of 5`}
                        >
                            <Stars value={product.ratings} />
                            <span className="text-xs font-bold text-slate-500">
                                {product.ratings.toFixed(1)}
                            </span>
                        </span>
                    ) : (
                        <span className="text-xs font-semibold text-slate-400">No ratings yet</span>
                    )}
                </div>

                {/* UPDATED: heavier price */}
                <p className="mt-2 text-lg font-extrabold text-[#001845]">Php {product.price}</p>

                {/* UPDATED: pill-shaped button, same size */}
                <button
                    type="button"
                    disabled={adding}
                    onClick={(e) => {
                        e.stopPropagation();
                        handleAddToCart();
                    }}
                    className="mt-3 w-full cursor-pointer rounded-full bg-blue-700 px-4 py-2.5 text-sm font-bold text-white transition duration-200 hover:bg-[#001845] focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {adding ? "Adding..." : "Add to Cart"}
                </button>
            </div>
        </div>
    );
}