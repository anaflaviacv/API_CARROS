import type { CarsRepository } from "./cars.repository.js";
import type { CreateCarInput, SearchCarsRequestInput } from "./cars.schema.js";
import type { AiSearchAgentService } from "./search/ai-search-agent-service.js";
export declare class CarsService {
    private readonly repository;
    private readonly aiSearchAgentService;
    constructor(repository: CarsRepository, aiSearchAgentService: AiSearchAgentService);
    createCar(input: CreateCarInput): Promise<{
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
    searchCars(input: SearchCarsRequestInput): Promise<{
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
        reply: string;
    }>;
}
//# sourceMappingURL=cars.service.d.ts.map