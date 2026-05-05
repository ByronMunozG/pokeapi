export default function PokeballPlaceholder() {
  return (
    <svg viewBox="0 0 100 100" fill="none" className="w-14 h-14 text-text-muted opacity-25">
      <circle cx="50" cy="50" r="46" stroke="currentColor" strokeWidth="5" />
      <path d="M4 50 A46 46 0 0 1 96 50 Z" fill="currentColor" />
      <rect x="4" y="47" width="92" height="6" fill="currentColor" />
      <circle cx="50" cy="50" r="13" fill="currentColor" stroke="currentColor" strokeWidth="5" />
      <circle cx="50" cy="50" r="6" fill="white" />
    </svg>
  );
}
