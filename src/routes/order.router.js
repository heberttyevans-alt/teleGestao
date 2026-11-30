import { Router } from "express";
import * as orderController from "../controllers/order.controller.js";
import { autenticarToken } from "../middlewares/auth.middleware.js";

const orderRouter = Router();

orderRouter.use(autenticarToken);

orderRouter.get("/", orderController.listarOrdens);
orderRouter.get("/:id", orderController.buscarOrdemPorId);
orderRouter.post("/", orderController.criar);
orderRouter.patch("/:id/pegar", orderController.pegar);
orderRouter.patch("/:id/status", orderController.atualizarStatus);

export default orderRouter;

