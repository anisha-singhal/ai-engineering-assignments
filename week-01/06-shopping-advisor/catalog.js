// Fictional store catalogue (INR).
export const products = [
  { id: 1, name: "Lenovo IdeaPad", category: "laptop", price: 45000, stock: 8, ram: "8GB" },
  { id: 2, name: "ASUS Vivobook", category: "laptop", price: 55000, stock: 5, ram: "16GB" },
  { id: 3, name: "MacBook Air", category: "laptop", price: 90000, stock: 3, ram: "16GB" },
  { id: 4, name: "Dell Inspiron", category: "laptop", price: 60000, stock: 0, ram: "16GB" },
  { id: 5, name: "Logitech Mouse", category: "accessories", price: 1500, stock: 20 },
  { id: 6, name: "Mechanical Keyboard", category: "accessories", price: 3500, stock: 12 },
];

const norm = (s) => s.trim().toLowerCase().replace(/\s+/g, " ");
const ramGB = (p) => (p.ram ? parseInt(p.ram, 10) : null); // "16GB" -> 16; accessories have none
const view = (p) => ({ ...p, inStock: p.stock > 0 });

export function findProduct(productName) {
  const q = norm(productName);
  return products.find((p) => norm(p.name) === q) ?? products.find((p) => norm(p.name).includes(q));
}

export function searchProduct(productName) {
  const p = findProduct(productName);
  return p ? { found: true, product: view(p) } : { found: false, message: `No product named "${productName}" in the store.` };
}

// Deterministic filter: maxPrice inclusive; minRamGB excludes products without a RAM spec.
export function filterProducts({ category, maxPrice, minRamGB }) {
  const matches = products.filter((p) =>
    p.category === norm(category) &&
    (maxPrice === undefined || p.price <= maxPrice) &&
    (minRamGB === undefined || (ramGB(p) ?? -1) >= minRamGB));
  return { count: matches.length, products: matches.map(view) };
}

export function checkStock(productName) {
  const p = findProduct(productName);
  return p
    ? { found: true, name: p.name, stock: p.stock, available: p.stock > 0 }
    : { found: false, message: `No product named "${productName}" in the store.` };
}

// Bonus: combined price of selected products and budget check.
export function bundlePrice(items, budget) {
  const lines = [];
  for (const { productName, quantity } of items) {
    const p = findProduct(productName);
    if (!p) return { ok: false, message: `Unknown product "${productName}".` };
    lines.push({ name: p.name, unitPrice: p.price, quantity, subtotal: p.price * quantity, inStock: p.stock >= quantity });
  }
  const total = lines.reduce((sum, l) => sum + l.subtotal, 0);
  return { ok: true, lines, total, ...(budget !== undefined && { budget, withinBudget: total <= budget, difference: budget - total }) };
}
