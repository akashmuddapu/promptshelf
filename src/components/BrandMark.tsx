/** The PromptShelf mark: three stacked lines on a brand-blue tile. */
export function BrandMark({ className = "size-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <rect width="24" height="24" rx="6" fill="#31439b" />
      <rect x="5" y="6" width="14" height="2.5" rx="1.25" fill="#ffffff" />
      <rect x="5" y="10.75" width="11" height="2.5" rx="1.25" fill="#ffffff" />
      <rect x="5" y="15.5" width="7" height="2.5" rx="1.25" fill="#ffffff" />
    </svg>
  );
}
