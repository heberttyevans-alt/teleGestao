import * as clientesController from "../services/clientes.services.js";

export const listarClientes = async (req, res, next) => {
    try{
        const clientes = await clientesServices.listarClientes(req.query);
        return res.status(200).json({
            mensagem: "Clientes listados com sucesso.",
            dados: clientes,
        });
    } catch (error){
        return next(error);
    }
};

export const bucarPorId = async (req, res,next) => {
    try{
        const cliente = await clientes.Services.buscarPorId(req.params.id);
        if(!cliente){
            return res.status(404).json({
                mesagem: "Cliente não encontrado ou não existe."
            })
        }
        return res.status(200).json({
            mesagem: "Cliente encontrado com sucesso.",
            dados: cliente,
        });
    } catch (error){
        return next(error);
    }
};

export const criarCliente = async (req, res, next) => {
    try{
        const clienteCriado = await clientesServices.criarCliente(req.body);
        return res.status(201).json({
            mensagem: "Cliente criado com sucesso.",
            dados: clienteCriado,
        })
    } catch (error){
        return next(error);    
    }
};

export const atualizarCliente = async (req, res, next) => {
    try{
        const clienteAtualizado = await clientesServices.atualizarClientes(req.params.id, req.body);

        return res.status(200).json({
            mesagem: "Cliente atualizado com sucesso.",
            dados: clienteAtualizado,
        });
    } catch (error){
        return next(error);
    }
};

export const deletarCliente = async (req, res, next) => {
    try{
        const clienteDeletado = await clientesServices.deletarCliente(req.params.id);
        if(!clienteDeletado){
            return res.status(404).json({
                mensagem: "Cliente não encontrado ou não existe."
            });
        }
        return res.status(200).json({
            mensagem: "Cliente deletado com sucesso.",
            dados: clienteDeletado,
        });
    } catch (error){
        return next(error);
    }
};