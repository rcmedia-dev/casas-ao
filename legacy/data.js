// Dados demo — contrato listings.schema.json (HOME-07)
window.CASASAO_DATA = {
listings: [
{ id: "lst_talatona1", title: "Moradia T3 no Talatona", price: { amount: 120000000, currency: "AOA", period: "total" }, location: { label: "Talatona, Luanda", id: "talatona" }, features: { bedrooms: 3, bathrooms: 2, area_m2: 220 }, cover_image: { url: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=70&auto=format&fit=crop", alt: "Moradia T3 no Talatona", width: 800, height: 533 }, verification: { badge: false, level: null }, sponsored: false, category: "moradia" },
{ id: "lst_benguela1", title: "Apartamento T2 na Baía Azul", price: { amount: 350000, currency: "AOA", period: "month" }, location: { label: "Benguela", id: "benguela" }, features: { bedrooms: 2, bathrooms: 1, area_m2: 95 }, cover_image: { url: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&q=70&auto=format&fit=crop", alt: "Apartamento T2 na Benguela", width: 800, height: 533 }, verification: { badge: true, level: "contact_verified" }, sponsored: true, category: "apartamento" },
{ id: "lst_viana1", title: "Terreno 600 m2 em Viana", price: { amount: 45000000, currency: "AOA", period: "total" }, location: { label: "Viana, Luanda", id: "viana" }, features: { bedrooms: null, bathrooms: null, area_m2: 600 }, cover_image: { url: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&q=70&auto=format&fit=crop", alt: "Terreno em Viana", width: 800, height: 533 }, verification: { badge: false, level: null }, sponsored: false, category: "terreno" }
],
locs: [
{ id: "luanda", label: "Luanda", aliases: ["luanda"], featured: true, n: 1240, img: "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=600&q=70&auto=format&fit=crop" },
{ id: "benguela", label: "Benguela", aliases: ["benguela"], featured: true, n: 386, img: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=70&auto=format&fit=crop" },
{ id: "huila", label: "Huíla", aliases: ["huila", "lubango"], featured: true, n: 214, img: "https://images.unsplash.com/photo-1472214103451-9374bd1c798e?w=600&q=70&auto=format&fit=crop" },
{ id: "cabinda", label: "Cabinda", aliases: ["cabinda"], featured: true, n: 98, img: "https://images.unsplash.com/photo-1494522855154-9297ac14b55f?w=600&q=70&auto=format&fit=crop" }
]
};
