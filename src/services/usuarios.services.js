import { prisma } from "../prisma.js";
import bcrypt from "bcrypt";

const camposUsuario = {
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
    criadoEm: true,
};

const criarErro = (mensagem, statusCode) => {
    const erro = new Error(mensagem);
    erro.statusCode = statusCode;
    return erro;
};

export const listar = async () => {
    return await prisma.usuario.findMany({
        where: { ativo: true },
        select: camposUsuario,
    });
};

export const buscarPorId = async (id) => {
    const usuarioId = Number(id);

    if (!Number.isInteger(usuarioId) || usuarioId <= 0) {
        throw criarErro("ID de usuário inválido.", 400);
    }

    const usuario = await prisma.usuario.findUnique({
        where: { id: usuarioId },
        select: camposUsuario,
    });

    if (!usuario) {
        throw criarErro("Usuário não encontrado.", 404);
    }

    return usuario;
};


export const insert = async (dados) => {
    if (!dados || typeof dados !== "object" || Array.isArray(dados)) {
        throw criarErro("Envie os dados do usuário em formato JSON.", 400);
    }

    const {
        nome,
        email,
        senha,
        perfil,
        matricula,
        telefone,
        polo,
        veiculo,
    } = dados;

    if (
        typeof nome !== "string" ||
        !nome.trim() ||
        typeof email !== "string" ||
        !email.trim() ||
        typeof senha !== "string" ||
        !senha
    ) {
        throw criarErro("Nome, e-mail e senha são obrigatórios.", 400);
    }

    if (perfil !== undefined && perfil !== "TECNICO") {
        throw criarErro(
            "O cadastro comum só pode criar usuários técnicos.",
            403,
        );
    }

    const camposOpcionais = { matricula, telefone, polo, veiculo };

    for (const [campo, valor] of Object.entries(camposOpcionais)) {
        if (valor !== undefined && valor !== null && typeof valor !== "string") {
            throw criarErro(`${campo} deve ser texto.`, 400);
        }
    }

    const usuarioExistente = await prisma.usuario.findUnique({
        where: { email: email.trim() },
    });

    if (usuarioExistente) {
        throw criarErro("Este e-mail já está em uso.", 409);
    }

    const saltRounds = 10;
    const senhaHash = await bcrypt.hash(senha, saltRounds);

    const novoUsuario = await prisma.usuario.create({
        data: {
            nome: nome.trim(),
            email: email.trim(),
            senha: senhaHash,
            perfil: "TECNICO",
            ativo: true,
            matricula: matricula?.trim() || null,
            telefone: telefone?.trim() || null,
            polo: polo?.trim() || null,
            veiculo: veiculo?.trim() || null,
        },
        select: camposUsuario,
    });

    return novoUsuario;
};