import * as orderServices from "../services/order.services.js";

export const listarOrdens = async (req, res, next) => {
    try {
        const ordens = await orderServices.listarOrdens(req.query, req.usuario);

        return res.status(200).json({
            mensagem: "Ordens listadas com sucesso.",
            dados: ordens,
        });
    } catch (error) {
        return next(error);
    }
};

export const buscarOrdemPorId = async (req, res, next) => {
    try {
        const ordem = await orderServices.buscarOrdemPorId(req.params.id);

        return res.status(200).json({
            mensagem: "Ordem de serviço encontrada com sucesso.",
            dados: ordem,
        });
    } catch (error) {
        return next(error);
    }
};

export const criar = async (req, res, next) => {
    try {
        const ordemCriada = await orderServices.criarOrdem(req.body);

        return res.status(201).json({
            mensagem: "Ordem de serviço criada com sucesso.",
            dados: ordemCriada,
        });
    } catch (error) {
        return next(error);
    }
};

export const pegar = async (req, res, next) => {
    try {
        const ordemPega = await orderServices.pegarOrdem(
            req.params.id,
            req.usuario,
        );

        return res.status(200).json({
            mensagem: "Ordem assumida pelo técnico com sucesso.",
            dados: ordemPega,
        });
    } catch (error) {
        return next(error);
    }
};

export const atualizarStatus = async (req, res, next) => {
    try {
        const ordemAtualizada = await orderServices.atualizarStatus(
            req.params.id,
            req.body.status,
            req.usuario,
        );

        return res.status(200).json({
            mensagem: "Status da ordem de serviço atualizado com sucesso.",
            dados: ordemAtualizada,
        });
    } catch (error){
        return next(error);
    }
};