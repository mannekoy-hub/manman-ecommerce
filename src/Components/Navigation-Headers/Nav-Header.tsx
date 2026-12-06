import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import logoblue from "../../assets/logo-blue.png";
import { useCart } from "../../context/CartContext";
import { BottomNav } from "./Bottom-Nav";
import { Searchbar } from "../SearchBar"; // UPDATED: search button now lives in the nav header

// Reads the user saved at login/register (safe if missing or corrupted)
function getStoredUser(): { username?: string; picture?: string | null } | null {
    try {
        const raw = localStorage.getItem("user");
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
}

export function Header() {
    // Subscribing to the location makes the Header re-render after every
    // navigation, so it picks up the new login state after navigate("/").
    useLocation();
    const navigate = useNavigate();
    const { itemCount, resetCart } = useCart();

    const [imgFailed, setImgFailed] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false); // profile dropdown
    // UPDATED: removed mobileOpen and navRef, the hamburger menu is replaced by the bottom navigation
    const menuRef = useRef<HTMLDivElement>(null);

    const isLoggedIn = !!localStorage.getItem("token");
    const user = isLoggedIn ? getStoredUser() : null;
    const picture = user?.picture;

    // Close the profile menu when clicking outside or pressing Escape
    useEffect(() => {
        if (!menuOpen) return;

        const handleClickOutside = (e: MouseEvent) => {
            const target = e.target as Node;
            if (menuRef.current && !menuRef.current.contains(target)) {
                setMenuOpen(false);
            }
        };
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                setMenuOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleEscape);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleEscape);
        };
    }, [menuOpen]);

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        resetCart(); // clears the screen only, the cart stays saved in the database
        setMenuOpen(false);
        setImgFailed(false);
        navigate("/login");
    };

    return (
        <>
            {/* UPDATED: sticky wrapper makes the header float with a gap around it */}
            <header className="sticky top-0 z-50 px-3 pt-3 sm:px-4">
                {/* UPDATED: rounded floating pill with shadow */}
                <nav className="relative mx-auto w-full max-w-7xl rounded-2xl border-2 border-blue-600 bg-white/95 shadow-[0_8px_24px_rgba(0,24,69,0.25)] backdrop-blur">
                    {/* Decorative angled shapes (inspired by the flyer), clipped to the rounded corners */}
                    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[0.9rem]">
                        <div className="absolute top-0 right-8 h-full w-2 -skew-x-12 bg-sky-300 lg:right-28 lg:w-10" />
                        <div className="absolute top-0 right-5 h-full w-2 -skew-x-12 bg-blue-600 lg:right-14 lg:w-10" />
                        <div className="absolute top-0 -right-3 h-full w-7 -skew-x-12 bg-[#001845] lg:-right-4 lg:w-24" />
                    </div>

                    <div className="relative z-50 flex w-full items-center justify-between gap-3 px-4 pr-14 py-2 sm:px-6 sm:pr-16 lg:pr-48">
                        {/* Brand */}
                        <div className="flex min-w-0 items-center gap-2">
                            <img src={logoblue} alt="" className="h-10 w-10 shrink-0 object-contain" />
                            <h1 className="truncate text-base font-black uppercase tracking-wider text-blue-600 sm:text-lg">
                                EZShopping
                            </h1>
                        </div>

                        {/* Right side: desktop links, cart (desktop only), profile (all sizes) */}
                        <div className="flex shrink-0 items-center gap-2 lg:gap-4">
                            {/* Navigation links (desktop) */}
                            <div className="hidden items-center gap-4 lg:flex">
                                <div>
                                    {/* UPDATED: added home icon */}
                                    <Link
                                        to="/"
                                        className="flex items-center gap-2 rounded-full px-4 py-2 text-sm font-extrabold uppercase tracking-wide text-[#001845] transition hover:bg-blue-600 hover:text-white"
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
                                            <path d="M3 11.5 12 4l9 7.5" />
                                            <path d="M5 10v10h14V10" />
                                            <path d="M10 20v-6h4v6" />
                                        </svg>
                                        Home
                                    </Link>
                                </div>
                                <div>
                                    {/* UPDATED: added categories (grid) icon */}
                                    <Link
                                        to="/category"
                                        className="flex items-center gap-2 rounded-full px-4 py-2 text-sm font-extrabold uppercase tracking-wide text-[#001845] transition hover:bg-blue-600 hover:text-white"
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
                                            <rect x="3" y="3" width="7" height="7" rx="1.5" />
                                            <rect x="14" y="3" width="7" height="7" rx="1.5" />
                                            <rect x="3" y="14" width="7" height="7" rx="1.5" />
                                            <rect x="14" y="14" width="7" height="7" rx="1.5" />
                                        </svg>
                                        Categories
                                    </Link>
                                </div>
                                <div>
                                    <Link
                                        to="/login"
                                        className="rounded-full bg-[#001845] px-5 py-2 text-sm font-extrabold uppercase tracking-wide text-white transition hover:bg-blue-600"
                                    >
                                        Login
                                    </Link>
                                </div>
                            </div>

                            {/* UPDATED: search button (all sizes), the text field appears when it is pressed */}
                            <Searchbar />

                            {/* Cart icon with item count badge (desktop only, phones use the bottom navigation) */}
                            <Link
                                to="/cart"
                                aria-label={`Cart, ${itemCount} items`}
                                className="relative hidden h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-blue-600 text-[#001845] transition hover:bg-blue-600 hover:text-white lg:flex"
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
                                    <circle cx="9" cy="20" r="1.5" />
                                    <circle cx="18" cy="20" r="1.5" />
                                    <path d="M2 3h3l2.7 11.4a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 7H6" />
                                </svg>
                                {itemCount > 0 && (
                                    <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-[#001845] px-1 text-[11px] font-bold text-white">
                                        {itemCount}
                                    </span>
                                )}
                            </Link>

                            {/* Profile picture + logout menu (only when logged in), shown on phones too */}
                            {isLoggedIn && (
                                <div ref={menuRef} className="relative">
                                    <button
                                        type="button"
                                        onClick={() => setMenuOpen((open) => !open)}
                                        aria-haspopup="menu"
                                        aria-expanded={menuOpen}
                                        aria-label="Profile menu"
                                        title={user?.username || "Profile"}
                                        className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 border-blue-600 bg-sky-50 text-[#001845] transition hover:border-[#001845] focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                                    >
                                        {picture && !imgFailed ? (
                                            <img
                                                src={picture}
                                                alt=""
                                                referrerPolicy="no-referrer"
                                                onError={() => setImgFailed(true)}
                                                className="h-full w-full object-cover"
                                            />
                                        ) : (
                                            <svg
                                                className="h-6 w-6"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="1.8"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                aria-hidden="true"
                                            >
                                                <circle cx="12" cy="8" r="4" />
                                                <path d="M4 21c0-3.9 3.6-6 8-6s8 2.1 8 6" />
                                            </svg>
                                        )}
                                    </button>

                                    {menuOpen && (
                                        <div
                                            role="menu"
                                            className="absolute right-0 top-full z-50 mt-2 w-44 overflow-hidden rounded-xl border border-sky-100 bg-white shadow-[0_8px_24px_rgba(0,24,69,0.25)]"
                                        >
                                            {user?.username && (
                                                <p className="truncate border-b border-sky-100 px-4 py-2 text-xs font-bold text-[#001845]/60">
                                                    {user.username}
                                                </p>
                                            )}
                                            <button
                                                type="button"
                                                role="menuitem"
                                                onClick={handleLogout}
                                                className="w-full cursor-pointer px-4 py-2.5 text-left text-sm font-extrabold uppercase tracking-wide text-[#001845] transition hover:bg-blue-600 hover:text-white focus:outline-none focus-visible:bg-blue-600 focus-visible:text-white"
                                            >
                                                Logout
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </nav>
            </header>

            {/* Floating bottom navigation for phones and tablets */}
            <BottomNav isLoggedIn={isLoggedIn} itemCount={itemCount} onLogout={handleLogout} />
        </>
    );
}