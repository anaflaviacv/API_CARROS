import type { CarsRepository } from "../cars.repository.js";
export declare class AiSearchAgentService {
    private readonly repository;
    private readonly client;
    constructor(repository: CarsRepository);
    run(userMessage: string): Promise<{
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
//# sourceMappingURL=ai-search-agent-service.d.ts.map