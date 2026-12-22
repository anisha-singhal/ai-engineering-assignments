import test from "node:test";
import assert from "node:assert/strict";
import { searchProduct, filterProducts, checkStock, bundlePrice } from "../catalog.js";

test("lookup by normalized name and unknown product", () => {
  assert.equal(searchProduct("  macbook   air ").product.price, 90000);
  assert.equal(searchProduct("iPhone").found, false);
});

test("maxPrice is inclusive and stock is reported", () => {
  const names = filterProducts({ category: "laptop", maxPrice: 60000 }).products.map((p) => p.name);
  assert.deepEqual(names, ["Lenovo IdeaPad", "ASUS Vivobook", "Dell Inspiron"]);
  assert.equal(checkStock("Dell Inspiron").available, false);
});

test("RAM filter compares numbers and skips products without RAM", () => {
  const r = filterProducts({ category: "laptop", maxPrice: 60000, minRamGB: 16 });
  assert.deepEqual(r.products.map((p) => [p.name, p.inStock]), [["ASUS Vivobook", true], ["Dell Inspiron", false]]);
  assert.equal(filterProducts({ category: "accessories", minRamGB: 8 }).count, 0);
  assert.equal(filterProducts({ category: "laptop", minRamGB: 32 }).count, 0);
});

test("bundle total and budget check", () => {
  const b = bundlePrice([{ productName: "ASUS Vivobook", quantity: 1 }, { productName: "Logitech Mouse", quantity: 1 }], 60000);
  assert.equal(b.total, 56500);
  assert.equal(b.withinBudget, true);
  assert.equal(bundlePrice([{ productName: "Nope", quantity: 1 }]).ok, false);
});
