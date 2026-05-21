const groceryWeights = [
  { label: '800 g', value: '800 g', priceMultiplier: 0.8 },
  { label: '1 kg', value: '1 kg', priceMultiplier: 1 },
  { label: '2.5 kg', value: '2.5 kg', priceMultiplier: 2.5 },
  { label: '5 kg', value: '5 kg', priceMultiplier: 5 },
  { label: '10 kg', value: '10 kg', priceMultiplier: 10 },
];

const karkadehLooseWeights = [
  { label: '0.5 kg', value: '0.5 kg', priceMultiplier: 0.5 },
  { label: '1 kg', value: '1 kg', priceMultiplier: 1 },
  { label: '2 kg', value: '2 kg', priceMultiplier: 2 },
  { label: '2.5 kg', value: '2.5 kg', priceMultiplier: 2.5 },
  { label: '3 kg', value: '3 kg', priceMultiplier: 3 },
  { label: '4 kg', value: '4 kg', priceMultiplier: 4 },
  { label: '5 kg', value: '5 kg', priceMultiplier: 5 },
];

const oliveOilSizes = [
  { label: '250 ml', value: '250 ml', priceMultiplier: 0.5 },
  { label: '500 ml', value: '500 ml', priceMultiplier: 1 },
  { label: '1 L', value: '1 L', priceMultiplier: 1.9 },
  { label: '2 L', value: '2 L', priceMultiplier: 3.7 },
  { label: '5 L', value: '5 L', priceMultiplier: 8.8 },
];

const oilPackages = [
  { label: 'Glass bottle', value: 'Glass bottle', priceModifier: 25 },
  { label: 'Plastic bottle', value: 'Plastic bottle', priceModifier: 0 },
];

export const categories = [
  {
    id: 'dates',
    name: 'Dates',
    route: 'Dates',
    image:
      'https://images.unsplash.com/photo-1603048719539-9ecb4b2cdb52?q=80&w=600',
  },
  {
    id: 'oils',
    name: 'Olive Oil',
    route: 'OliveOils',
    image:
      'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?q=80&w=600',
  },
  {
    id: 'karkadeh',
    name: 'Karkadeh',
    route: 'Karkadeh',
    image:
      'https://images.unsplash.com/photo-1597318181409-cf64d0b5d8a2?q=80&w=600',
  },
  {
    id: 'jam',
    name: 'Jam',
    route: 'Jam',
    image:
      'https://images.unsplash.com/photo-1606914501449-5a96b6ce24ca?q=80&w=600',
  },
];

export const products = [
  {
    id: 'dates-1',
    category: 'Dates',
    name: 'Medjool Dates',
    price: 350,
    image:
      'https://images.unsplash.com/photo-1603048719539-9ecb4b2cdb52?q=80&w=1200',
    description: 'Premium soft Medjool dates from Siwa Oasis.',
    featured: true,
    optionGroups: [{ name: 'Weight', key: 'weight', options: groceryWeights }],
  },
  {
    id: 'dates-2',
    category: 'Dates',
    name: 'Siwa Dates',
    price: 180,
    image:
      'https://images.unsplash.com/photo-1590080875515-8a3a8dc5735e?q=80&w=1200',
    description: 'Naturally sweet Siwa dates for daily use.',
    featured: true,
    optionGroups: [{ name: 'Weight', key: 'weight', options: groceryWeights }],
  },
  {
    id: 'dates-3',
    category: 'Dates',
    name: 'Sukkary Dates',
    price: 280,
    image:
      'https://images.unsplash.com/photo-1623841930608-f5c8df0c44ef?q=80&w=1200',
    description: 'Golden, soft Sukkary dates with a caramel taste.',
    optionGroups: [{ name: 'Weight', key: 'weight', options: groceryWeights }],
  },
  {
    id: 'oils-1',
    category: 'Olive Oil',
    name: 'Extra Virgin Olive Oil',
    price: 260,
    image:
      'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?q=80&w=1200',
    description: 'Cold-pressed olive oil with a smooth golden finish.',
    featured: true,
    optionGroups: [
      { name: 'Size', key: 'size', options: oliveOilSizes },
      { name: 'Package', key: 'package', options: oilPackages },
    ],
  },
  {
    id: 'karkadeh-1',
    category: 'Karkadeh',
    name: 'Premium Karkadeh',
    price: 120,
    image:
      'https://images.unsplash.com/photo-1597318181409-cf64d0b5d8a2?q=80&w=1200',
    description: 'Premium loose deep red hibiscus petals sold by kilo.',
    optionGroups: [{ name: 'Weight', key: 'weight', options: karkadehLooseWeights }],
  },
  {
    id: 'jam-1',
    category: 'Jam',
    name: 'Hibiscus Jam',
    price: 135,
    image:
      'https://images.unsplash.com/photo-1606914501449-5a96b6ce24ca?q=80&w=1200',
    description: 'Floral hibiscus jam with a fresh sweet-tart taste.',
    featured: true,
    optionGroups: [{ name: 'Weight', key: 'weight', options: groceryWeights }],
  },
  {
    id: 'jam-2',
    category: 'Jam',
    name: 'Date Jam',
    price: 155,
    image:
      'https://images.unsplash.com/photo-1589367920969-ab8e050bbb04?q=80&w=1200',
    description: 'Silky date jam made for breakfast and desserts.',
    optionGroups: [{ name: 'Weight', key: 'weight', options: groceryWeights }],
  },
  {
    id: 'jam-3',
    category: 'Jam',
    name: 'Orange Jam',
    price: 125,
    image:
      'https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?q=80&w=1200',
    description: 'Bright orange jam with natural citrus flavor.',
    optionGroups: [{ name: 'Weight', key: 'weight', options: groceryWeights }],
  },
  {
    id: 'jam-4',
    category: 'Jam',
    name: 'Fig Jam',
    price: 140,
    image:
      'https://images.unsplash.com/photo-1606914501449-5a96b6ce24ca?q=80&w=1200',
    description: 'Thick handmade fig jam with natural fruit sweetness.',
    optionGroups: [{ name: 'Weight', key: 'weight', options: groceryWeights }],
  },
  {
    id: 'jam-5',
    category: 'Jam',
    name: 'Strawberry Jam',
    price: 130,
    image:
      'https://images.unsplash.com/photo-1585238342024-78d387f4a707?q=80&w=1200',
    description: 'Classic strawberry jam with a smooth fruit finish.',
    optionGroups: [{ name: 'Weight', key: 'weight', options: groceryWeights }],
  },
];
