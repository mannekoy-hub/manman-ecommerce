export default function ValueStrip() {
  const values = [
    { label: "Free shipping", detail: "On orders over $50" },
    { label: "Secure payment", detail: "Encrypted checkout" },
    { label: "Easy returns", detail: "30-day return policy" },
    { label: "24/7 support", detail: "Always here to help" },
  ];

  return (
    <section className="border-y-2 border-blue-600 bg-white py-6 sm:py-8">
      <div className="flex flex-col sm:flex-row sm:justify-between gap-4 sm:gap-0 text-center sm:text-left">
        {values.map((v) => (
          <div key={v.label} className="flex flex-col gap-1">
            <span className="text-[#001845] font-black text-sm sm:text-base uppercase tracking-wider">
              {v.label}
            </span>
            <span className="text-[#001845]/60 text-xs sm:text-sm">{v.detail}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
