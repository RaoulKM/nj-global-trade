/**
 * PAGE TEMPORAIRE — vérifie le routage du sous-domaine admin.
 * Remplacée à l'étape 4 par le vrai tableau de bord (protégé par Auth.js).
 */
export default function AdminHome() {
  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <div className="w-full max-w-md rounded-card bg-white p-8 text-center shadow-card">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-brand-500 text-xl font-extrabold text-ink">
          NJ
        </div>
        <h1 className="text-2xl">Dashboard NJ Global</h1>
        <p className="mt-2 text-sm">
          Sous-domaine admin OK ✅ — la connexion et les modules arrivent à l&apos;étape 4.
        </p>
      </div>
    </main>
  );
}
