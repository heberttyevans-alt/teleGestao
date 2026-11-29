import { Router } from "express";
import * as clientesController from "../controllers/clientes.controller.js";
import { autenticarToken } from "../middlewares/auth.middleware.js";

const clientesRouter = Router();

clientesRouter.use(autenticarToken);

clientesRouter.get("/", clientesController.listarClientes);
clientesRouter.get("/:id", clientesController.buscarPorId);
clientesRouter.post("/", clientesController.criarCliente);
clientesRouter.put("/:id", clientesController.atualizarCliente);
clientesRouter.delete("/:id", clientesController.deletarCliente);

export default clientesRouter;