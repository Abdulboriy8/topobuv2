import { listProducts, createProduct } from './dbProducts.js';

const COLORS = ['black', 'white', 'brown', 'gray', 'red', 'navy'];
const SIZES = [39, 40, 41, 42, 43, 44, 45, 46];

const NAMES = {
  sport: ['Sport krossovka', 'Yugurish krossovkasi', 'Trening krossovkasi', 'Basketbol krossovkasi'],
  kundalik: ['Kundalik krossovka', 'Kundalik poyabzal', 'Loafer poyabzal', 'Kanvas krossovka'],
  ishchi: ['Ishchi botinka', 'Ishchi etik', 'Mustahkam botinka', 'Qishki ishchi etik'],
  klassik: ['Klassik tufli', 'Klassik charm tufli', 'Oksford tufli', 'Derbi tufli'],
  sandal: ['Yozgi sandallar', 'Charm sandal', 'Sport sandal', 'Yengil shlyopanka'],
};

export async function seedProducts() {
  const existing = await listProducts();
  if (existing.length > 0) return;

  let id = 1;
  for (const cat of Object.keys(NAMES)) {
    for (const nm of NAMES[cat]) {
      for (let v = 0; v < 2; v++) {
        const price = [219000, 249000, 320000, 399000, 450000, 470000, 499000, 599000, 650000, 720000][(id + v) % 10];
        const onSale = id % 5 === 0;
        const badge = onSale ? 'sale' : id % 4 === 0 ? 'top' : id % 3 === 0 ? 'new' : null;
        const stock = 3 + ((id * 7) % 40); // varied stock levels, some intentionally low for the admin "low stock" view

        await createProduct({
          name: nm + (v ? ' Pro' : ''),
          category: cat,
          price: onSale ? Math.round((price * 0.83) / 1000) * 1000 : price,
          oldPrice: onSale ? price : null,
          stock,
          badge,
          rating: (3.7 + ((id * 13) % 13) / 10).toFixed(1),
          reviews: 40 + ((id * 17) % 260),
          sizes: SIZES.filter((s, si) => (id + si) % 3 !== 0),
          colors: COLORS.filter((c, ci) => (id + ci) % 3 !== 2),
        });
        id++;
      }
    }
  }
  console.log(`[seedProducts] Boshlang'ich katalog yaratildi (${id - 1} ta mahsulot).`);
}
