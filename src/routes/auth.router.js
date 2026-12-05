import { Router } from "express";
import * as authController from "../controllers/auth.controller.js";
import { autenticarToken } from "../middlewares/auth.middleware.js";

const authRouter = Router();

// Rota para autenticar o usuário e retornar o token JWT
authRouter.post("/login", authController.login);
authRouter.post("/login-admin", authController.loginAdmin);

// Rotas que precisam do header "Authorization: Bearer <token>"
authRouter.get("/me", autenticarToken, authController.me);
authRouter.patch("/me", autenticarToken, authController.atualizarPreferencias);
authRouter.get("/me/foto", autenticarToken, authController.obterFoto);
authRouter.put("/me/foto", autenticarToken, authController.salvarFoto);
authRouter.delete("/me/foto", autenticarToken, authController.removerFoto);
authRouter.patch("/alterar-senha", autenticarToken, authController.alterarSenha);

export default authRouter;

