export class CarsService {
    repository;
    aiSearchAgentService;
    constructor(repository, aiSearchAgentService) {
        this.repository = repository;
        this.aiSearchAgentService = aiSearchAgentService;
    }
    async createCar(input) {
        const created = await this.repository.createCar(input);
        return created;
    }
    async searchCars(input) {
        const result = await this.aiSearchAgentService.run(input.search);
        return result;
    }
}
//# sourceMappingURL=cars.service.js.map