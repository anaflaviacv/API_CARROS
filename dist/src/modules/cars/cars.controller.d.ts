import type { FastifyReply, FastifyRequest } from "fastify";
import { CarsService } from "./cars.service.js";
export declare class CarsController {
    private readonly service;
    constructor(service: CarsService);
    createCar: (request: FastifyRequest, reply: FastifyReply) => Promise<never>;
    searchCars: (request: FastifyRequest, reply: FastifyReply) => Promise<never>;
}
//# sourceMappingURL=cars.controller.d.ts.map