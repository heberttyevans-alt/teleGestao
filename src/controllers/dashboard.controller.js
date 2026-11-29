import * as dashboardServices from "../services/dashboard.services.js";

export const obterDashboard = async (req, res, next) => {
    try {
        const dashboard = await dashboardServices.obterDashboard(req.usuario);

        return res.status(200).json({
            mensagem: "Dados do dashboard obtidos com sucesso.",
            dados: dashboard,
        });
    } catch (error) {
        return next(error);
    }
};