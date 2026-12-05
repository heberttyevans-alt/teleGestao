import * as authServices from "../services/auth.services.js";

// Autentica o usuário e devolve os dados básicos + token JWT
export const login = async (req, res) => {
    const { email, senha } = req.body || {};
    const resultado = await authServices.login(email, senha);
    return res.status(200).json(resultado);
};

export const loginAdmin = async (req, res) => {
    const { email, senha } = req.body || {};
    const resultado = await authServices.loginAdmin(email, senha);
    return res.status(200).json(resultado);
};

export const me = async (req, res) => {
    const usuario = await authServices.buscarPerfil(req.usuario.id);
    return res.status(200).json(usuario);
};

export const atualizarPreferencias = async (req, res) => {
    const usuario = await authServices.atualizarPreferencias(
        req.usuario.id,
        req.body,
    );
    return res.status(200).json({
        mensagem: "Preferências atualizadas com sucesso.",
        dados: usuario,
    });
};

export const obterFoto = async (req, res) => {
    const foto = await authServices.buscarFotoPerfil(req.usuario.id);
    res.set("Content-Type", foto.mimeType);
    res.set("Cache-Control", "private, no-store");
    res.set("X-Content-Type-Options", "nosniff");
    return res.status(200).send(foto.dados);
};

export const salvarFoto = async (req, res) => {
    const usuario = await authServices.salvarFotoPerfil(
        req.usuario.id,
        req.body?.fotoBase64,
        req.body?.mimeType,
    );
    return res.status(200).json({
        mensagem: "Foto de perfil salva com sucesso.",
        dados: usuario,
    });
};

export const removerFoto = async (req, res) => {
    const usuario = await authServices.removerFotoPerfil(req.usuario.id);
    return res.status(200).json({
        mensagem: "Foto de perfil removida com sucesso.",
        dados: usuario,
    });
};

export const alterarSenha = async (req, res) => {
    const { senhaAtual, novaSenha } = req.body || {};
    await authServices.alterarSenha(req.usuario.id, senhaAtual, novaSenha);

    return res.status(200).json({
        mensagem: "Senha alterada com sucesso.",
    });
};
