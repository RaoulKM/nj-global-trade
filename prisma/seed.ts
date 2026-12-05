/**
 * Seed — remplit la base avec le contenu par défaut (src/content/defaults.ts)
 * Lancer : npm run db:seed
 *
 * ⚠ Les adresses / numéros viennent du cahier des charges (section 17)
 *   et doivent être vérifiés par le client avant la mise en ligne.
 *   Le seed ne remplace jamais une donnée déjà présente (upsert sans update).
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import {
  defaultFaqs,
  defaultOffices,
  defaultOffers,
  defaultProcessSteps,
  defaultRealisations,
  defaultServices,
  defaultDeliveryZones,
  defaultSettings,
  demoRealisations,
} from "../src/content/defaults";

// `npm run db:seed:demo` ajoute aussi les réalisations d'exemple (à supprimer avant la mise en ligne)
const withDemo = process.argv.includes("--demo");

const prisma = new PrismaClient();

async function main() {
  // ---------- Administrateur ----------
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminEmail || !adminPassword) {
    throw new Error("ADMIN_EMAIL et ADMIN_PASSWORD doivent être définis dans le .env");
  }

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: "Administrateur",
      email: adminEmail,
      password: await bcrypt.hash(adminPassword, 12),
      role: "ADMIN",
    },
  });

  // ---------- Paramètres ----------
  await prisma.siteSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      ...defaultSettings,
      notifyEmail: process.env.NOTIFY_EMAIL || defaultSettings.notifyEmail,
    },
  });

  // ---------- Bureaux ----------
  if ((await prisma.office.count()) === 0) {
    await prisma.office.createMany({ data: defaultOffices });
  }

  // ---------- Services ----------
  for (const s of defaultServices) {
    await prisma.service.upsert({ where: { slug: s.slug }, update: {}, create: s });
  }

  // ---------- Formules & tarifs ----------
  for (const o of defaultOffers) {
    await prisma.offer.upsert({ where: { slug: o.slug }, update: {}, create: o });
  }

  // ---------- Processus ----------
  for (const step of defaultProcessSteps) {
    await prisma.processStep.upsert({
      where: { number: step.number },
      update: {},
      create: step,
    });
  }

  // ---------- FAQ ----------
  if ((await prisma.faq.count()) === 0) {
    await prisma.faq.createMany({ data: defaultFaqs });
  }

  // ---------- Zones de livraison (globe) ----------
  if ((await prisma.deliveryZone.count()) === 0) {
    await prisma.deliveryZone.createMany({ data: defaultDeliveryZones });
  }

  // ---------- Coordonnées des bureaux (carte intégrée) si absentes ----------
  for (const o of defaultOffices) {
    await prisma.office.updateMany({
      where: { city: o.city, latitude: null },
      data: { latitude: o.latitude, longitude: o.longitude },
    });
  }

  // ---------- Réalisations ----------
  for (const { serviceSlug, ...r } of [...defaultRealisations, ...(withDemo ? demoRealisations : [])]) {
    const service = await prisma.service.findUnique({ where: { slug: serviceSlug } });
    await prisma.realisation.upsert({
      where: { slug: r.slug },
      update: {},
      create: { ...r, serviceId: service?.id },
    });
  }

  console.log("✅ Seed terminé");
  console.log(`   Admin : ${adminEmail}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
