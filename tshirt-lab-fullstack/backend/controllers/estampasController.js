import db from '../db/mysql.js';

// GET /estampas?busca=...&ordem=asc|desc
export const listar = async (req, res) => {
  try {
    const busca = `%${(req.query.busca ?? '').trim()}%`;
    const ordem = req.query.ordem === 'desc' ? 'DESC' : 'ASC'; // Lista fechada contra SQL Injection

    const sql = `
      SELECT e.*, u.nome AS criador_nome
      FROM estampas e
      INNER JOIN usuarios u ON e.usuario_id = u.id
      WHERE e.titulo LIKE ? OR e.categoria LIKE ? OR e.resumo LIKE ?
      ORDER BY e.titulo ${ordem}
    `;

    const [rows] = await db.query(sql, [busca, busca, busca]);
    return res.status(200).json(rows);
  } catch (error) {
    console.error('Erro ao listar estampas:', error);
    return res.status(500).json({ erro: 'Erro ao buscar estampas no banco de dados.' });
  }
};

// GET /estampas/:id
export const buscarPorId = async (req, res) => {
  try {
    const { id } = req.params;
    const sql = `
      SELECT e.*, u.nome AS criador_nome
      FROM estampas e
      INNER JOIN usuarios u ON e.usuario_id = u.id
      WHERE e.id = ?
    `;
    const [rows] = await db.query(sql, [id]);

    if (rows.length === 0) {
      return res.status(404).json({ erro: 'Estampa não encontrada.' });
    }

    return res.status(200).json(rows[0]);
  } catch (error) {
    console.error('Erro ao buscar estampa por ID:', error);
    return res.status(500).json({ erro: 'Erro interno ao consultar estampa.' });
  }
};

// POST /estampas (Protegida)
export const criar = async (req, res) => {
  try {
    const { titulo, categoria, preco, resumo, imagem } = req.body;

    if (!titulo || !categoria || preco === undefined || !resumo) {
      return res.status(400).json({ erro: 'Título, categoria, preço e resumo são obrigatórios.' });
    }

    const precoNumerico = Number(preco);
    if (Number.isNaN(precoNumerico) || precoNumerico <= 0) {
      return res.status(400).json({ erro: 'O preço deve ser um valor numérico maior que zero.' });
    }

    const urlImagem = imagem && imagem.trim() !== ''
      ? imagem.trim()
      : 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=400';

    // Dono vem estritamente do token JWT (req.usuario.id)
    const [resultado] = await db.query(
      'INSERT INTO estampas (titulo, categoria, preco, resumo, imagem, usuario_id) VALUES (?, ?, ?, ?, ?, ?)',
      [titulo.trim(), categoria.trim(), precoNumerico, resumo.trim(), urlImagem, req.usuario.id]
    );

    const [criado] = await db.query('SELECT * FROM estampas WHERE id = ?', [resultado.insertId]);
    return res.status(201).json(criado[0]);
  } catch (error) {
    console.error('Erro ao criar estampa:', error);
    return res.status(500).json({ erro: 'Erro interno ao cadastrar estampa.' });
  }
};

// PUT /estampas/:id (Protegida)
export const atualizar = async (req, res) => {
  try {
    const { id } = req.params;
    const { titulo, categoria, preco, resumo, imagem } = req.body;

    if (!titulo || !categoria || preco === undefined || !resumo) {
      return res.status(400).json({ erro: 'Título, categoria, preço e resumo são obrigatórios.' });
    }

    const precoNumerico = Number(preco);
    if (Number.isNaN(precoNumerico) || precoNumerico <= 0) {
      return res.status(400).json({ erro: 'O preço deve ser um valor numérico maior que zero.' });
    }

    const [existentes] = await db.query('SELECT * FROM estampas WHERE id = ?', [id]);
    if (existentes.length === 0) {
      return res.status(404).json({ erro: 'Estampa não encontrada para atualização.' });
    }

    const urlImagem = imagem && imagem.trim() !== '' ? imagem.trim() : existentes[0].imagem;

    await db.query(
      'UPDATE estampas SET titulo = ?, categoria = ?, preco = ?, resumo = ?, imagem = ? WHERE id = ?',
      [titulo.trim(), categoria.trim(), precoNumerico, resumo.trim(), urlImagem, id]
    );

    const [atualizado] = await db.query('SELECT * FROM estampas WHERE id = ?', [id]);
    return res.status(200).json(atualizado[0]);
  } catch (error) {
    console.error('Erro ao atualizar estampa:', error);
    return res.status(500).json({ erro: 'Erro interno ao atualizar estampa.' });
  }
};

// DELETE /estampas/:id (Protegida)
export const remover = async (req, res) => {
  try {
    const { id } = req.params;

    const [existentes] = await db.query('SELECT id FROM estampas WHERE id = ?', [id]);
    if (existentes.length === 0) {
      return res.status(404).json({ erro: 'Estampa não encontrada para exclusão.' });
    }

    await db.query('DELETE FROM estampas WHERE id = ?', [id]);
    return res.status(200).json({ mensagem: 'Estampa removida com sucesso.' });
  } catch (error) {
    console.error('Erro ao remover estampa:', error);
    return res.status(500).json({ erro: 'Erro interno ao excluir estampa.' });
  }
};
