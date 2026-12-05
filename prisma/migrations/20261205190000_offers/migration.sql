-- CreateTable
CREATE TABLE "Offer" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "icon" TEXT NOT NULL DEFAULT 'sparkles',
    "titleFr" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "descFr" TEXT NOT NULL DEFAULT '',
    "descEn" TEXT NOT NULL DEFAULT '',
    "featuresFr" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "featuresEn" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "priceFr" TEXT NOT NULL,
    "priceEn" TEXT NOT NULL,
    "priceNoteFr" TEXT,
    "priceNoteEn" TEXT,
    "durationFr" TEXT,
    "durationEn" TEXT,
    "badgeFr" TEXT,
    "badgeEn" TEXT,
    "highlighted" BOOLEAN NOT NULL DEFAULT false,
    "order" INTEGER NOT NULL DEFAULT 0,
    "published" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Offer_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Offer_slug_key" ON "Offer"("slug");

-- Formules par défaut (modifiables ensuite depuis le dashboard)
INSERT INTO "Offer" ("id", "slug", "icon", "titleFr", "titleEn", "descFr", "descEn", "featuresFr", "featuresEn", "priceFr", "priceEn", "priceNoteFr", "priceNoteEn", "durationFr", "durationEn", "badgeFr", "badgeEn", "highlighted", "order", "published", "updatedAt") VALUES
('offer_default_1', 'consultation-strategique', 'messages-square', 'Consultation stratégique', 'Strategy consultation', 'Un échange avec un expert pour cadrer votre projet d''import avant d''engager le moindre franc.', 'A session with an expert to frame your import project before you commit any money.', ARRAY['Étude de votre projet d''importation', 'Conseils adaptés à votre budget et à votre marché', 'Repérage des risques (qualité, douane, délais)', 'Stratégie de sourcing sur mesure', 'Toutes vos questions, sans limite']::TEXT[], ARRAY['Review of your import project', 'Advice tailored to your budget and market', 'Risk spotting (quality, customs, lead times)', 'Tailor-made sourcing strategy', 'All your questions answered']::TEXT[], '30 000 FCFA', '30,000 FCFA', '≈ 50 $', '≈ $50', '30 minutes', '30 minutes', 'Populaire', 'Popular', true, 1, true, CURRENT_TIMESTAMP),
('offer_default_2', 'audit-fournisseur', 'shield-check', 'Audit fournisseur', 'Supplier audit', 'Nous allons voir l''usine sur place pour vérifier que votre fournisseur est fiable avant de payer.', 'We visit the factory in person to check your supplier is reliable before you pay.', ARRAY['Vérification de l''existence légale de l''entreprise', 'Visite de l''usine sur place', 'Contrôle de la capacité de production', 'Vérification des certifications', 'Rapport détaillé avec photos']::TEXT[], ARRAY['Company legal existence check', 'On-site factory visit', 'Production capacity check', 'Certification check', 'Detailed report with photos']::TEXT[], '30 000 FCFA', '30,000 FCFA', '≈ 50 $', '≈ $50', '3 à 5 jours', '3 to 5 days', NULL, NULL, false, 2, true, CURRENT_TIMESTAMP),
('offer_default_3', 'sourcing-accompagnement', 'search', 'Sourcing & accompagnement', 'Sourcing & support', 'Nous trouvons le bon fournisseur, négocions pour vous et suivons votre commande jusqu''à l''expédition.', 'We find the right supplier, negotiate for you and follow your order until it ships.', ARRAY['Recherche de fournisseurs qualifiés', 'Négociation des prix', 'Suivi de la production', 'Contrôle qualité avant expédition', 'Coordination de la logistique']::TEXT[], ARRAY['Search for qualified suppliers', 'Price negotiation', 'Production follow-up', 'Pre-shipment quality control', 'Logistics coordination']::TEXT[], '5 à 15 %', '5 to 15%', 'du montant de la commande', 'of the order amount', 'Selon la commande', 'Depends on the order', NULL, NULL, false, 3, true, CURRENT_TIMESTAMP),
('offer_default_4', 'immersion-chine', 'plane', 'Immersion Chine', 'China immersion trip', 'Un voyage d''affaires organisé de A à Z pour rencontrer vos fournisseurs en Chine.', 'A fully organised business trip to meet your suppliers in China.', ARRAY['Billets d''avion aller-retour', 'Hôtel 4 étoiles', 'Transport sur place', 'Visite de la Foire de Canton', 'Rencontres avec des fournisseurs', 'Guide francophone à vos côtés']::TEXT[], ARRAY['Return flights', '4-star hotel', 'Local transport', 'Canton Fair visit', 'Supplier meetings', 'French-speaking guide with you']::TEXT[], '2 500 000 FCFA', '2,500,000 FCFA', NULL, NULL, '7 à 10 jours', '7 to 10 days', NULL, NULL, false, 4, true, CURRENT_TIMESTAMP),
('offer_default_5', 'accompagnement-complet', 'crown', 'Accompagnement complet', 'Full support', 'On s''occupe de tout, du conseil à la livraison, avec un interlocuteur dédié.', 'We handle everything, from advice to delivery, with a dedicated contact person.', ARRAY['Consultation stratégique', 'Sourcing et audit des fournisseurs', 'Suivi de la production', 'Logistique gérée de bout en bout', 'Interlocuteur dédié, joignable 24h/24']::TEXT[], ARRAY['Strategy consultation', 'Sourcing and supplier audit', 'Production follow-up', 'End-to-end logistics', 'Dedicated contact, available 24/7']::TEXT[], 'Sur devis', 'On quote', 'selon votre projet', 'based on your project', NULL, NULL, NULL, NULL, false, 5, true, CURRENT_TIMESTAMP)
ON CONFLICT ("slug") DO NOTHING;
