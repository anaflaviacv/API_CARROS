import { z } from "zod";
export declare const createCarSchema: z.ZodObject<{
    brand: z.ZodString;
    model: z.ZodString;
    version: z.ZodString;
    year: z.ZodNumber;
    price: z.ZodNumber;
    fuel: z.ZodString;
    transmission: z.ZodString;
    mileage: z.ZodNumber;
    imageUrl: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const searchRequestSchema: z.ZodObject<{
    search: z.ZodString;
}, z.core.$strip>;
export declare const filtersSchema: z.ZodObject<{
    brand: z.ZodOptional<z.ZodString>;
    model: z.ZodOptional<z.ZodString>;
    version: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export type CreateCarInput = z.infer<typeof createCarSchema>;
export type SearchCarsRequestInput = z.infer<typeof searchRequestSchema>;
export type SearchFilters = z.infer<typeof filtersSchema>;
//# sourceMappingURL=cars.schema.d.ts.map