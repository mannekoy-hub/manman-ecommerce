import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

interface ProductModalProps {
    product: {
        id: number;
        name: string;
        price: number;
        image?: string;
        ratings?: number;
        description?: string;
    };
    adding: boolean; // true while the product is being added to the cart
    onAddToCart: () => void;
    onClose: () => void;
}

export function ProductModal({ product, adding, onAddToCart, onClose }: ProductModalProps) {
    const closeButtonRef = useRef<HTMLButtonElement>(null);
    const onCloseRef = useRef(onClose);
    const [imgFailed, setImgFailed] = useState(false);

    // always call the latest onClose without re-running the effect below
    useEffect(() => {
        onCloseRef.current = onClose;
    }, [onClose]);

    // while the modal is open: lock page scroll, close on Escape, focus the close button
    useEffect(() => {
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") onCloseRef.current();
        };
        document.addEventListener("keydown", handleKeyDown);
        closeButtonRef.current?.focus();

        return () => {
            document.body.style.overflow = previousOverflow;
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, []);

    const price = Number(product.price).toLocaleString("en-PH", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });

    // The modal is drawn on document.body (a portal). Inside the card, the hover
    // animation would break a fixed-position modal.
    return createPortal(
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#001845]/60 p-4"
            onClick={(e) => {
                e.stopPropagation();
                onClose(); // clicking the dark background closes the modal
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby={`product-modal-title-${product.id}`}
                onClick={(e) => e.stopPropagation()} // clicks inside the modal should not close it
                className="relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border-y-4 border-blue-600 bg-white shadow-[0_8px_40px_rgba(0,24,69,0.45)] md:flex-row"
            >
                {/* Close button */}
                <button
                    ref={closeButtonRef}
                    type="button"
                    aria-label="Close product details"
                    onClick={onClose}
                    className="absolute right-3 top-3 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[#001845] shadow transition hover:bg-blue-600 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                    <svg
                        className="h-5 w-5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                        <path d="M6 6l12 12M18 6L6 18" />
                    </svg>
                </button>

                {/* Full picture: object-contain shows the whole product, nothing is cropped */}
                <div className="flex h-72 shrink-0 items-center justify-center bg-sky-50 p-4 md:h-auto md:min-h-[26rem] md:w-1/2">
                    {product.image && !imgFailed ? (
                        <img
                            src={product.image}
                            alt={product.name}
                            onError={() => setImgFailed(true)}
                            className="h-full w-full object-contain"
                        />
                    ) : (
                        <p className="text-sm font-semibold text-[#001845]/50">No image available</p>
                    )}
                </div>

                {/* Details */}
                <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-6">
                    <h2
                        id={`product-modal-title-${product.id}`}
                        className="pr-10 text-2xl font-black text-[#001845]"
                    >
                        {product.name}
                    </h2>

                    <p className="text-2xl font-extrabold text-blue-600">Php {price}</p>

                    {product.ratings !== undefined && (
                        <p
                            className="flex items-center gap-1.5 text-sm font-semibold text-amber-500"
                            aria-label={`Rated ${product.ratings} out of 5`}
                        >
                            <span aria-hidden="true">★</span>
                            <span className="text-slate-700">{product.ratings} / 5</span>
                        </p>
                    )}

                    {product.description && (
                        <div>
                            <h3 className="text-sm font-black uppercase tracking-wide text-[#001845]">
                                Description
                            </h3>
                            <p className="mt-1 whitespace-pre-line text-sm font-medium text-[#001845]/70">
                                {product.description}
                            </p>
                        </div>
                    )}

                    <button
                        type="button"
                        disabled={adding}
                        onClick={onAddToCart}
                        className="mt-auto w-full cursor-pointer rounded-full bg-[#001845] px-4 py-3 text-sm font-bold text-white transition duration-200 hover:bg-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {adding ? "Adding..." : "Add to Cart"}
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
}