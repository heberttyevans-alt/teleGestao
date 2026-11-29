import { prisma } from "../prisma.js";

const CAMPOS_PERMITIDOS = new Set([
    "nome",
    "tipoPessoa",
    "documento",
    "email",
    "telefone",
    "logradouro",
    "numero",
    "complemento",
    "bairro",
    "cidade",
    "estado",
    "cep",
    "ativo",
]);

const temCampo = (objeto, campo) =>
    Object.prototype.hasOwnProperty.call(objeto, campo);

const criarErro = (mensagem, statusCode) => {
    const erro = new Error(mensagem);
    erro.statusCode = statusCode;
    return erro;
};

const validarId = (id) => {
    const clienteId = Number(id);

    if (!Number.isInteger(clienteId) || clienteId <= 0) {
        throw criarErro("ID de cliente inválido.", 400);
    }

    return clienteId;
};

const validarObjeto = (dados) => {
    if (!dados || typeof dados !== "object" || Array.isArray(dados)) {
        throw criarErro("Envie os dados do cliente em formato JSON.", 400);
    }

    const campoDesconhecido = Object.keys(dados).find(
        (campo) => !CAMPOS_PERMITIDOS.has(campo),
    );

    if (campoDesconhecido) {
        throw criarErro(`Campo não permitido: ${campoDesconhecido}.`, 400);
    }
};

const lerTexto = (dados, campo, tamanhoMaximo, obrigatorio = false) => {
    if (!temCampo(dados, campo)) {
        if (obrigatorio) {
            throw criarErro(`O campo ${campo} é obrigatório.`, 400);
        }

        return undefined;
    }

    const valor = dados[campo];

    if (valor === null && !obrigatorio) {
        return null;
    }

    if (typeof valor !== "string") {
        throw criarErro(`O campo ${campo} deve ser texto.`, 400);
    }

    const texto = valor.trim();

    if (!texto && obrigatorio) {
        throw criarErro(`O campo ${campo} é obrigatório.`, 400);
    }

    if (!texto) {
        return null;
    }

    if (texto.length > tamanhoMaximo) {
        throw criarErro(
            `O campo ${campo} deve ter no máximo ${tamanhoMaximo} caracteres.`,
            400,
        );
    }

    return texto;
};

const validarTipoPessoa = (valor) => {
    if (typeof valor !== "string") {
        throw criarErro("tipoPessoa deve ser PF ou PJ.", 400);
    }

    const tipoPessoa = valor.trim().toUpperCase();

    if (tipoPessoa !== "PF" && tipoPessoa !== "PJ") {
        throw criarErro("tipoPessoa deve ser PF ou PJ.", 400);
    }

    return tipoPessoa;
};

