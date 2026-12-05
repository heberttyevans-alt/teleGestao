import "dotenv/config";
import bcrypt from "bcrypt";
import { prisma } from "../src/prisma.js";

async function criarAdminTeste() {
    const nome = process.env.TEST_ADMIN_NAME?.trim();
    const email = process.env.TEST_ADMIN_EMAIL?.trim().toLowerCase();
    const senha = process.env.TEST_ADMIN_PASSWORD;

    if (!nome || !email || !senha) {
        throw new Error(
            "Defina TEST_ADMIN_NAME, TEST_ADMIN_EMAIL e TEST_ADMIN_PASSWORD no ambiente.",
        );
    }

    if (senha.length < 8) {
        throw new Error("A senha de teste deve ter pelo menos 8 caracteres.");
    }

    const existente = await prisma.usuario.findUnique({
        where: { email },
        select: { id: true },
    });

    if (existente) {
        throw new Error(
            `Já existe um usuário com o e-mail ${email}; nenhum dado foi alterado.`,
        );
    }

    const senhaHash = await bcrypt.hash(senha, 12);

    const usuario = await prisma.usuario.create({
        data: {
            nome,
            email,
            senha: senhaHash,
            perfil: "ADMIN",
            ativo: true,
        },
        select: {
            id: true,
            nome: true,
            email: true,
            perfil: true,
            ativo: true,
        },
    });

    console.log("Administrador de teste criado:", usuario);
}

try {
    await criarAdminTeste();
} catch (erro) {
    console.error("Não foi possível criar o administrador de teste:", erro.message);
    process.exitCode = 1;
} finally {
    await prisma.$disconnect();
}
