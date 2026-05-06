import { createCarSchema, searchRequestSchema } from "./cars.schema.js";
import { CarsService } from "./cars.service.js";
export class CarsController {
    service;
    constructor(service) {
        this.service = service;
    }
    createCar = async (request, reply) => {
        const body = createCarSchema.parse(request.body);
        const result = await this.service.createCar(body);
        return reply.status(200).send(result);
    };
    searchCars = async (request, reply) => {
        const body = searchRequestSchema.parse(request.body);
        const result = await this.service.searchCars(body);
        return reply.status(200).send(result);
    };
}
//# sourceMappingURL=cars.controller.js.map