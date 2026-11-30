import * as orderServices from "./order.services.js";

export const obterDashboard = async (usuarioAutenticado) => {
    const ordens = await orderServices.listarOrdens({}, usuarioAutenticado);
    const ordensAbertas = ordens.filter((ordem) => ordem.status === "aberto");
    const ordensEmAndamento = ordens.filter((ordem) => ordem.status === "andamento");
    const ordensEncerradas = ordens.filter((ordem) => ordem.status === "encerrado");
    const duracoesConcluidas = ordensEncerradas
        .filter((ordem) => ordem.vinculadoEm && ordem.concluidaEm)
        .map((ordem) =>
            (new Date(ordem.concluidaEm) - new Date(ordem.vinculadoEm)) / 60000,
        )
        .filter((duracao) => Number.isFinite(duracao) && duracao >= 0);

    return {
        usuario: {
            id: usuarioAutenticado?.id,
            nome: usuarioAutenticado?.nome,
            perfil: usuarioAutenticado?.perfil,
        },
        saudacao: `Olá, ${usuarioAutenticado?.nome || "usuário"}`,
        metricas: {
            pendentes: ordensAbertas.length,
            emAndamento: ordensEmAndamento.length,
            concluidas: ordensEncerradas.length,
            avaliacao: null,
            tempoMedioMinutos: duracoesConcluidas.length
                ? Math.round(
                    duracoesConcluidas.reduce((total, duracao) => total + duracao, 0) /
                    duracoesConcluidas.length,
                )
                : null,
        },
        ordensPorStatus: {
            aberto: ordensAbertas,
            andamento: ordensEmAndamento,
            encerrado: ordensEncerradas,
        },
        proximaOrdem: ordensAbertas[0] || null,
    };
};