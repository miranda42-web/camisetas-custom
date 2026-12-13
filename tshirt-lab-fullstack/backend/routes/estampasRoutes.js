import { Router } from 'express';
import {
  listar,
  buscarPorId,
  criar,
  atualizar,
  remover
} from '../controllers/estampasController.js';
import { exigirLogin } from '../middlewares/auth.js';

const router = Router();

// Rotas públicas de leitura
router.get('/', listar);
router.get('/:id', buscarPorId);

// Rotas protegidas por JWT (escrita)
router.post('/', exigirLogin, criar);
router.put('/:id', exigirLogin, atualizar);
router.delete('/:id', exigirLogin, remover);

export default router;
