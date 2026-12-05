/* Drapeaux (SVG locaux, licence MIT « flag-icons ») — les émojis drapeaux ne s'affichent pas sous Windows */
export const FLAG_CODES = [
  "CM", "CI", "GA", "GN", "SN", "CG", "CD", "BJ", "TG", "BF", "ML", "NE", "TD", "CF", "GQ",
  "FR", "BE", "CH", "CA", "US", "GB", "DE", "CN", "IT", "ES", "NL", "MA", "NG", "GH",
] as const;

export const hasFlag = (code?: string | null) => !!code && (FLAG_CODES as readonly string[]).includes(code.toUpperCase());

export function Flag({ code, label, className = "h-6 w-8" }: { code: string; label: string; className?: string }) {
  if (!hasFlag(code)) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- petit SVG statique, inutile de passer par next/image
    <img src={`/flags/${code.toLowerCase()}.svg`} alt={label} title={label} width={32} height={24} loading="lazy" className={`rounded-[4px] object-cover shadow-sm ring-1 ring-black/10 ${className}`} />
  );
}
