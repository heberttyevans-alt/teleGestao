import { prisma } from "../prisma.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const CAMPOS_PERFIL = {
    id: true,
    nome: true,
    email: true,
    perfil: true,
    ativo: true,
    disponibilidade: true,
    notificacoes: true,
    matricula: true,
    telefone: true,
    polo: true,
    veiculo: true,
    fotoPerfilMimeType: true,
    criadoEm: true,
};

const TIPOS_FOTO_PERMITIDOS = new Set([
    "image/jpeg",
    "image/png",
    "image/webp",
]);
const TAMANHO_MAXIMO_FOTO = 5 * 1024 * 1024;

const criarErro = (mensagem, statusCode) => {
    const erro = new Error(mensagem);
    erro.statusCode = statusCode;
    return erro;
};


export const login = async (email, senha, perfilPermitido = null) => {
    if (typeof email !== "string" || typeof senha !== "string" || !email.trim() || !senha) {
        throw criarErro("E-mail e senha são obrigatórios.", 400);
    }

    const emailLimpo = email.trim();
    const usuario = await prisma.usuario.findUnique({
        where: { email: emailLimpo },
    });

    if (
        !usuario ||
        !usuario.ativo ||
        (perfilPermitido && usuario.perfil !== perfilPermitido)
    ) {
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

export const loginAdmin = (email, senha) => login(email, senha, "ADMIN");

export const buscarPerfil = async (id) => {
    const usuarioId = Number(id);
    if (!Number.isInteger(usuarioId) || usuarioId <= 0) {
        throw criarErro("ID de usuário inválido.", 400);
    }

    const usuario = await prisma.usuario.findUnique({
        where: { id: usuarioId },
        select: { ...CAMPOS_PERFIL, fotoPerfil: true },
    });
    if (!usuario) {
        throw criarErro("Usuário não encontrado.", 404);
    }

    if (!usuario.ativo) {
        throw criarErro("Usuário inativo.", 403);
    }

    const { fotoPerfil, ...perfil } = usuario;
    return {
        ...perfil,
        fotoPerfilUrl: fotoPerfil ? "/api/auth/me/foto" : null,
    };
};

export const atualizarPreferencias = async (id, dados) => {
    if (!dados || typeof dados !== "object" || Array.isArray(dados)) {
        throw criarErro("Envie as preferências em formato JSON.", 400);
    }

    const camposPermitidos = new Set(["disponibilidade", "notificacoes"]);
    const campoDesconhecido = Object.keys(dados).find(
        (campo) => !camposPermitidos.has(campo),
    );

    if (campoDesconhecido) {
        throw criarErro(`Campo não permitido: ${campoDesconhecido}.`, 400);
    }

    const atualizacao = {};

    if (Object.prototype.hasOwnProperty.call(dados, "disponibilidade")) {
        if (!["DISPONIVEL", "EM_ATENDIMENTO", "PAUSA"].includes(dados.disponibilidade)) {
            throw criarErro("Disponibilidade inválida.", 400);
        }

        atualizacao.disponibilidade = dados.disponibilidade;
    }

    if (Object.prototype.hasOwnProperty.call(dados, "notificacoes")) {
        if (typeof dados.notificacoes !== "boolean") {
            throw criarErro("notificacoes deve ser true ou false.", 400);
        }

        atualizacao.notificacoes = dados.notificacoes;
    }

    if (Object.keys(atualizacao).length === 0) {
        throw criarErro("Informe ao menos uma preferência para atualizar.", 400);
    }

    const usuarioId = Number(id);
    const usuario = await prisma.usuario.update({
        where: { id: usuarioId },
        data: atualizacao,
        select: CAMPOS_PERFIL,
    });

    return {
        ...usuario,
        fotoPerfilUrl: usuario.fotoPerfilMimeType ? "/api/auth/me/foto" : null,
    };
};

export const buscarFotoPerfil = async (id) => {
    const usuarioId = Number(id);
    const usuario = await prisma.usuario.findUnique({
        where: { id: usuarioId },
        select: {
            fotoPerfil: true,
            fotoPerfilMimeType: true,
        },
    });

    if (!usuario?.fotoPerfil || !usuario.fotoPerfilMimeType) {
        throw criarErro("Foto de perfil não encontrada.", 404);
    }

    return {
        dados: Buffer.from(usuario.fotoPerfil),
        mimeType: usuario.fotoPerfilMimeType,
    };
};

export const salvarFotoPerfil = async (id, fotoBase64, mimeType) => {
    if (
        typeof fotoBase64 !== "string" ||
        !fotoBase64 ||
        !TIPOS_FOTO_PERMITIDOS.has(mimeType)
    ) {
        throw criarErro("Envie uma foto JPEG, PNG ou WebP válida.", 400);
    }

    if (!/^[A-Za-z0-9+/]+={0,2}$/.test(fotoBase64)) {
        throw criarErro("Conteúdo da foto inválido.", 400);
    }

    const dados = Buffer.from(fotoBase64, "base64");
    const base64Normalizado = fotoBase64.replace(/=+$/, "");

    if (
        dados.length === 0 ||
        dados.length > TAMANHO_MAXIMO_FOTO ||
        dados.toString("base64").replace(/=+$/, "") !== base64Normalizado
    ) {
        throw criarErro("A foto está vazia, inválida ou excede 5 MB.", 400);
    }

    const assinaturaValida =
        (mimeType === "image/png" &&
            dados.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) ||
        (mimeType === "image/jpeg" &&
            dados[0] === 0xff && dados[1] === 0xd8 && dados[2] === 0xff) ||
        (mimeType === "image/webp" &&
            dados.toString("ascii", 0, 4) === "RIFF" &&
            dados.toString("ascii", 8, 12) === "WEBP");

    if (!assinaturaValida) {
        throw criarErro("O conteúdo da foto não corresponde ao formato informado.", 400);
    }

    const usuario = await prisma.usuario.update({
        where: { id: Number(id) },
        data: {
            fotoPerfil: dados,
            fotoPerfilMimeType: mimeType,
        },
        select: CAMPOS_PERFIL,
    });

    return {
        ...usuario,
        fotoPerfilUrl: "/api/auth/me/foto",
    };
};

export const removerFotoPerfil = async (id) => {
    const usuario = await prisma.usuario.update({
        where: { id: Number(id) },
        data: {
            fotoPerfil: null,
            fotoPerfilMimeType: null,
        },
        select: CAMPOS_PERFIL,
    });

    return {
        ...usuario,
        fotoPerfilUrl: null,
    };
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
