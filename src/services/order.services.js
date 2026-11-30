import { prisma } from "../prisma.js";

const STATUS_API = {
    ABERTO: "aberto",
    ANDAMENTO: "andamento",
    ENCERRADO: "encerrado",
};

const STATUS_BANCO = {
    aberto: "ABERTO",
    andamento: "ANDAMENTO",
    encerrado: "ENCERRADO",
};

const criarErro = (mensagem, statusCode) => {
    const erro = new Error(mensagem);
    erro.statusCode = statusCode;
    return erro;
};

const validarId = (valor, campo = "ID") => {
    const id = Number(valor);

    if (!Number.isInteger(id) || id <= 0) {
        throw criarErro(`${campo} inválido.`, 400);
    }

    return id;
};

export const formatarOrdem = (ordem) => {
    const data = ordem.dataAgendada
        ? new Date(ordem.dataAgendada).toISOString().substring(0, 10)
        : null;

    let dataFormatada = null;

    if (data) {
        const [ano, mes, dia] = data.split("-");
        dataFormatada = `${dia}/${mes}/${ano}`;
    }

    return {
        id: String(ordem.id),
        numero: ordem.numero,
        cliente: ordem.cliente.nome,
        clienteId: ordem.clienteId,
        servico: ordem.descricao,
        endereco: ordem.enderecoAtendimento,
        data: dataFormatada,
        horario: ordem.horarioAgendado,
        status: STATUS_API[ordem.status],
        tecnicoId: ordem.tecnicoId,
        tecnico: ordem.tecnico
            ? {
                id: ordem.tecnico.id,
                nome: ordem.tecnico.nome,
            }
            : null,
        observacoes: ordem.observacoes,
        criadoEm: ordem.criadoEm,
        vinculadoEm: ordem.vinculadoEm,
        concluidaEm: ordem.concluidaEm,
    };
};

export const listarOrdens = async (filtros = {}, usuarioAutenticado) => {
    const where = {};

    if (filtros.status) {
        const status = STATUS_BANCO[filtros.status];

        if (!status) {
            throw criarErro("Status inválido.", 400);
        }

        where.status = status;
    }

    if (filtros.tecnicoId) {
        where.tecnicoId = validarId(filtros.tecnicoId, "ID do técnico");
    }

    if (usuarioAutenticado?.perfil === "TECNICO") {
        where.OR = [
            { status: "ABERTO" },
            { tecnicoId: usuarioAutenticado.id },
        ];
    }

    const ordens = await prisma.ordemServico.findMany({
        where,
        include: {
            cliente: true,
            tecnico: {
                select: {
                    id: true,
                    nome: true,
                    perfil: true,
                },
            },
        },
        orderBy: [
            { status: "asc" },
            { dataAgendada: "asc" },
            { horarioAgendado: "asc" },
        ],
    });

    return ordens.map(formatarOrdem);
};

export const buscarOrdemPorId = async (id) => {
    const ordemId = validarId(id, "ID da ordem");

    const ordem = await prisma.ordemServico.findUnique({
        where: { id: ordemId },
        include: {
            cliente: true,
            tecnico: {
                select: {
                    id: true,
                    nome: true,
                    perfil: true,
                },
            },
        },
    });

    if (!ordem) {
        throw criarErro("Ordem de serviço não encontrada.", 404);
    }

    return formatarOrdem(ordem);
};

export const criarOrdem = async (dados) => {
    const {
        numero,
        descricao,
        observacoes,
        enderecoAtendimento,
        dataAgendada,
        horarioAgendado,
        clienteId,
    } = dados;

    if (!numero || !descricao || !enderecoAtendimento || !dataAgendada || !clienteId) {
        throw criarErro(
            "Número, descrição, endereço, data agendada e cliente são obrigatórios.",
            400,
        );
    }

    const clienteExistente = await prisma.cliente.findUnique({
        where: { id: validarId(clienteId, "ID do cliente") },
    });

    if (!clienteExistente || !clienteExistente.ativo) {
        throw criarErro("Cliente não encontrado ou inativo.", 404);
    }

    const data = new Date(`${dataAgendada}T00:00:00`);

    if (Number.isNaN(data.getTime())) {
        throw criarErro("Data agendada inválida.", 400);
    }

    try {
        const ordem = await prisma.ordemServico.create({
            data: {
                numero: String(numero).trim(),
                descricao: String(descricao).trim(),
                observacoes: observacoes?.trim() || null,
                enderecoAtendimento: String(enderecoAtendimento).trim(),
                dataAgendada: data,
                horarioAgendado: horarioAgendado?.trim() || null,
                clienteId: clienteExistente.id,
                status: "ABERTO",
            },
            include: {
                cliente: true,
                tecnico: true,
            },
        });

        return formatarOrdem(ordem);
    } catch (erro) {
        if (erro?.code === "P2002") {
            throw criarErro("Já existe uma ordem com esse número.", 409);
        }

        throw erro;
    }
};

export const pegarOrdem = async (ordemId, usuarioAutenticado) => {
    validarId(ordemId, "ID da ordem");

    if (usuarioAutenticado.perfil !== "TECNICO") {
        throw criarErro("Somente técnicos podem pegar ordens.", 403);
    }

    const ordem = await prisma.ordemServico.findUnique({
        where: { id: Number(ordemId) },
    });

    if (!ordem) {
        throw criarErro("Ordem de serviço não encontrada.", 404);
    }

    if (ordem.status !== "ABERTO") {
        throw criarErro("Somente ordens em aberto podem ser assumidas.", 409);
    }

    const atualizada = await prisma.ordemServico.update({
        where: { id: Number(ordemId) },
        data: {
            tecnicoId: usuarioAutenticado.id,
            status: "ANDAMENTO",
            vinculadoEm: new Date(),
        },
        include: {
            cliente: true,
            tecnico: true,
        },
    });

    return formatarOrdem(atualizada);
};

export const atualizarStatus = async (
    ordemId,
    novoStatus,
    usuarioAutenticado,
) => {
    const id = validarId(ordemId, "ID da ordem");
    const statusBanco = STATUS_BANCO[novoStatus];

    if (!statusBanco) {
        throw criarErro("Status deve ser aberto, andamento ou encerrado.", 400);
    }

    const ordem = await prisma.ordemServico.findUnique({
        where: { id },
    });

    if (!ordem) {
        throw criarErro("Ordem de serviço não encontrada.", 404);
    }

    if (
        usuarioAutenticado.perfil === "TECNICO" &&
        ordem.tecnicoId !== usuarioAutenticado.id
    ) {
        throw criarErro("Esta ordem pertence a outro técnico.", 403);
    }

    const transicaoValida =
        (ordem.status === "ABERTO" && statusBanco === "ANDAMENTO") ||
        (ordem.status === "ANDAMENTO" && statusBanco === "ENCERRADO") ||
        (ordem.status === "ENCERRADO" && statusBanco === "ANDAMENTO");

    if (!transicaoValida) {
        throw criarErro("Transição de status inválida.", 409);
    }

    const atualizada = await prisma.ordemServico.update({
        where: { id },
        data: {
            status: statusBanco,
            concluidaEm: statusBanco === "ENCERRADO"
                ? new Date()
                : null,
        },
        include: {
            cliente: true,
            tecnico: true,
        },
    });

    return formatarOrdem(atualizada);
};