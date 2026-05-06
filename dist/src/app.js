import Fastify from "fastify";
import cors from "@fastify/cors";
import { carsRoutes } from "./modules/cars/cars.route.js";
export async function buildApp() {
    const app = Fastify({
        logger: true,
    });
    await app.register(cors, { origin: true });
    app.get("/teste", async () => ({
        status: true,
        message: "Hello World",
    })); //endpoint de teste para verificar se a aplicação está funcionando
    app.register(carsRoutes); //endpoit que importamos
    return app;
}
//# sourceMappingURL=app.js.map