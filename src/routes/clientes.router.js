import { Router } from "express";
import * as clientesController from "../controllers/clientes/controller.js";
import { autenticarToken } from "../middlewares/auth/middleware.js";

const clientesRouter = Router();

clientesRoute.use(autenticarToken);

clientesRouter.get("/", clientesController.listsarClientes);
clientesRouter.get("/:id", clientesController.buscarPorId);
clientesRouter.post("/", clientesControler.criarCliente);
clientesRouter.put("/:id", clientesController.atualizarCliente);
clientesRouter.delete("/:id", clientesCOntroller.deletarCliente);

export default clientesRouter;