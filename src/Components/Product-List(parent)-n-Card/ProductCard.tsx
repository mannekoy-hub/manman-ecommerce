import { useState } from "react"; // UPDATED: for the modal and "adding" states
import { useNavigate } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { ProductModal } from "./ProductModal"; // UPDATED: the details modal (same folder as this file)

interface ProductcardProps {
    product: {
        id: number;
        name: string;
        price: number;
        image?: string;
        ratings?: number;
        description?: string; // UPDATED: optional, shown in the modal if your products have one
    };
}

const buttonBase =
    "flex-1 cursor-pointer rounded-full px-4 py-2.5 text-sm font-bold transition duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60";

export function Productcard({ product }: ProductcardProps) {
    const { addToCart } = useCart();
    const navigate = useNavigate();
    const [showDetails, setShowDetails] = useState(false); // UPDATED: is the modal open?
    const [adding, setAdding] = useState(false); // UPDATED: true while adding to the cart

    // UPDATED: one shared function used by the card button and the modal button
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
        <div className="group relative flex flex-col overflow-hidden rounded-2xl border-y-4 border-blue-600 bg-white shadow-[0_4px_20px_rgba(0,24,69,0.50)] transition duration-300 hover:-translate-y-1 hover:shadow-xl">
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-sky-50 ">
                {product.image && (
                    <img
                        src={product.image}
                        alt={product.name}
                        className="h-full w-full object-contain transition duration-300"
                    />
                )}

            </div>

            <div className="flex flex-1 flex-col  p-2">
                <p>
                    <span className="block text-base font-black text-[#001845]">
                        {product.name}
                    </span>
                </p>



                <div className="flex items-center justify-between gap-3">
                    {product.ratings !== undefined && (
                        <span className="flex items-center gap-1.5 text-sm font-semibold text-amber-500" aria-label={`Rated ${product.ratings} out of 5`}>
                            <span aria-hidden="true">★</span>
                            <span className="text-slate-700">{product.ratings} / 5</span>
                        </span>
                    )}

                    <span className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full px-2 py-2 text-sm font-extrabold text-black">
                        Php {product.price}
                    </span>
                </div>

                <div className="mt-auto flex gap-3">
                    <button
                        type="button"
                        disabled={adding} // UPDATED: blocked while adding
                        onClick={(e) => {
                            e.stopPropagation();
                            handleAddToCart(); // UPDATED: uses the shared function
                        }}
                        className={`${buttonBase} border border-gray-300 bg-white text-[#001845] hover:border-[#001845] hover:bg-sky-50`}
                    >
                        {adding ? "Adding..." : "Add to Cart"}
                    </button>
                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            setShowDetails(true); 
                        }}
                        className={`${buttonBase} bg-[#001845] text-white hover:bg-blue-600`}
                    >
                         Details
                    </button>
                </div>
            </div>

            {/* UPDATED: the modal with the full details and the full picture */}
            {showDetails && (
                <ProductModal
                    product={product}
                    adding={adding}
                    onAddToCart={handleAddToCart}
                    onClose={() => setShowDetails(false)}
                />
            )}
        </div>
    );
}