const prepararDados = (
    dados,
    { parcial = false, tipoPessoaAtual = "PF", documentoAtual = null } = {},
) => {
    validarObjeto(dados);

    if (!parcial && temCampo(dados, "ativo")) {
        throw criarErro("Não envie o campo ativo ao cadastrar um cliente.", 400);
    }

    const tipoPessoaEnviado = temCampo(dados, "tipoPessoa");
    const tipoPessoa = tipoPessoaEnviado
        ? validarTipoPessoa(dados.tipoPessoa)
        : tipoPessoaAtual;

    const resultado = {};

    if (!parcial || tipoPessoaEnviado) {
        resultado.tipoPessoa = tipoPessoa;
    }

    if (!parcial || temCampo(dados, "nome")) {
        resultado.nome = lerTexto(dados, "nome", 191, true);
    }

    if (!parcial || temCampo(dados, "documento")) {
        const documento = lerTexto(dados, "documento", 32);

        if (documento === null) {
            resultado.documento = null;
        } else if (documento !== undefined) {
            const numeros = documento.replace(/\D/g, "");
            const tamanhoEsperado = tipoPessoa === "PF" ? 11 : 14;

            if (numeros.length !== tamanhoEsperado) {
                throw criarErro(
                    `O documento deve conter ${tamanhoEsperado} números para ${tipoPessoa}.`,
                    400,
                );
            }

            resultado.documento = numeros;
        }
    } else if (
        parcial &&
        tipoPessoaEnviado &&
        documentoAtual &&
        documentoAtual.length !== (tipoPessoa === "PF" ? 11 : 14)
    ) {
        throw criarErro(
            "Ao mudar o tipo de pessoa, envie também um documento compatível.",
            400,
        );
    }

    if (!parcial || temCampo(dados, "email")) {
        const email = lerTexto(dados, "email", 191);

        if (email !== undefined) {
            if (email === null) {
                resultado.email = null;
            } else {
                const emailNormalizado = email.toLowerCase();

                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNormalizado)) {
                    throw criarErro("E-mail inválido.", 400);
                }

                resultado.email = emailNormalizado;
            }
        }
    }

    const camposTexto = [
        ["telefone", 20],
        ["logradouro", 191],
        ["numero", 20],
        ["complemento", 100],
        ["bairro", 100],
        ["cidade", 100],
    ];

    for (const [campo, tamanhoMaximo] of camposTexto) {
        if (!parcial || temCampo(dados, campo)) {
            const valor = lerTexto(dados, campo, tamanhoMaximo);

            if (valor !== undefined) {
                resultado[campo] = valor;
            }
        }
    }

    if (!parcial || temCampo(dados, "estado")) {
        const estado = lerTexto(dados, "estado", 2);

        if (estado !== undefined) {
            if (estado !== null && !/^[a-zA-Z]{2}$/.test(estado)) {
                throw criarErro("estado deve conter a sigla de 2 letras.", 400);
            }

            resultado.estado = estado === null ? null : estado.toUpperCase();
        }
    }

    if (!parcial || temCampo(dados, "cep")) {
        const cep = lerTexto(dados, "cep", 20);

        if (cep !== undefined) {
            if (cep === null) {
                resultado.cep = null;
            } else {
                const numeros = cep.replace(/\D/g, "");

                if (numeros.length !== 8) {
                    throw criarErro("CEP deve conter 8 números.", 400);
                }

                resultado.cep = numeros;
            }
        }
    }

    if (temCampo(dados, "ativo")) {
        if (!parcial) {
            throw criarErro("Não envie o campo ativo ao cadastrar um cliente.", 400);
        }

        if (typeof dados.ativo !== "boolean") {
            throw criarErro("ativo deve ser true ou false.", 400);
        }

        resultado.ativo = dados.ativo;
    }

    if (parcial && Object.keys(resultado).length === 0) {
        throw criarErro("Informe pelo menos um campo para atualizar.", 400);
    }

    return resultado;
};

const tratarErroUnico = (erro) => {
    if (erro?.code === "P2002") {
        throw criarErro("Já existe um cliente cadastrado com esse documento.", 409);
    }

    throw erro;
};

export const listarClientes = async (filtros = {}) => {
    const buscaRecebida = filtros.busca ?? "";
    const incluirInativosRecebido = filtros.incluirInativos ?? "false";

    if (typeof buscaRecebida !== "string") {
        throw criarErro("O parâmetro busca deve ser texto.", 400);
    }

    if (
        typeof incluirInativosRecebido !== "string" ||
        !["true", "false"].includes(incluirInativosRecebido)
    ) {
        throw criarErro("incluirInativos deve ser true ou false.", 400);
    }

    const where = {};

    if (incluirInativosRecebido !== "true") {
        where.ativo = true;
    }

    const busca = buscaRecebida.trim();

    if (busca) {
        const condicoes = [
            { nome: { contains: busca } },
            { email: { contains: busca } },
            { telefone: { contains: busca } },
        ];
        const documentoBusca = busca.replace(/\D/g, "");

        if (documentoBusca) {
            condicoes.push({ documento: { contains: documentoBusca } });
        }

        where.OR = condicoes;
    }

    return prisma.cliente.findMany({
        where,
        orderBy: { nome: "asc" },
    });
};

export const buscarPorId = async (id) => {
    const clienteId = validarId(id);
    const cliente = await prisma.cliente.findUnique({
        where: { id: clienteId },
    });

    if (!cliente) {
        throw criarErro("Cliente não encontrado.", 404);
    }

    return cliente;
};

export const criarCliente = async (dados) => {
    const data = prepararDados(dados);

    try {
        return await prisma.cliente.create({ data });
    } catch (erro) {
        return tratarErroUnico(erro);
    }
};

export const atualizarCliente = async (id, dados) => {
    const clienteId = validarId(id);
    const clienteExistente = await prisma.cliente.findUnique({
        where: { id: clienteId },
    });

    if (!clienteExistente) {
        throw criarErro("Cliente não encontrado.", 404);
    }

    const data = prepararDados(dados, {
        parcial: true,
        tipoPessoaAtual: clienteExistente.tipoPessoa,
        documentoAtual: clienteExistente.documento,
    });

    try {
        return await prisma.cliente.update({
            where: { id: clienteId },
            data,
        });
    } catch (erro) {
        return tratarErroUnico(erro);
    }
};

export const deletarCliente = async (id) => {
    const cliente = await buscarPorId(id);

    if (!cliente.ativo) {
        return cliente;
    }

    return prisma.cliente.update({
        where: { id: cliente.id },
        data: { ativo: false },
    });
};