export const Stars = ({ n }: { n: number }) => (
  <span className="text-star text-sm tracking-tight" aria-label={`${n} star hotel`}>
    {"★".repeat(n)}
  </span>
);
