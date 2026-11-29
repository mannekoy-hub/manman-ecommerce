import { useEffect } from "react";
import { NavLink } from "react-router-dom";

interface BottomNavProps {
    isLoggedIn: boolean;
    itemCount: number;
    onLogout: () => void;
}

const iconProps = {
    className: "h-6 w-6",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
} as const;

function HomeIcon() {
    return (
        <svg {...iconProps}>
            <path d="M3 11l9-8 9 8" />
            <path d="M5 10v10h14V10" />
            <path d="M10 20v-6h4v6" />
        </svg>
    );
}

function GridIcon() {
    return (
        <svg {...iconProps}>
            <rect x="4" y="4" width="7" height="7" rx="1.5" />
            <rect x="13" y="4" width="7" height="7" rx="1.5" />
            <rect x="4" y="13" width="7" height="7" rx="1.5" />
            <rect x="13" y="13" width="7" height="7" rx="1.5" />
        </svg>
    );
}

function UserIcon() {
    return (
        <svg {...iconProps}>
            <circle cx="12" cy="8" r="4" />
            <path d="M4 21c0-3.9 3.6-6 8-6s8 2.1 8 6" />
        </svg>
    );
}

function LogoutIcon() {
    return (
        <svg {...iconProps}>
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <path d="M16 17l5-5-5-5" />
            <path d="M21 12H9" />
        </svg>
    );
}

function CartIcon() {
    return (
        <svg {...iconProps}>
            <circle cx="9" cy="20" r="1.5" />
            <circle cx="18" cy="20" r="1.5" />
            <path d="M2 3h3l2.7 11.4a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 7H6" />
        </svg>
    );
}

const itemBase =
    "flex h-12 w-12 items-center justify-center rounded-full transition focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600";

// dark + soft highlight when the page is open, gray otherwise
const itemClass = ({ isActive }: { isActive: boolean }) =>
    `${itemBase} ${isActive ? "bg-sky-100 text-[#001845]" : "text-slate-400 hover:text-[#001845]"}`;

export function BottomNav({ isLoggedIn, itemCount, onLogout }: BottomNavProps) {
    // keep the end of every page from hiding behind the bar (phones and tablets only)
    useEffect(() => {
        const classes = ["pb-24", "lg:pb-0"];
        document.body.classList.add(...classes);
        return () => document.body.classList.remove(...classes);
    }, []);

    return (
        <nav
            aria-label="Bottom navigation"
            className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex items-center justify-center gap-3 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2 lg:hidden"
        >
            {/* Floating pill: Home, Categories, Login / Logout */}
            <div className="pointer-events-auto flex w-full max-w-[17rem] flex-1 items-center justify-around rounded-full border border-sky-100 bg-white/95 p-2 shadow-[0_8px_24px_rgba(0,24,69,0.25)] backdrop-blur">
                <NavLink to="/" end aria-label="Home" title="Home" className={itemClass}>
                    <HomeIcon />
                </NavLink>

                <NavLink to="/category" aria-label="Categories" title="Categories" className={itemClass}>
                    <GridIcon />
                </NavLink>

                {isLoggedIn ? (
                    <button
                        type="button"
                        onClick={onLogout}
                        aria-label="Logout"
                        title="Logout"
                        className={`${itemBase} cursor-pointer text-slate-400 hover:text-[#001845]`}
                    >
                        <LogoutIcon />
                    </button>
                ) : (
                    <NavLink to="/login" aria-label="Login" title="Login" className={itemClass}>
                        <UserIcon />
                    </NavLink>
                )}
            </div>

            {/* Separate round button: Cart with item count badge */}
            <NavLink
                to="/cart"
                aria-label={`Cart, ${itemCount} items`}
                title="Cart"
                className={({ isActive }) =>
                    `pointer-events-auto relative flex h-[3.75rem] w-[3.75rem] shrink-0 items-center justify-center rounded-full border border-sky-100 bg-white/95 shadow-[0_8px_24px_rgba(0,24,69,0.25)] backdrop-blur transition focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                        isActive ? "text-[#001845]" : "text-slate-400 hover:text-[#001845]"
                    }`
                }
            >
                <CartIcon />
                {itemCount > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-[#001845] px-1 text-[11px] font-bold text-white">
                        {itemCount}
                    </span>
                )}
            </NavLink>
        </nav>
    );
}