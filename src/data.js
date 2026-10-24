// Dados demo — contrato listings.schema.json (HOME-07). Fonte única para a app Next.js.
export const listings = [
  { id: "lst_talatona1", title: "Moradia T3 no Talatona", price: { amount: 120000000, currency: "AOA", period: "total" }, location: { label: "Talatona, Luanda", id: "talatona" }, features: { bedrooms: 3, bathrooms: 2, area_m2: 220 }, cover_image: { url: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=70&auto=format&fit=crop", alt: "Moradia T3 no Talatona", width: 800, height: 533 }, verification: { badge: false, level: null }, sponsored: false, category: "moradia" },
  { id: "lst_benguela1", title: "Apartamento T2 na Baía Azul", price: { amount: 350000, currency: "AOA", period: "month" }, location: { label: "Benguela", id: "benguela" }, features: { bedrooms: 2, bathrooms: 1, area_m2: 95 }, cover_image: { url: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&q=70&auto=format&fit=crop", alt: "Apartamento T2 na Benguela", width: 800, height: 533 }, verification: { badge: true, level: "contact_verified" }, sponsored: true, category: "apartamento" },
  { id: "lst_viana1", title: "Terreno 600 m2 em Viana", price: { amount: 45000000, currency: "AOA", period: "total" }, location: { label: "Viana, Luanda", id: "viana" }, features: { bedrooms: null, bathrooms: null, area_m2: 600 }, cover_image: { url: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&q=70&auto=format&fit=crop", alt: "Terreno em Viana", width: 800, height: 533 }, verification: { badge: false, level: null }, sponsored: false, category: "terreno" },
  { id: "lst_lubango1", title: "Moradia T4 no Lubango", price: { amount: 85000000, currency: "AOA", period: "total" }, location: { label: "Lubango, Huíla", id: "huila" }, features: { bedrooms: 4, bathrooms: 3, area_m2: 310 }, cover_image: { url: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=70&auto=format&fit=crop", alt: "Moradia T4 no Lubango", width: 800, height: 533 }, verification: { badge: true, level: "contact_verified" }, sponsored: false, category: "moradia" },
  { id: "lst_maianga1", title: "Quarto mobilado na Maianga", price: { amount: 120000, currency: "AOA", period: "month" }, location: { label: "Maianga, Luanda", id: "luanda" }, features: { bedrooms: 1, bathrooms: null, area_m2: null }, cover_image: { url: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800&q=70&auto=format&fit=crop", alt: "Quarto mobilado na Maianga", width: 800, height: 533 }, verification: { badge: false, level: null }, sponsored: false, category: "quarto" },
  { id: "lst_kinaxixi1", title: "Escritório no Kinaxixi", price: { amount: 280000, currency: "AOA", period: "month" }, location: { label: "Luanda", id: "luanda" }, features: { bedrooms: null, bathrooms: 1, area_m2: 85 }, cover_image: { url: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&q=70&auto=format&fit=crop", alt: "Escritório no Kinaxixi", width: 800, height: 533 }, verification: { badge: false, level: null }, sponsored: true, category: "escritorio" }
];

export const locations = [
  { id: "luanda", label: "Luanda", aliases: ["luanda"], featured: true, n: 1240, img: "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=600&q=70&auto=format&fit=crop" },
  { id: "benguela", label: "Benguela", aliases: ["benguela"], featured: true, n: 386, img: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=70&auto=format&fit=crop" },
  { id: "huila", label: "Huíla", aliases: ["huila", "lubango"], featured: true, n: 214, img: "https://images.unsplash.com/photo-1472214103451-9374bd1c798e?w=600&q=70&auto=format&fit=crop" },
  { id: "cabinda", label: "Cabinda", aliases: ["cabinda"], featured: true, n: 98, img: "https://images.unsplash.com/photo-1494522855154-9297ac14b55f?w=600&q=70&auto=format&fit=crop" }
];

export const categories = [
  { slug: "moradia", label: "Moradias", count: 410, wide: 3, img: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=900&q=70&auto=format&fit=crop" },
  { slug: "apartamento", label: "Apartamentos", count: 320, wide: 3, img: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=900&q=70&auto=format&fit=crop" },
  { slug: "terreno", label: "Terrenos", count: 180, wide: 2, img: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=600&q=70&auto=format&fit=crop" },
  { slug: "escritorio", label: "Escritórios", count: 95, wide: 2, img: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=600&q=70&auto=format&fit=crop" },
  { slug: "quarto", label: "Quartos", count: 150, wide: 2, img: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=600&q=70&auto=format&fit=crop" }
];
