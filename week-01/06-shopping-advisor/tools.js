import { tool } from "@langchain/core/tools";
import { TavilySearch } from "@langchain/tavily";
import { z } from "zod";
import { searchProduct, filterProducts, checkStock, bundlePrice } from "./catalog.js";

const logged = (name, fn) => async (input) => {
  const output = fn(input);
  console.log(`  [tool executed] ${name} ${JSON.stringify(input)} -> ${JSON.stringify(output).slice(0, 300)}`);
  return JSON.stringify(output);
};

const price = z.number().nonnegative().finite();

export const searchProductTool = tool(logged("search_product", ({ productName }) => searchProduct(productName)), {
  name: "search_product",
  description: "Get one STORE product by name: store price (INR), RAM, stock.",
  schema: z.object({ productName: z.string().min(1).describe("Product name, e.g. MacBook Air") }),
});

export const filterProductsTool = tool(logged("filter_products", filterProducts), {
  name: "filter_products",
  description: "List STORE products in a category (laptop or accessories) within an inclusive max price and optional minimum RAM. Results include stock and inStock.",
  schema: z.object({
    category: z.string().min(1).describe("laptop or accessories"),
    maxPrice: price.optional().describe("Inclusive maximum price in INR"),
    minRamGB: z.number().int().positive().max(256).optional().describe("Minimum RAM in GB"),
  }),
});

export const checkStockTool = tool(logged("check_stock", ({ productName }) => checkStock(productName)), {
  name: "check_stock",
  description: "Check STORE availability (units in stock) for one product.",
  schema: z.object({ productName: z.string().min(1) }),
});

export const bundleTool = tool(logged("calculate_bundle_price", ({ items, budget }) => bundlePrice(items, budget)), {
  name: "calculate_bundle_price",
  description: "Exact combined STORE price of several products (with quantities) and whether it fits an optional budget. Use for bundles instead of adding prices yourself.",
  schema: z.object({
    items: z.array(z.object({ productName: z.string().min(1), quantity: z.number().int().positive().max(20) })).min(1),
    budget: price.optional().describe("Budget in INR"),
  }),
});

// External research only; it cannot know our store's stock.
export const webSearchTool = new TavilySearch({ maxResults: 5, topic: "general" });

export const tools = [searchProductTool, filterProductsTool, checkStockTool, bundleTool, webSearchTool];
