// Renders a rating accurately, including partial stars (e.g. 4.5 shows four full and one half).
export default function Stars({ rating, size = "text-base" }: { rating: number; size?: string }) {
  return (
    <span className={`inline-flex ${size}`} aria-label={`Rated ${rating} out of 5`}>
      {[0, 1, 2, 3, 4].map((i) => {
        const fill = Math.max(0, Math.min(1, rating - i));
        return (
          <span key={i} className="relative inline-block leading-none">
            <span className="text-gray-300">★</span>
            <span className="absolute inset-0 overflow-hidden text-gold" style={{ width: `${fill * 100}%` }}>
              ★
            </span>
          </span>
        );
      })}
    </span>
  );
}
