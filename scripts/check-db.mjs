/**
 * Diagnostic de connexion à la base (Neon) — aucun mot de passe n'est affiché.
 *
 *   npm run db:check          → teste DATABASE_URL et DIRECT_URL
 *   npm run db:check -- --fix → corrige DIRECT_URL dans le .env à partir de DATABASE_URL
 *                               (même identifiant, sans "-pooler") et encode le mot de passe si besoin
 *   npm run db:check -- --unlock → libère le verrou de migration resté bloqué (erreur P1002
 *                               "Timed out trying to acquire a postgres advisory lock")
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { PrismaClient } from "@prisma/client";

const ENV = ".env";
if (!existsSync(ENV)) {
  console.error("❌ Fichier .env introuvable dans ce dossier.");
  process.exit(1);
}

const lines = readFileSync(ENV, "utf8").split(/\r?\n/);
const read = (key) => {
  const line = lines.find((l) => l.trim().startsWith(`${key}=`));
  if (!line) return null;
  return line.slice(line.indexOf("=") + 1).trim().replace(/^["']|["']$/g, "");
};

/** Découpe l'URL à la main (fonctionne même si le mot de passe contient @ # / : non encodés) */
function parse(raw) {
  const m = raw?.match(/^(postgres(?:ql)?):\/\/([^:]+):(.*)@([^@/]+)\/([^?]+)(\?.*)?$/);
  if (!m) return null;
  const [, proto, user, password, host, db, query = ""] = m;
  return { proto, user, password, host, db, query };
}

const build = (p, host = p.host) =>
  `${p.proto}://${encodeURIComponent(safeDecode(p.user))}:${encodeURIComponent(safeDecode(p.password))}@${host}/${p.db}${p.query}`;

/** Ajoute connect_timeout=15 s'il manque : laisse à Neon le temps de sortir de veille */
const withTimeout = (url) => (/[?&]connect_timeout=/.test(url) ? url : `${url}${url.includes("?") ? "&" : "?"}connect_timeout=15`);

function safeDecode(s) {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

const describe = (name, raw) => {
  const p = parse(raw);
  if (!raw) return console.log(`• ${name} : ❌ absent du .env`), null;
  if (!p) return console.log(`• ${name} : ❌ format illisible (attendu postgresql://utilisateur:motdepasse@hôte/base?...)`), null;
  const placeholder = /^(USER|user)$/.test(p.user) || /PASSWORD|TON_MDP/.test(p.password);
  const needsEncoding = /[@#/:?% ]/.test(safeDecode(p.password)) && safeDecode(p.password) === p.password;
  console.log(`• ${name} : utilisateur "${p.user}" — hôte ${p.host} — base ${p.db}`);
  if (placeholder) console.log(`  ⚠ contient encore le modèle de .env.example (USER / PASSWORD)`);
  if (needsEncoding) console.log(`  ⚠ le mot de passe contient des caractères spéciaux non encodés`);
  return p;
};

async function tryOnce(url) {
  const prisma = new PrismaClient({ datasourceUrl: url, log: [] });
  try {
    await prisma.$queryRawUnsafe("select 1");
    return null;
  } catch (e) {
    return String(e?.message ?? e).split("\n").filter(Boolean).pop();
  } finally {
    await prisma.$disconnect().catch(() => {});
  }
}

// Deux essais : le premier peut échouer pendant que Neon se réveille (base en veille)
async function test(name, url) {
  let err = await tryOnce(withTimeout(url));
  if (err) err = await tryOnce(withTimeout(url));
  console.log(err ? `  ❌ ${name} : ${err}` : `  ✅ ${name} : connexion réussie`);
  return !err;
}

console.log("\nDiagnostic de la base de données\n");
const db = describe("DATABASE_URL", read("DATABASE_URL"));
const direct = describe("DIRECT_URL", read("DIRECT_URL"));
console.log("");

const okDb = db ? await test("DATABASE_URL", build(db)) : false;
const okDirect = direct ? await test("DIRECT_URL", build(direct)) : false;

if (process.argv.includes("--unlock")) {
  const url = okDirect ? build(direct) : okDb ? build(db) : null;
  if (!url) {
    console.log("\n❌ Impossible : aucune connexion ne fonctionne.");
    process.exit(1);
  }
  const prisma = new PrismaClient({ datasourceUrl: withTimeout(url), log: [] });
  try {
    // 72707369 = identifiant du verrou utilisé par "prisma migrate"
    const holders = await prisma.$queryRawUnsafe(
      "select pid, state, now() - state_change as depuis from pg_stat_activity where pid in (select pid from pg_locks where locktype = 'advisory' and objid = 72707369) and pid <> pg_backend_pid()",
    );
    if (!holders.length) console.log("\n✅ Aucun verrou de migration bloqué.");
    else {
      await prisma.$queryRawUnsafe(
        "select pg_terminate_backend(pid) from pg_locks where locktype = 'advisory' and objid = 72707369 and pid <> pg_backend_pid()",
      );
      console.log(`\n🔓 Verrou libéré (${holders.length} session(s) bloquée(s) fermée(s)).`);
    }
    console.log("👉 Relancez : npm run db:migrate");
  } catch (e) {
    console.log("\n❌ " + String(e?.message ?? e).split("\n").filter(Boolean).pop());
  } finally {
    await prisma.$disconnect().catch(() => {});
  }
  process.exit(0);
}

if (process.argv.includes("--fix")) {
  const source = okDb ? db : okDirect ? direct : null;
  if (!source) {
    console.log("\n❌ Correction impossible : aucune des deux URL ne fonctionne.");
    console.log("   Neon → Connect : recopiez l'URL (ou Reset password) dans DATABASE_URL, puis relancez.");
    process.exit(1);
  }
  const directHost = source.host.replace("-pooler", "");
  const [first, ...rest] = directHost.split(".");
  const pooledHost = [`${first}-pooler`, ...rest].join(".");
  const fixedDirect = withTimeout(build(source, directHost));
  // Le site utilise de préférence l'URL "poolée" ; si elle ne répond pas, l'URL directe
  let fixedDb = withTimeout(build(source, pooledHost));
  if (await tryOnce(fixedDb)) fixedDb = fixedDirect;

  const out = lines.filter((l) => !/^\s*(DATABASE_URL|DIRECT_URL)=/.test(l));
  const at = lines.findIndex((l) => /^\s*(DATABASE_URL|DIRECT_URL)=/.test(l));
  out.splice(Math.max(0, at), 0, `DATABASE_URL="${fixedDb}"`, `DIRECT_URL="${fixedDirect}"`);
  writeFileSync(ENV, out.join("\n"));
  console.log("\n🔧 .env corrigé. Nouveau test :");
  const ok = (await test("DATABASE_URL", fixedDb)) && (await test("DIRECT_URL", fixedDirect));
  console.log(ok ? "\n👉 Vous pouvez lancer : npm run db:migrate" : "\n❌ Toujours en échec : vérifiez le mot de passe dans Neon (Reset password).");
  process.exit(ok ? 0 : 1);
}

console.log("");
if (okDb && okDirect) console.log("👉 Tout est bon : npm run db:migrate");
else if (okDb !== okDirect) console.log("👉 Une des deux URL est fausse. Lancez : npm run db:check -- --fix");
else console.log("👉 Recopiez les URL depuis Neon → Connect dans le .env, puis relancez npm run db:check");
