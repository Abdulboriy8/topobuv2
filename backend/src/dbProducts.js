import Product from './models/Product.js';

export async function listProducts() {
  const docs = await Product.find().sort({ _id: -1 });
  return docs.map((d) => d.toJSON());
}

export async function findProductById(id) {
  try {
    const doc = await Product.findById(id);
    return doc ? doc.toJSON() : null;
  } catch {
    return null;
  }
}

export async function createProduct(input) {
  const doc = await Product.create({
    name: input.name,
    category: input.category,
    price: Number(input.price) || 0,
    oldPrice: input.oldPrice ? Number(input.oldPrice) : null,
    stock: Number.isFinite(Number(input.stock)) ? Number(input.stock) : 20,
    badge: input.badge || null,
    sizes: Array.isArray(input.sizes) ? input.sizes.map(Number) : [],
    colors: Array.isArray(input.colors) ? input.colors : [],
    rating: input.rating ? Number(input.rating) : 4.5,
    reviews: input.reviews ? Number(input.reviews) : 0,
    imageUrl: input.imageUrl || null,
  });
  return doc.toJSON();
}

export async function updateProduct(id, input) {
  const update = {};
  for (const f of ['name', 'category', 'badge', 'imageUrl']) {
    if (input[f] !== undefined) update[f] = input[f];
  }
  if (input.price !== undefined) update.price = Number(input.price) || 0;
  if (input.oldPrice !== undefined) update.oldPrice = input.oldPrice ? Number(input.oldPrice) : null;
  if (input.stock !== undefined) update.stock = Number(input.stock) || 0;
  if (input.sizes !== undefined) update.sizes = Array.isArray(input.sizes) ? input.sizes.map(Number) : undefined;
  if (input.colors !== undefined) update.colors = Array.isArray(input.colors) ? input.colors : undefined;

  try {
    const doc = await Product.findByIdAndUpdate(id, update, { new: true });
    return doc ? doc.toJSON() : null;
  } catch {
    return null;
  }
}

export async function deleteProduct(id) {
  try {
    const res = await Product.findByIdAndDelete(id);
    return !!res;
  } catch {
    return false;
  }
}

export async function releaseStock(items) {
  for (const { productId, qty } of items) {
    await Product.updateOne({ _id: productId }, { $inc: { stock: qty } });
  }
}

// Atomically reduces stock for each ordered line, item by item. Each update
// only succeeds if there's still enough stock at the moment it runs (the
// `stock: { $gte: qty }` condition), so two people buying the last pair at
// the same time can't both succeed — Mongo resolves it safely without a
// separate "check then write" step that could race.
export async function reserveStock(items) {
  const applied = [];
  try {
    for (const { productId, qty } of items) {
      const doc = await Product.findOneAndUpdate(
        { _id: productId, stock: { $gte: qty } },
        { $inc: { stock: -qty } },
        { new: true }
      );
      if (!doc) {
        const product = await Product.findById(productId);
        const name = product ? product.name : productId;
        const stock = product ? product.stock : 0;
        throw new Error(`"${name}" uchun yetarli zaxira yo'q (qolgan: ${stock}).`);
      }
      applied.push({ productId, qty });
    }
  } catch (err) {
    // Roll back whatever succeeded before the failure, so a partially
    // processed order never silently leaves stock counts wrong.
    await releaseStock(applied);
    throw err;
  }
}
