import type { CarsRepository } from "./cars.repository.js";
import type { CreateCarInput, SearchCarsRequestInput } from "./cars.schema.js";
import type { AiSearchAgentService } from "./search/ai-search-agent-service.js";

export class CarsService {
  constructor(
    private readonly repository: CarsRepository,
    private readonly aiSearchAgentService: AiSearchAgentService,
  ) {}

  async createCar(input: CreateCarInput) {
    const created = await this.repository.createCar(input);
    return created;
  }

  async searchCars(input: SearchCarsRequestInput) {
    const result = await this.aiSearchAgentService.run(input.search);
    return result;
  }
}
