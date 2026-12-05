import jwt from "jsonwebtoken";

/**
 * Middleware para proteger rotas validando o token JWT recebido no Header Authorization
 */
export const autenticarToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const correspondencia = typeof authHeader === "string"
    ? authHeader.match(/^Bearer\s+(.+)$/i)
    : null;
  const token = correspondencia && correspondencia[1];

  if (!token) {
    return res.status(401).json({
      erro: "Acesso negado. Token de autenticação não fornecido.",
    });
  }

  if (!process.env.JWT_SECRET) {
    const erro = new Error("Configuração de autenticação indisponível.");
    erro.statusCode = 500;
    return next(erro);
  }

  try {
    const usuarioDecodificado = jwt.verify(token, process.env.JWT_SECRET);
    req.usuario = usuarioDecodificado;
    return next();
  } catch (error) {
    return res.status(403).json({
      erro: "Token inválido ou expirado.",
    });
  }
};

export const autorizarPerfil = (... perfisPermitidos) => (req, res, next) => {
  if(
    !req.usuario ||
    !perfisPermitidos.includes(req.usuario.perfil)
  ){
    return res.status(403).json({
      erro: 'Acesso permitido somente para administradores e RH.'
    });
  }
  return next()
};