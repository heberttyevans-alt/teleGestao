import * as usuariosServices from "../services/usuarios.services.js";

export const listar = async (req, res, next) => {
  try {
    const usuarios = await usuariosServices.listar();
    return res.status(200).json({
      mensagem: "Usuários listados com sucesso.",
      dados: usuarios,
    });
  } catch (error) {
    return next(error);
  }
};

export const buscarPorId = async (req, res, next) => {
  try {
    const usuario = await usuariosServices.buscarPorId(req.params.id);
    return res.status(200).json({
      mensagem: "Usuário encontrado com sucesso.",
      dados: usuario,
    });
  } catch (error) {
    return next(error);
  }
};

export const novoUsuario = async (req, res, next) => {
  try {
    const usuario = await usuariosServices.insert(req.body);
    return res.status(201).json({
      mensagem: "Usuário criado com sucesso.",
      dados: usuario,
    });
  } catch (error) {
    return next(error);
  }
};

