import { Router } from "express";
import * as dashboardController from "../controllers/dashboard.controller.js";
import { autenticarToken } from "../middlewares/auth.middleware.js";

const dashboardRouter = Router();

dashboardRouter.get("/", autenticarToken, dashboardController.obterDashboard);

export default dashboardRouter;