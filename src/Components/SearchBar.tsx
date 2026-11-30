import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { useSearchParams } from "react-router-dom"; // UPDATED: the search text is kept in the page address (?q=...)

function SearchIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function CloseIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

export function Searchbar() {
  const [searchParams, setSearchParams] = useSearchParams(); // UPDATED
  const [text, setText] = useState(() => searchParams.get("q") ?? ""); // UPDATED: starts with the saved search
  const inputRef = useRef<HTMLInputElement>(null); // UPDATED

  // UPDATED: show what was typed and save it in the address, so the product list can filter by it
  const updateSearch = (value: string) => {
    setText(value);

    const next = new URLSearchParams(searchParams);
    const trimmed = value.trim();
    if (trimmed) {
      next.set("q", trimmed);
    } else {
      next.delete("q");
    }
    setSearchParams(next, { replace: true });
  };

  // UPDATED: pressing Enter or the Search button just closes the phone keyboard (results are already live)
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    inputRef.current?.blur();
  };

  // UPDATED: the clear (X) button
  const handleClear = () => {
    updateSearch("");
    inputRef.current?.focus();
  };

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className="mx-auto mt-5 max-w-6xl px-6"
    >
      <div className="rounded-2xl border border-white/40 bg-white/30 p-3 shadow-[0_4px_20px_rgba(0,24,69,0.50)] backdrop-blur-md">
        <div className="flex items-center gap-2">
          <div className="relative min-w-0 flex-1">
            <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#001845]/60" />

            <input
              ref={inputRef}
              type="text"
              value={text}
              onChange={(e) => updateSearch(e.target.value)}
              placeholder="Search products..."
              aria-label="Search products"
              autoComplete="off"
              className="w-full rounded-full border-2 border-blue-300 bg-white/60 py-1.5 pl-12 pr-10 text-sm font-semibold text-[#001845] outline-none transition duration-200 placeholder:text-[#001845]/50 focus:border-blue-600 focus:bg-white/80 focus:ring-2 focus:ring-blue-600/30"
            />

            {/* UPDATED: clear button, only shown when there is text */}
            {text && (
              <button
                type="button"
                onClick={handleClear}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[#001845]/60 transition hover:bg-[#001845]/10 hover:text-[#001845] focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <CloseIcon className="h-4 w-4" />
              </button>
            )}
          </div>

          <button
            type="submit"
            className="shrink-0 cursor-pointer rounded-full bg-[#001845] px-5 py-2 text-sm font-bold text-white transition duration-200 hover:bg-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 active:scale-95"
          >
            Search
          </button>
        </div>
      </div>
    </form>
  );
}