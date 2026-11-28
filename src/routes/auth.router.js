import { Router } from "express";
import * as authController from "../controllers/auth.controller.js";
import { autenticarToken } from "../middlewares/auth.middleware.js";

const authRouter = Router();

// Rota para autenticar o usuário e retornar o token JWT
authRouter.post("/login", authController.login);

// Rotas que precisam do header "Authorization: Bearer <token>"
authRouter.get("/me", autenticarToken, authController.me);
authRouter.patch("/alterar-senha", autenticarToken, authController.alterarSenha);

export default authRouter;

