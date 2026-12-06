ALTER TABLE "Car"
ADD COLUMN "slug" TEXT,
ADD COLUMN "descriptionFr" VARCHAR(600),
ADD COLUMN "descriptionEn" VARCHAR(600),
ADD COLUMN "descriptionAr" VARCHAR(600);

DO $$
DECLARE
  car_row RECORD;
  base_slug TEXT;
  candidate TEXT;
  suffix INTEGER;
BEGIN
  FOR car_row IN
    SELECT "id", "brand", "model", "year"
    FROM "Car"
    ORDER BY "createdAt", "id"
  LOOP
    base_slug := trim(BOTH '-' FROM regexp_replace(
      regexp_replace(
        replace(
          replace(
            replace(
              replace(
                replace(lower(normalize(concat_ws('-', car_row."brand", car_row."model", car_row."year"), NFD)), 'æ', 'ae'),
                'œ',
                'oe'
              ),
              'ø',
              'o'
            ),
            'ł',
            'l'
          ),
          'ß',
          'ss'
        ),
        U&'[\0300-\036f]',
        '',
        'g'
      ),
      '[^a-z0-9]+',
      '-',
      'g'
    ));

    IF base_slug = '' THEN
      base_slug := 'car';
    END IF;

    candidate := base_slug;
    suffix := 2;
    WHILE EXISTS (SELECT 1 FROM "Car" WHERE "slug" = candidate) LOOP
      candidate := base_slug || '-' || suffix;
      suffix := suffix + 1;
    END LOOP;

    UPDATE "Car" SET "slug" = candidate WHERE "id" = car_row."id";
  END LOOP;
END $$;

CREATE UNIQUE INDEX "Car_slug_key" ON "Car"("slug");
