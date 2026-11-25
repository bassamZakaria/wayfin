import "server-only";
import { createMockSupplier } from "./supplier/mock";
import type { HotelSupplier } from "./supplier/types";

export * from "./supplier/types";
export { SupplierError, mapRates } from "./supplier/mapper";
export { createMockSupplier } from "./supplier/mock";

let supplier: HotelSupplier | undefined;
// shortcut: mock supplier only, add a LiteAPI/GTBeds adapter here when a key exists
export const getSupplier = (): HotelSupplier => (supplier ??= createMockSupplier());
export * from "./content/store";
import { createMockContentStore, type ContentStore } from "./content/store";

let content: ContentStore | undefined;
// shortcut: seed-backed content, swap for Firestore once the admin edits content (phase 2)
export const getContent = (): ContentStore => (content ??= createMockContentStore());
