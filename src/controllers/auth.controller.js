import * as authServices from "../services/auth.services.js";

// Autentica o usuário e devolve os dados básicos + token JWT
export const login = async (req, res) => {
    const { email, senha } = req.body || {};
    const resultado = await authServices.login(email, senha);
    return res.status(200).json(resultado);
};

export const me = async (req, res) => {
    const usuario = await authServices.buscarPerfil(req.usuario.id);
    return res.status(200).json(usuario);
};

export const alterarSenha = async (req, res) => {
    const { senhaAtual, novaSenha } = req.body || {};
    await authServices.alterarSenha(req.usuario.id, senhaAtual, novaSenha);

    return res.status(200).json({
        mensagem: "Senha alterada com sucesso.",
    });
};
