-- Nouveau service « Implantation en Asie » (société à Hong Kong ou en Chine)
-- Placé après Conseils : les services suivants descendent d'un rang
UPDATE "Service" SET "order" = "order" + 1, "updatedAt" = CURRENT_TIMESTAMP
WHERE "order" >= 4 AND "slug" <> 'implantation'
  AND NOT EXISTS (SELECT 1 FROM "Service" WHERE "slug" = 'implantation');

INSERT INTO "Service" ("id", "slug", "icon", "status", "hasPage", "titleFr", "titleEn", "shortFr", "shortEn", "contentFr", "contentEn", "image", "order", "published", "updatedAt")
VALUES (
  'service_implantation',
  'implantation',
  'building',
  'ACTIVE',
  false,
  'Implantation en Asie',
  'Set up in Asia',
  'Votre société à Hong Kong ou en Chine, montée pour vous et suivie en français.',
  'Your company in Hong Kong or China, set up for you and handled in French.',
  '',
  '',
  NULL,
  4,
  true,
  CURRENT_TIMESTAMP
)
ON CONFLICT ("slug") DO NOTHING;
