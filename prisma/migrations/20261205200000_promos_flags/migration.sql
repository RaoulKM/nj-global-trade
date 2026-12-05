-- Promotions sur les formules
ALTER TABLE "Offer" ADD COLUMN "promoPriceFr" TEXT,
ADD COLUMN "promoPriceEn" TEXT,
ADD COLUMN "promoLabelFr" TEXT,
ADD COLUMN "promoLabelEn" TEXT,
ADD COLUMN "promoEndsAt" TIMESTAMP(3);

-- Drapeau des pays desservis
ALTER TABLE "DeliveryZone" ADD COLUMN "code" TEXT NOT NULL DEFAULT '';

UPDATE "DeliveryZone" SET "code" = CASE "countryFr"
  WHEN 'Chine' THEN 'CN'
  WHEN 'Cameroun' THEN 'CM'
  WHEN 'Côte d''Ivoire' THEN 'CI'
  WHEN 'Sénégal' THEN 'SN'
  WHEN 'Burkina Faso' THEN 'BF'
  WHEN 'Bénin' THEN 'BJ'
  WHEN 'Gabon' THEN 'GA'
  WHEN 'Mali' THEN 'ML'
  WHEN 'Guinée' THEN 'GN'
  WHEN 'Guinée Conakry' THEN 'GN'
  WHEN 'Belgique' THEN 'BE'
  WHEN 'France' THEN 'FR'
  WHEN 'Allemagne' THEN 'DE'
  WHEN 'Suisse' THEN 'CH'
  WHEN 'Canada' THEN 'CA'
  WHEN 'États-Unis' THEN 'US'
  WHEN 'USA' THEN 'US'
  ELSE "code" END
WHERE "code" = '';

-- Nouveaux pays desservis (ajoutés seulement s'ils n'existent pas déjà)
INSERT INTO "DeliveryZone" ("id", "countryFr", "countryEn", "code", "city", "latitude", "longitude", "isHub", "order", "published", "updatedAt")
SELECT v.id, v.fr, v.en, v.code, v.city, v.lat, v.lng, false, v.ord, true, CURRENT_TIMESTAMP
FROM (VALUES
  ('zone_ga', 'Gabon', 'Gabon', 'GA', 'Libreville', 0.39, 9.45, 2),
  ('zone_ml', 'Mali', 'Mali', 'ML', 'Bamako', 12.64, -8.0, 5),
  ('zone_gn', 'Guinée Conakry', 'Guinea', 'GN', 'Conakry', 9.64, -13.58, 6),
  ('zone_be', 'Belgique', 'Belgium', 'BE', 'Bruxelles', 50.85, 4.35, 9),
  ('zone_fr', 'France', 'France', 'FR', 'Paris', 48.86, 2.35, 10),
  ('zone_de', 'Allemagne', 'Germany', 'DE', 'Berlin', 52.52, 13.4, 11),
  ('zone_ch', 'Suisse', 'Switzerland', 'CH', 'Genève', 46.2, 6.14, 12),
  ('zone_ca', 'Canada', 'Canada', 'CA', 'Montréal', 45.5, -73.57, 13),
  ('zone_us', 'États-Unis', 'United States', 'US', 'New York', 40.71, -74.0, 14)
) AS v(id, fr, en, code, city, lat, lng, ord)
WHERE NOT EXISTS (SELECT 1 FROM "DeliveryZone" z WHERE z."code" = v.code OR z."countryFr" = v.fr);
