import type { CreateCarInput, SearchFilters } from "./cars.schema.js";
export declare class CarsRepository {
    createCar(data: CreateCarInput): Promise<{
        brand: string;
        model: string;
        version: string | null;
        year: number;
        price: string;
        fuel: string | null;
        transmission: string | null;
        mileage: number | null;
        imageUrl: string | null;
        id: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
    filterCars(params: {
        filters: SearchFilters;
    }): Promise<{
        items: {
            id: string;
            brand: string;
            model: string;
            version: string | null;
            year: number;
            price: string;
            fuel: string | null;
            transmission: string | null;
            mileage: number | null;
            imageUrl: string | null;
            createdAt: Date;
            updatedAt: Date;
        }[];
    }>;
}
//# sourceMappingURL=cars.repository.d.ts.map