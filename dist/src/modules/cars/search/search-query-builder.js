import { ilike, SQL, and } from "drizzle-orm";
import { cars } from "../../../db/schema/index.js";
export function buildSearchQueryParts(filters) {
    const parts = [];
    if (filters.brand) {
        parts.push(ilike(cars.brand, `%${filters.brand}%`));
    }
    if (filters.model) {
        parts.push(ilike(cars.model, `%${filters.model}%`));
    }
    if (filters.version) {
        parts.push(ilike(cars.version, `%${filters.version}%`));
    }
    if (parts.length) {
        return {};
    }
    return { where: parts.length === 1 ? parts[0] : and(...parts) };
}
//# sourceMappingURL=search-query-builder.js.map