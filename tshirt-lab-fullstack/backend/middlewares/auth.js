import jwt from 'jsonwebtoken';

export const exigirLogin = (req, res, next) => {
  const authHeader = req.headers.authorization ?? '';
  const [tipo, token] = authHeader.split(' ');

  if (tipo !== 'Bearer' || !token) {
    return res.status(401).json({ erro: 'Acesso negado. Token não informado.' });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.usuario = payload; // { id, nome, email }
    return next();
  } catch (error) {
    return res.status(401).json({ erro: 'Token inválido ou expirado. Faça login novamente.' });
  }
};
