import { useState } from "react"; // UPDATED: for the image fallback
import { Link, Navigate } from "react-router-dom";
import { useCart } from "../../context/CartContext";

// UPDATED: same backend address the cart uses (images are served by /products/:id/image)
const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:5010";

const MAX_QUANTITY = 99; // same limit as the backend

// formats a number like: Php 1,250.00
const formatPrice = (value: number) =>
    `Php ${value.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

// UPDATED: the product picture for one cart row (whole picture shown, placeholder if missing)
function CartItemImage({ productId, name }: { productId: number; name: string }) {
    const [failed, setFailed] = useState(false);

    return (
        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-sky-50 sm:h-24 sm:w-24">
            {failed ? (
                <span className="px-1 text-center text-[10px] font-semibold text-[#001845]/40">
                    No image
                </span>
            ) : (
                <img
                    src={`${API_URL}/products/${productId}/image`}
                    alt={name}
                    onError={() => setFailed(true)}
                    className="h-full w-full object-contain"
                />
            )}
        </div>
    );
}

export function CartContent() {
    const { items, loading, updateQuantity, removeFromCart, clearCart, itemCount, subtotal } =
        useCart();

    // only logged-in users have a cart, everyone else goes to login
    if (!localStorage.getItem("token")) {
        return <Navigate to="/login" replace />;
    }

    return (
        <main className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6">
            <h1 className="text-2xl font-black text-[#001845] sm:text-3xl">Your Cart</h1>

            {/* Loading */}
            {loading && items.length === 0 && (
                <p className="mt-6 text-sm font-semibold text-[#001845]/60">Loading your cart...</p>
            )}

            {/* Empty cart */}
            {!loading && items.length === 0 && (
                <div className="mt-6 rounded-2xl border border-sky-100 bg-white p-8 text-center shadow-[0_4px_20px_rgba(0,24,69,0.25)]">
                    <p className="text-lg font-bold text-[#001845]">Your cart is empty</p>
                    <p className="mt-1 text-sm font-medium text-[#001845]/60">
                        Add some products and they will show up here.
                    </p>
                    <Link
                        to="/"
                        className="mt-5 inline-block rounded-full bg-[#001845] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-blue-600"
                    >
                        Continue shopping
                    </Link>
                </div>
            )}

            {/* Cart with items */}
            {items.length > 0 && (
                <div className="mt-6 grid gap-6 md:grid-cols-[minmax(0,1fr)_280px]">
                    {/* Item list */}
                    <ul className="flex flex-col gap-4">
                        {items.map((item) => (
                            <li
                                key={item.productId}
                                className="flex flex-col gap-3 rounded-2xl border-y-4 border-blue-600 bg-white p-4 shadow-[0_4px_20px_rgba(0,24,69,0.35)] sm:flex-row sm:items-center sm:justify-between"
                            >
                                {/* UPDATED: picture + name side by side */}
                                <div className="flex min-w-0 items-center gap-3">
                                    <CartItemImage productId={item.productId} name={item.name} />
                                    <div className="min-w-0">
                                        <p className="text-base font-black text-[#001845] [overflow-wrap:anywhere] sm:truncate">
                                            {item.name}
                                        </p>
                                        <p className="text-sm font-semibold text-[#001845]/60">
                                            {formatPrice(item.price)} each
                                        </p>
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 sm:flex-nowrap sm:justify-end">
                                    {/* Quantity controls */}
                                    <div className="flex items-center gap-2">
                                        <button
                                            type="button"
                                            aria-label={`Decrease quantity of ${item.name}`}
                                            onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                                            className="flex h-10 w-10 cursor-pointer items-center justify-center sm:h-8 sm:w-8 rounded-full border border-gray-300 text-lg font-bold text-[#001845] transition hover:border-[#001845] hover:bg-sky-50 active:scale-95"
                                        >
                                            −
                                        </button>
                                        <span className="w-8 text-center text-sm font-extrabold text-[#001845]">
                                            {item.quantity}
                                        </span>
                                        <button
                                            type="button"
                                            aria-label={`Increase quantity of ${item.name}`}
                                            disabled={item.quantity >= MAX_QUANTITY}
                                            onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                                            className="flex h-10 w-10 cursor-pointer items-center justify-center sm:h-8 sm:w-8 rounded-full border border-gray-300 text-lg font-bold text-[#001845] transition hover:border-[#001845] hover:bg-sky-50 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
                                        >
                                            +
                                        </button>
                                    </div>

                                    {/* Line total */}
                                    <p className="min-w-[5.5rem] whitespace-nowrap text-right text-sm font-extrabold text-[#001845] sm:w-28">
                                        {formatPrice(item.price * item.quantity)}
                                    </p>

                                    {/* Remove */}
                                    <button
                                        type="button"
                                        aria-label={`Remove ${item.name} from cart`}
                                        onClick={() => removeFromCart(item.productId)}
                                        className="cursor-pointer px-1 py-2 text-xs font-bold text-red-600 hover:underline"
                                    >
                                        Remove
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>

                    {/* Order summary */}
                    <aside className="h-fit rounded-2xl md:sticky md:top-4 border border-sky-100 bg-white p-5 shadow-[0_4px_20px_rgba(0,24,69,0.35)]">
                        <h2 className="text-lg font-black text-[#001845]">Order summary</h2>

                        <div className="mt-4 flex items-center justify-between text-sm font-semibold text-[#001845]/70">
                            <span>Items</span>
                            <span>{itemCount}</span>
                        </div>
                        <div className="mt-2 flex items-center justify-between border-t border-sky-100 pt-3 text-base font-black text-[#001845]">
                            <span>Subtotal</span>
                            <span>{formatPrice(subtotal)}</span>
                        </div>
                        <p className="mt-2 text-xs font-medium text-[#001845]/50">
                            The final total is confirmed by the store when you place your order.
                        </p>

                        <Link
                            to="/checkout"
                            className="mt-5 block w-full rounded-xl bg-[#001845] py-3 text-center text-sm font-bold text-white transition hover:bg-blue-600 active:scale-[0.98]"
                        >
                            Proceed to Checkout
                        </Link>

                        <button
                            type="button"
                            onClick={() => clearCart()}
                            className="mt-3 w-full cursor-pointer py-2 text-center text-xs font-bold text-[#001845]/60 hover:text-red-600 hover:underline"
                        >
                            Clear cart
                        </button>
                    </aside>
                </div>
            )}
        </main>
    );
}