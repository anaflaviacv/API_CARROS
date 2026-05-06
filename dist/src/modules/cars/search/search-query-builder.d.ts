import { SQL } from "drizzle-orm";
import type { SearchFilters } from "../cars.schema.js";
export declare function buildSearchQueryParts(filters: SearchFilters): {
    where?: never;
} | {
    where: SQL<unknown> | undefined;
};
//# sourceMappingURL=search-query-builder.d.ts.map