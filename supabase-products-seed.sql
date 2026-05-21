delete from public.products
where name in (
  'Medjool Dates',
  'Siwa Dates',
  'Sukkary Dates',
  'Extra Virgin Olive Oil',
  'Premium Karkadeh',
  'Hibiscus Jam',
  'Date Jam',
  'Orange Jam',
  'Fig Jam',
  'Strawberry Jam'
);

insert into public.products (
  name,
  category,
  price,
  image_url,
  description,
  featured,
  is_active,
  stock,
  option_groups
)
values
(
  'Medjool Dates',
  'Dates',
  350,
  'https://images.unsplash.com/photo-1603048719539-9ecb4b2cdb52?q=80&w=1200',
  'Premium soft Medjool dates from Siwa Oasis.',
  true,
  true,
  25,
  '[
    {
      "name": "Weight",
      "key": "weight",
      "options": [
        { "label": "800 g", "value": "800 g", "priceMultiplier": 0.8 },
        { "label": "1 kg", "value": "1 kg", "priceMultiplier": 1 },
        { "label": "2.5 kg", "value": "2.5 kg", "priceMultiplier": 2.5 },
        { "label": "5 kg", "value": "5 kg", "priceMultiplier": 5 },
        { "label": "10 kg", "value": "10 kg", "priceMultiplier": 10 }
      ]
    }
  ]'::jsonb
),
(
  'Siwa Dates',
  'Dates',
  180,
  'https://images.unsplash.com/photo-1590080875515-8a3a8dc5735e?q=80&w=1200',
  'Naturally sweet Siwa dates for daily use.',
  true,
  true,
  30,
  '[
    {
      "name": "Weight",
      "key": "weight",
      "options": [
        { "label": "800 g", "value": "800 g", "priceMultiplier": 0.8 },
        { "label": "1 kg", "value": "1 kg", "priceMultiplier": 1 },
        { "label": "2.5 kg", "value": "2.5 kg", "priceMultiplier": 2.5 },
        { "label": "5 kg", "value": "5 kg", "priceMultiplier": 5 },
        { "label": "10 kg", "value": "10 kg", "priceMultiplier": 10 }
      ]
    }
  ]'::jsonb
),
(
  'Sukkary Dates',
  'Dates',
  280,
  'https://images.unsplash.com/photo-1623841930608-f5c8df0c44ef?q=80&w=1200',
  'Golden, soft Sukkary dates with a caramel taste.',
  false,
  true,
  22,
  '[
    {
      "name": "Weight",
      "key": "weight",
      "options": [
        { "label": "800 g", "value": "800 g", "priceMultiplier": 0.8 },
        { "label": "1 kg", "value": "1 kg", "priceMultiplier": 1 },
        { "label": "2.5 kg", "value": "2.5 kg", "priceMultiplier": 2.5 },
        { "label": "5 kg", "value": "5 kg", "priceMultiplier": 5 },
        { "label": "10 kg", "value": "10 kg", "priceMultiplier": 10 }
      ]
    }
  ]'::jsonb
),
(
  'Extra Virgin Olive Oil',
  'Olive Oil',
  260,
  'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?q=80&w=1200',
  'Cold-pressed olive oil with a smooth golden finish.',
  true,
  true,
  18,
  '[
    {
      "name": "Size",
      "key": "size",
      "options": [
        { "label": "250 ml", "value": "250 ml", "priceMultiplier": 0.5 },
        { "label": "500 ml", "value": "500 ml", "priceMultiplier": 1 },
        { "label": "1 L", "value": "1 L", "priceMultiplier": 1.9 },
        { "label": "2 L", "value": "2 L", "priceMultiplier": 3.7 },
        { "label": "5 L", "value": "5 L", "priceMultiplier": 8.8 }
      ]
    },
    {
      "name": "Package",
      "key": "package",
      "options": [
        { "label": "Glass bottle", "value": "Glass bottle", "priceModifier": 25 },
        { "label": "Plastic bottle", "value": "Plastic bottle", "priceModifier": 0 }
      ]
    }
  ]'::jsonb
),
(
  'Premium Karkadeh',
  'Karkadeh',
  120,
  'https://images.unsplash.com/photo-1597318181409-cf64d0b5d8a2?q=80&w=1200',
  'Premium loose deep red hibiscus petals sold by kilo.',
  false,
  true,
  20,
  '[
    {
      "name": "Weight",
      "key": "weight",
      "options": [
        { "label": "0.5 kg", "value": "0.5 kg", "priceMultiplier": 0.5 },
        { "label": "1 kg", "value": "1 kg", "priceMultiplier": 1 },
        { "label": "2 kg", "value": "2 kg", "priceMultiplier": 2 },
        { "label": "2.5 kg", "value": "2.5 kg", "priceMultiplier": 2.5 },
        { "label": "3 kg", "value": "3 kg", "priceMultiplier": 3 },
        { "label": "4 kg", "value": "4 kg", "priceMultiplier": 4 },
        { "label": "5 kg", "value": "5 kg", "priceMultiplier": 5 }
      ]
    }
  ]'::jsonb
),
(
  'Hibiscus Jam',
  'Jam',
  135,
  'https://images.unsplash.com/photo-1606914501449-5a96b6ce24ca?q=80&w=1200',
  'Floral hibiscus jam with a fresh sweet-tart taste.',
  true,
  true,
  16,
  '[
    {
      "name": "Weight",
      "key": "weight",
      "options": [
        { "label": "800 g", "value": "800 g", "priceMultiplier": 0.8 },
        { "label": "1 kg", "value": "1 kg", "priceMultiplier": 1 },
        { "label": "2.5 kg", "value": "2.5 kg", "priceMultiplier": 2.5 },
        { "label": "5 kg", "value": "5 kg", "priceMultiplier": 5 },
        { "label": "10 kg", "value": "10 kg", "priceMultiplier": 10 }
      ]
    }
  ]'::jsonb
),
(
  'Date Jam',
  'Jam',
  155,
  'https://images.unsplash.com/photo-1589367920969-ab8e050bbb04?q=80&w=1200',
  'Silky date jam made for breakfast and desserts.',
  false,
  true,
  14,
  '[
    {
      "name": "Weight",
      "key": "weight",
      "options": [
        { "label": "800 g", "value": "800 g", "priceMultiplier": 0.8 },
        { "label": "1 kg", "value": "1 kg", "priceMultiplier": 1 },
        { "label": "2.5 kg", "value": "2.5 kg", "priceMultiplier": 2.5 },
        { "label": "5 kg", "value": "5 kg", "priceMultiplier": 5 },
        { "label": "10 kg", "value": "10 kg", "priceMultiplier": 10 }
      ]
    }
  ]'::jsonb
),
(
  'Orange Jam',
  'Jam',
  125,
  'https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?q=80&w=1200',
  'Bright orange jam with natural citrus flavor.',
  false,
  true,
  14,
  '[
    {
      "name": "Weight",
      "key": "weight",
      "options": [
        { "label": "800 g", "value": "800 g", "priceMultiplier": 0.8 },
        { "label": "1 kg", "value": "1 kg", "priceMultiplier": 1 },
        { "label": "2.5 kg", "value": "2.5 kg", "priceMultiplier": 2.5 },
        { "label": "5 kg", "value": "5 kg", "priceMultiplier": 5 },
        { "label": "10 kg", "value": "10 kg", "priceMultiplier": 10 }
      ]
    }
  ]'::jsonb
),
(
  'Fig Jam',
  'Jam',
  140,
  'https://images.unsplash.com/photo-1606914501449-5a96b6ce24ca?q=80&w=1200',
  'Thick handmade fig jam with natural fruit sweetness.',
  false,
  true,
  12,
  '[
    {
      "name": "Weight",
      "key": "weight",
      "options": [
        { "label": "800 g", "value": "800 g", "priceMultiplier": 0.8 },
        { "label": "1 kg", "value": "1 kg", "priceMultiplier": 1 },
        { "label": "2.5 kg", "value": "2.5 kg", "priceMultiplier": 2.5 },
        { "label": "5 kg", "value": "5 kg", "priceMultiplier": 5 },
        { "label": "10 kg", "value": "10 kg", "priceMultiplier": 10 }
      ]
    }
  ]'::jsonb
),
(
  'Strawberry Jam',
  'Jam',
  130,
  'https://images.unsplash.com/photo-1585238342024-78d387f4a707?q=80&w=1200',
  'Classic strawberry jam with a smooth fruit finish.',
  false,
  true,
  15,
  '[
    {
      "name": "Weight",
      "key": "weight",
      "options": [
        { "label": "800 g", "value": "800 g", "priceMultiplier": 0.8 },
        { "label": "1 kg", "value": "1 kg", "priceMultiplier": 1 },
        { "label": "2.5 kg", "value": "2.5 kg", "priceMultiplier": 2.5 },
        { "label": "5 kg", "value": "5 kg", "priceMultiplier": 5 },
        { "label": "10 kg", "value": "10 kg", "priceMultiplier": 10 }
      ]
    }
  ]'::jsonb
);

notify pgrst, 'reload schema';
