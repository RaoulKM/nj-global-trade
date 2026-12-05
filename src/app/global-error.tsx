"use client";

/** Dernier filet de sécurité (erreur dans la mise en page elle-même) : page autonome, sans dépendances */
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="fr">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", background: "#0a0a0a", color: "#fff", fontFamily: "system-ui, sans-serif", textAlign: "center", padding: 24 }}>
        <div>
          <p style={{ color: "#f7ca0f", fontWeight: 800, letterSpacing: "0.2em", fontSize: 13 }}>NJ GLOBAL TRADE</p>
          <h1 style={{ fontSize: 36, margin: "16px 0" }}>Le site rencontre un problème momentané</h1>
          <p style={{ opacity: 0.75 }}>The site is temporarily unavailable.</p>
          <button onClick={reset} style={{ marginTop: 28, background: "#f7ca0f", color: "#0a0a0a", border: 0, borderRadius: 12, padding: "14px 24px", fontWeight: 800, cursor: "pointer" }}>
            Réessayer / Try again
          </button>
        </div>
      </body>
    </html>
  );
}
