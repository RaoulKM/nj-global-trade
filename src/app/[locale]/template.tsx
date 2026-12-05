// Rejoué à chaque changement de page : fondu d'entrée en CSS pur
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="anim-page">{children}</div>;
}
