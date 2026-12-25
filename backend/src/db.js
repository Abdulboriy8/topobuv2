import User from './models/User.js';

export async function findUserByEmail(email) {
  const doc = await User.findOne({ email: email.toLowerCase() });
  return doc ? docToRaw(doc) : null;
}

export async function findUserById(id) {
  try {
    const doc = await User.findById(id);
    return doc ? docToRaw(doc) : null;
  } catch {
    return null; // malformed id
  }
}

export async function createUser({ firstName, lastName, email, phone, passwordHash, role = 'user' }) {
  const doc = await User.create({ firstName, lastName, email, phone, passwordHash, role });
  return docToRaw(doc);
}

export async function updateUser(id, fields) {
  const allowed = {};
  for (const k of ['firstName','lastName','email','phone','avatarUrl','savedCards']) if (fields[k] !== undefined) allowed[k] = fields[k];
  if (allowed.email) allowed.email = allowed.email.toLowerCase().trim();
  const doc = await User.findByIdAndUpdate(id, allowed, { new: true, runValidators: true });
  return doc ? docToRaw(doc) : null;
}

export async function setUserRole(id, role) {
  const doc = await User.findByIdAndUpdate(id, { role }, { new: true });
  return doc ? docToRaw(doc) : null;
}

export async function listUsers() {
  const docs = await User.find().sort({ _id: -1 });
  return docs.map(docToRaw);
}

export function toPublicUser(user) {
  if (!user) return null;
  const { passwordHash, ...publicUser } = user;
  return { ...publicUser, role: publicUser.role || 'user' };
}

// Internal helper — Mongoose documents need .toJSON() to apply our id/_id
// transform (see models/User.js) and become a plain, JSON-serialisable object.
function docToRaw(doc) {
  return doc.toJSON();
}


export async function updateUserPassword(id, passwordHash) {
  const doc = await User.findByIdAndUpdate(id, { passwordHash }, { new: true });
  return doc ? docToRaw(doc) : null;
}

export async function addUserCard(id, card) {
  const doc = await User.findByIdAndUpdate(id, { $push: { savedCards: card } }, { new: true });
  return doc ? docToRaw(doc) : null;
}

export async function removeUserCard(id, cardId) {
  const doc = await User.findByIdAndUpdate(id, { $pull: { savedCards: { id: cardId } } }, { new: true });
  return doc ? docToRaw(doc) : null;
}

export async function addPoints(id, n) {
  await User.updateOne({ _id: id }, { $inc: { points: n } });
}

// Ball yetarli bo'lsagina yechadi (bir vaqtda ikki buyurtma bo'lsa ham).
export async function spendPoints(id, n) {
  const r = await User.updateOne({ _id: id, points: { $gte: n } }, { $inc: { points: -n } });
  return r.modifiedCount === 1;
}

export async function setNotify(id, productId, on) {
  const doc = await User.findByIdAndUpdate(id, on ? { $addToSet: { notify: productId } } : { $pull: { notify: productId } }, { new: true });
  return doc ? docToRaw(doc) : null;
}
