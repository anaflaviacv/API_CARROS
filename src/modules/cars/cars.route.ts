//CRIAR AS ROTAS endpoints para o recurso de carros
import type { FastifyInstance } from "fastify";
import { CarsController } from "./cars.controller.js";
import { CarsService } from "./cars.service.js";
import { CarsRepository } from "./cars.repository.js";
import { AiSearchAgentService } from "./search/ai-search-agent-service.js";

const repository = new CarsRepository();
const searchAgentService = new AiSearchAgentService(repository);
const service = new CarsService(repository, searchAgentService);
const controller = new CarsController(service);

export async function carsRoutes(app: FastifyInstance) {
  app.post("/cars", controller.createCar); //endpoint de teste para verificar se a rota está funcionando
  app.post("/cars/search", controller.searchCars); //endpoint para buscar carros
}
