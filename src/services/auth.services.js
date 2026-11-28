import { prisma } from "../prisma.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const criarErro = (mensagem, statusCode) => {
    const erro = new Error(mensagem);
    erro.statusCode = statusCode;
    return erro;
};


export const login = async (email, senha) => {
    if (typeof email !== "string" || typeof senha !== "string" || !email.trim() || !senha) {
        throw criarErro("E-mail e senha são obrigatórios.", 400);
    }

    const emailLimpo = email.trim();
    const usuario = await prisma.usuario.findUnique({
        where: { email: emailLimpo },
    });

    if (!usuario || !usuario.ativo) {
        throw criarErro("Credencial inválida ou usuário inativo.", 401);
    }

    const senhaValida = await bcrypt.compare(senha, usuario.senha);
    if (!senhaValida) {
        throw criarErro("Credencial inválida.", 401);
    }

    if (!process.env.JWT_SECRET) {
        throw criarErro("Erro interno no servidor, contate o suporte.", 500);
    }

    const payload = {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        perfil: usuario.perfil,
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || "3h",
    });

    return {
        usuario: payload,
        token,
    };
};

export const buscarPerfil = async (id) => {
    const usuarioId = Number(id);
    if (!Number.isInteger(usuarioId) || usuarioId <= 0) {
        throw criarErro("ID de usuário inválido.", 400);
    }

    const usuario = await prisma.usuario.findUnique({
        where: { id: usuarioId },
        select: {
            id: true,
            nome: true,
            email: true,
            perfil: true,
            ativo: true,
            criadoEm: true,
        },
    });
    if (!usuario) {
        throw criarErro("Usuário não encontrado.", 404);
    }

    if (!usuario.ativo) {
        throw criarErro("Usuário inativo.", 403);
    }

    return usuario;
};

export const alterarSenha = async (id, senhaAtual, novaSenha) => {
    const usuarioId = Number(id);
    if (!Number.isInteger(usuarioId) || usuarioId <= 0) {
        throw criarErro("ID de usuário inválido.", 400);
    }

    if (typeof senhaAtual !== "string" || typeof novaSenha !== "string" || !senhaAtual || !novaSenha) {
        throw criarErro("Senha atual e nova senha são obrigatórias.", 400);
    }

    if (novaSenha.length < 6) {
        throw criarErro("A nova senha deve ter pelo menos 6 caracteres.", 400);
    }

    if (senhaAtual === novaSenha) {
        throw criarErro("A nova senha deve ser diferente da senha atual.", 400);
    }

    const usuario = await prisma.usuario.findUnique({
        where: { id: usuarioId },
    });

    if (!usuario) {
        throw criarErro("Usuário não encontrado.", 404);
    }

    if (!usuario.ativo) {
        throw criarErro("Usuário inativo.", 403);
    }

    const senhaValida = await bcrypt.compare(senhaAtual, usuario.senha);
    if (!senhaValida) {
        throw criarErro("Senha atual incorreta.", 401);
    }

    const novaSenhaHash = await bcrypt.hash(novaSenha, 10);
    await prisma.usuario.update({
        where: { id: usuarioId },
        data: { senha: novaSenhaHash },
    });
};
