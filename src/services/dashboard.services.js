const ORDENS_MOCK = [
    {
        id: "1",
        numero: "1041",
        cliente: "Hospital Central Leste",
        servico: "Reparo emergencial de fibra óptica rompida",
        endereco: "Rua das Flores, 120 - Bloco B",
        data: "25/11/2026",
        horario: "10:00",
        status: "aberto",
    },
    {
        id: "2",
        numero: "1042",
        cliente: "Padaria e Confeitaria Pão Dourado",
        servico: "Instalação de roteador Wi-Fi empresarial",
        endereco: "Av. Paulista, 850",
        data: "25/11/2026",
        horario: "14:30",
        status: "aberto",
    },
    {
        id: "3",
        numero: "1039",
        cliente: "Alpha Tech Informática",
        servico: "Configuração de link dedicado de 500 Mbps",
        endereco: "Rua do Comércio, 400 - Sala 302",
        data: "25/11/2026",
        horario: "11:15",
        status: "andamento",
    },
    {
        id: "4",
        numero: "1035",
        cliente: "Escola Futuro Brilhante",
        servico: "Substituição de conectores ópticos",
        endereco: "Rua dos Estudantes, 45",
        data: "24/11/2026",
        horario: "16:00",
        status: "encerrado",
    },
    {
        id: "5",
        numero: "1032",
        cliente: "Condomínio Residencial Parque Verde",
        servico: "Fusão de fibra no armário de distribuição",
        endereco: "Av. das Américas, 3000",
        data: "24/11/2026",
        horario: "09:00",
        status: "encerrado",
    },
];

export const obterDashboard = async (usuarioAutenticado) => {
    const ordensAbertas = ORDENS_MOCK.filter(
        (ordem) => ordem.status === "aberto",
    );

    const ordensEmAndamento = ORDENS_MOCK.filter(
        (ordem) => ordem.status === "andamento",
    );

    const ordensEncerradas = ORDENS_MOCK.filter(
        (ordem) => ordem.status === "encerrado",
    );

    const proximaOrdem =
        ordensAbertas.find(
            (ordem) => ordem.numero === "1042",
        ) || ordensAbertas[0] || null;

    return {
        usuario: {
            id: usuarioAutenticado?.id,
            nome: usuarioAutenticado?.nome,
            perfil: usuarioAutenticado?.perfil,
        },
        saudacao: `Olá, ${usuarioAutenticado?.nome || "usuário"}`,
        fonteDados: "mock",
        metricas: {
            pendentes: ordensAbertas.length,
            emAndamento: ordensEmAndamento.length,
            concluidas: ordensEncerradas.length,
        },
        ordensPorStatus: {
            aberto: ordensAbertas,
            andamento: ordensEmAndamento,
            encerrado: ordensEncerradas,
        },
        proximaOrdem,
        acoesRapidas: [
            {
                id: "sincronizar",
                titulo: "Sincronizar API",
            },
            {
                id: "listar-ordens",
                titulo: "Ver Todas as OS",
            },
        ],
    };
};