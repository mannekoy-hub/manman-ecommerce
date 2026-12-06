import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { useSearchParams } from "react-router-dom"; // the search text is kept in the page address (?q=...)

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
  const [searchParams, setSearchParams] = useSearchParams();
  const urlQuery = searchParams.get("q") ?? "";

  const [text, setText] = useState(urlQuery);
  // UPDATED: the text field is hidden until the search button is pressed
  const [open, setOpen] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Focus the text field as soon as it appears
  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
    }
  }, [open]);

  // Close the search panel when clicking outside or pressing Escape
  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (wrapperRef.current && !wrapperRef.current.contains(target)) {
        setOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  // Show what was typed and save it in the address, so the product list can filter by it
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

  // Pressing Enter or the Search button closes the panel (results are already live)
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    inputRef.current?.blur();
    setOpen(false);
  };

  // The clear (X) button
  const handleClear = () => {
    updateSearch("");
    inputRef.current?.focus();
  };

  return (
    // No "relative" here on purpose: the panel is positioned against the nav bar
    <div ref={wrapperRef}>
      {/* UPDATED: search button shown in the nav header */}
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close search" : "Open search"}
        aria-expanded={open}
        aria-controls="site-search-panel"
        className={`relative flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-blue-600 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 ${
          open
            ? "bg-blue-600 text-white"
            : "text-[#001845] hover:bg-blue-600 hover:text-white"
        }`}
      >
        <SearchIcon className="h-5 w-5" />
        {/* Small dot: a search is still active while the field is hidden */}
        {urlQuery && !open && (
          <span
            aria-hidden="true"
            className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-white bg-[#001845]"
          />
        )}
      </button>

      {/* UPDATED: the text field drops down under the nav bar when the button is pressed */}
      {open && (
        <form
          id="site-search-panel"
          role="search"
          onSubmit={handleSubmit}
          className="absolute left-2 right-2 top-full z-50 mt-3 rounded-2xl border-2 border-blue-600 bg-white p-3 shadow-[0_8px_24px_rgba(0,24,69,0.25)]"
        >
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
                className="w-full rounded-full border-2 border-blue-300 bg-sky-50 py-1.5 pl-12 pr-10 text-sm font-semibold text-[#001845] outline-none transition duration-200 placeholder:text-[#001845]/50 focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-600/30"
              />

              {/* Clear button, only shown when there is text */}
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
        </form>
      )}
    </div>
  );
}