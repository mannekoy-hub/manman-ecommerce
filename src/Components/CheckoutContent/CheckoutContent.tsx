import { useState } from "react";
import type { FormEvent } from "react";
import axios from "axios";
import { Link, Navigate } from "react-router-dom";
import { useCart } from "../../context/CartContext";

const API_URL = import.meta.env.VITE_API_URL;


const DELIVERY_FEE = 0;

// same phone rule as the backend
const PHONE_RE = /^[0-9+\-\s()]{7,20}$/;

// formats a number like: Php 1,250.00
const formatPrice = (value: number) =>
    `Php ${value.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

type FormState = {
    fullName: string;
    phone: string;
    street: string;
    barangay: string;
    city: string;
    province: string;
    postalCode: string;
    notes: string;
};

const EMPTY_FORM: FormState = {
    fullName: "",
    phone: "",
    street: "",
    barangay: "",
    city: "",
    province: "",
    postalCode: "",
    notes: "",
};

// what POST /orders sends back
type PlacedOrder = {
    id: number;
    paymentMethod: string;
    subtotal: number;
    deliveryFee: number;
    total: number;
    address: {
        fullName: string;
        phone: string;
        street: string;
        barangay: string;
        city: string;
        province: string;
        postalCode: string;
        notes: string | null;
    };
    items: { productId: number; name: string; unitPrice: number; quantity: number }[];
};

// Turns an axios error into a message the customer can read
function getError(err: unknown) {
    if (!axios.isAxiosError(err)) return "Something went wrong. Please try again.";
    if (!err.response) return "Cannot reach the server. Please check your connection and try again.";
    const data = err.response.data;
    return data?.message || data?.error || `Server error (${err.response.status})`;
}

const inputClass =
    "w-full rounded-xl border border-transparent bg-sky-50 px-4 py-3 text-sm font-semibold text-[#001845] outline-none transition duration-200 placeholder:font-medium placeholder:text-[#001845]/40 focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-600/30";

interface TextFieldProps {
    id: string;
    label: string;
    value: string;
    onChange: (value: string) => void;
    maxLength: number;
    autoComplete: string;
    type?: "text" | "tel";
    placeholder?: string;
    className?: string;
}

function TextField({
    id,
    label,
    value,
    onChange,
    maxLength,
    autoComplete,
    type = "text",
    placeholder,
    className = "",
}: TextFieldProps) {
    return (
        <div className={`flex flex-col gap-1.5 ${className}`}>
            <label htmlFor={id} className="text-sm font-bold text-[#001845]">
                {label}
            </label>
            <input
                id={id}
                type={type}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                maxLength={maxLength}
                autoComplete={autoComplete}
                placeholder={placeholder}
                required
                className={inputClass}
            />
        </div>
    );
}

// small product picture for the order summary (placeholder if missing)
function SummaryImage({ productId, name }: { productId: number; name: string }) {
    const [failed, setFailed] = useState(false);

    return (
        <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-sky-50">
            {failed ? (
                <span className="px-1 text-center text-[9px] font-semibold text-[#001845]/40">No image</span>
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

// shown after the order is saved
function OrderPlaced({ order }: { order: PlacedOrder }) {
    const { address } = order;

    return (
        <main className="mx-auto w-full max-w-2xl px-4 py-6 sm:px-6">
            <div className="rounded-2xl border-y-4 border-blue-600 bg-white p-6 shadow-[0_4px_20px_rgba(0,24,69,0.35)] sm:p-8">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-sky-100 text-[#001845]">
                    <svg
                        className="h-7 w-7"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                        <path d="M5 13l4 4L19 7" />
                    </svg>
                </div>

                <h1 className="mt-4 text-2xl font-black text-[#001845] sm:text-3xl">Order placed!</h1>
                <p className="mt-1 text-sm font-semibold text-[#001845]/60">
                    Order #{order.id} · Cash on Delivery. Please prepare the exact amount when it arrives.
                </p>

                <div className="mt-6 rounded-xl bg-sky-50 p-4 text-sm font-semibold text-[#001845]">
                    <p className="font-black">Delivering to</p>
                    <p className="mt-1">{address.fullName} · {address.phone}</p>
                    <p>
                        {address.street}, {address.barangay}, {address.city}, {address.province} {address.postalCode}
                    </p>
                    {address.notes && <p className="mt-1 text-[#001845]/60">Notes: {address.notes}</p>}
                </div>

                <ul className="mt-6 flex flex-col gap-2">
                    {order.items.map((item) => (
                        <li
                            key={item.productId}
                            className="flex items-start justify-between gap-3 text-sm font-semibold text-[#001845]"
                        >
                            <span className="min-w-0 [overflow-wrap:anywhere]">
                                {item.name} × {item.quantity}
                            </span>
                            <span className="shrink-0 whitespace-nowrap">
                                {formatPrice(item.unitPrice * item.quantity)}
                            </span>
                        </li>
                    ))}
                </ul>

                <div className="mt-4 flex flex-col gap-1 border-t border-sky-100 pt-4 text-sm font-semibold text-[#001845]">
                    <div className="flex justify-between">
                        <span>Subtotal</span>
                        <span>{formatPrice(order.subtotal)}</span>
                    </div>
                    <div className="flex justify-between">
                        <span>Delivery fee</span>
                        <span>{order.deliveryFee > 0 ? formatPrice(order.deliveryFee) : "Free"}</span>
                    </div>
                    <div className="mt-1 flex justify-between text-base font-black">
                        <span>Total to pay</span>
                        <span>{formatPrice(order.total)}</span>
                    </div>
                </div>

                <Link
                    to="/"
                    className="mt-6 block w-full rounded-xl bg-[#001845] py-3 text-center text-sm font-bold text-white transition hover:bg-blue-600 active:scale-[0.98]"
                >
                    Continue shopping
                </Link>
            </div>
        </main>
    );
}

export function CheckoutContent() {
    const { items, loading, subtotal, itemCount, clearCart } = useCart();
    const [form, setForm] = useState<FormState>(EMPTY_FORM);
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [placedOrder, setPlacedOrder] = useState<PlacedOrder | null>(null);

    const setField = (name: keyof FormState) => (value: string) =>
        setForm((prev) => ({ ...prev, [name]: value }));

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (submitting) return; // ignore double clicks
        setError("");

        const address = {
            fullName: form.fullName.trim(),
            phone: form.phone.trim(),
            street: form.street.trim(),
            barangay: form.barangay.trim(),
            city: form.city.trim(),
            province: form.province.trim(),
            postalCode: form.postalCode.trim(),
            notes: form.notes.trim(),
        };

        // every field except the notes is required
        const requiredFields = [
            address.fullName,
            address.phone,
            address.street,
            address.barangay,
            address.city,
            address.province,
            address.postalCode,
        ];
        if (requiredFields.some((value) => !value)) {
            setError("Please complete all delivery address fields");
            return;
        }
        if (!PHONE_RE.test(address.phone)) {
            setError("Please enter a valid phone number");
            return;
        }

        setSubmitting(true);
        try {
            // only ids and quantities are sent, the server reads the real prices
            const res = await axios.post<{ order: PlacedOrder }>(
                `${API_URL}/orders`,
                {
                    items: items.map((item) => ({
                        productId: item.productId,
                        quantity: item.quantity,
                    })),
                    address,
                },
                { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
            );

            setPlacedOrder(res.data.order); // show the confirmation first
            await clearCart(); // then empty the cart
        } catch (err) {
            console.error(err);
            setError(getError(err));
        } finally {
            setSubmitting(false);
        }
    };

    // only logged-in users can check out
    if (!localStorage.getItem("token")) {
        return <Navigate to="/login" replace />;
    }

    // after the order is saved, show the confirmation
    if (placedOrder) {
        return <OrderPlaced order={placedOrder} />;
    }

    // wait for the cart to load (for example after a page refresh)
    if (loading && items.length === 0) {
        return (
            <main className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6">
                <p className="text-sm font-semibold text-[#001845]/60">Loading your cart...</p>
            </main>
        );
    }

    // nothing to check out
    if (items.length === 0) {
        return <Navigate to="/cart" replace />;
    }

    const total = subtotal + DELIVERY_FEE;

    return (
        <main className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6">
            <h1 className="text-2xl font-black text-[#001845] sm:text-3xl">Checkout</h1>

            <div className="mt-6 grid gap-6 md:grid-cols-[minmax(0,1fr)_320px]">
                {/* Delivery details + payment */}
                <div className="flex flex-col gap-6">
                    <form
                        id="checkout-form"
                        onSubmit={handleSubmit}
                        className="rounded-2xl border border-sky-100 bg-white p-5 shadow-[0_4px_20px_rgba(0,24,69,0.35)] sm:p-6"
                    >
                        <h2 className="text-lg font-black text-[#001845]">Delivery address</h2>

                        <div className="mt-4 grid gap-4 sm:grid-cols-2">
                            <TextField
                                id="checkout-fullname"
                                label="Full name"
                                value={form.fullName}
                                onChange={setField("fullName")}
                                maxLength={100}
                                autoComplete="name"
                                placeholder="Full Name"
                                className="sm:col-span-2"
                            />
                            <TextField
                                id="checkout-phone"
                                label="Phone number"
                                type="tel"
                                value={form.phone}
                                onChange={setField("phone")}
                                maxLength={20}
                                autoComplete="tel"
                            
                                className="sm:col-span-2"
                            />
                            <TextField
                                id="checkout-street"
                                label="House no. and street"
                                value={form.street}
                                onChange={setField("street")}
                                maxLength={200}
                                autoComplete="street-address"
                    
                                className="sm:col-span-2"
                            />
                            <TextField
                                id="checkout-barangay"
                                label="Barangay"
                                value={form.barangay}
                                onChange={setField("barangay")}
                                maxLength={100}
                                autoComplete="off"
                            />
                            <TextField
                                id="checkout-city"
                                label="City / Municipality"
                                value={form.city}
                                onChange={setField("city")}
                                maxLength={100}
                                autoComplete="address-level2"
                            />
                            <TextField
                                id="checkout-province"
                                label="Province"
                                value={form.province}
                                onChange={setField("province")}
                                maxLength={100}
                                autoComplete="address-level1"
                            />
                            <TextField
                                id="checkout-postal"
                                label="Postal code"
                                value={form.postalCode}
                                onChange={setField("postalCode")}
                                maxLength={10}
                                autoComplete="postal-code"
                            />

                            <div className="flex flex-col gap-1.5 sm:col-span-2">
                                <label htmlFor="checkout-notes" className="text-sm font-bold text-[#001845]">
                                    Notes for the rider <span className="font-medium text-[#001845]/50">(optional)</span>
                                </label>
                                <textarea
                                    id="checkout-notes"
                                    value={form.notes}
                                    onChange={(e) => setField("notes")(e.target.value)}
                                    maxLength={500}
                                    rows={3}
                                    placeholder="Landmark, gate color, best time to call..."
                                    className={inputClass}
                                />
                            </div>
                        </div>
                    </form>

                    <section className="rounded-2xl border border-sky-100 bg-white p-5 shadow-[0_4px_20px_rgba(0,24,69,0.35)] sm:p-6">
                        <h2 className="text-lg font-black text-[#001845]">Payment method</h2>
                        <div className="mt-4 flex items-start gap-3 rounded-xl border-2 border-blue-600 bg-sky-50 p-4">
                            <span
                                aria-hidden="true"
                                className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-blue-600"
                            >
                                <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />
                            </span>
                            <div>
                                <p className="text-sm font-black text-[#001845]">Cash on Delivery</p>
                                <p className="text-xs font-semibold text-[#001845]/60">
                                    Pay in cash when your order arrives.
                                </p>
                            </div>
                        </div>
                    </section>
                </div>

                {/* Order summary */}
                <aside className="h-fit rounded-2xl border border-sky-100 bg-white p-5 shadow-[0_4px_20px_rgba(0,24,69,0.35)] md:sticky md:top-4">
                    <h2 className="text-lg font-black text-[#001845]">Order summary</h2>

                    <ul className="mt-4 flex flex-col gap-3">
                        {items.map((item) => (
                            <li key={item.productId} className="flex items-center gap-3">
                                <SummaryImage productId={item.productId} name={item.name} />
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-black text-[#001845] [overflow-wrap:anywhere]">
                                        {item.name}
                                    </p>
                                    <p className="text-xs font-semibold text-[#001845]/60">
                                        {item.quantity} × {formatPrice(item.price)}
                                    </p>
                                </div>
                                <p className="shrink-0 whitespace-nowrap text-sm font-extrabold text-[#001845]">
                                    {formatPrice(item.price * item.quantity)}
                                </p>
                            </li>
                        ))}
                    </ul>

                    <div className="mt-4 flex flex-col gap-2 border-t border-sky-100 pt-3 text-sm font-semibold text-[#001845]/70">
                        <div className="flex justify-between">
                            <span>Items</span>
                            <span>{itemCount}</span>
                        </div>
                        <div className="flex justify-between">
                            <span>Subtotal</span>
                            <span>{formatPrice(subtotal)}</span>
                        </div>
                        <div className="flex justify-between">
                            <span>Delivery fee</span>
                            <span>{DELIVERY_FEE > 0 ? formatPrice(DELIVERY_FEE) : "Free"}</span>
                        </div>
                        <div className="flex justify-between border-t border-sky-100 pt-3 text-base font-black text-[#001845]">
                            <span>Total</span>
                            <span>{formatPrice(total)}</span>
                        </div>
                    </div>

                    {error && (
                        <p role="alert" className="mt-4 text-sm font-semibold text-red-600">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        form="checkout-form"
                        disabled={submitting}
                        className="mt-5 w-full cursor-pointer rounded-xl bg-[#001845] py-3 text-sm font-bold text-white transition hover:bg-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {submitting ? "Placing order..." : "Place Order"}
                    </button>

                    <Link
                        to="/cart"
                        className="mt-3 block w-full py-2 text-center text-xs font-bold text-[#001845]/60 hover:text-[#001845] hover:underline"
                    >
                        Back to cart
                    </Link>
                </aside>
            </div>
        </main>
    );
}