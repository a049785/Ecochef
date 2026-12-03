const express = require('express');
const despensaService = require('../services/despensaService');

const router = express.Router();

// Helper provisorio antes da autenticacao OAuth real (Fase 3)
function obterIdUtilizadorAtual(req) {
  const headerVal = req.header('x-user-id');
  const parsed = Number(headerVal);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 2;
}

router.get('/despensa', async (req, res, next) => {
  try {
    const idUtilizador = obterIdUtilizadorAtual(req);
    const itens = await despensaService.obterDespensa(idUtilizador);
    res.json(itens);
  } catch (err) {
    next(err);
  }
});

router.post('/despensa', async (req, res, next) => {
  try {
    const idUtilizador = obterIdUtilizadorAtual(req);
    const criado = await despensaService.criarItem(idUtilizador, req.body);
    res.status(201).json(criado);
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    next(err);
  }
});

router.put('/despensa/:id', async (req, res, next) => {
  try {
    const idUtilizador = obterIdUtilizadorAtual(req);
    const atualizado = await despensaService.editarItem(req.params.id, idUtilizador, req.body);
    res.json(atualizado);
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    next(err);
  }
});

router.delete('/despensa/:id', async (req, res, next) => {
  try {
    const idUtilizador = obterIdUtilizadorAtual(req);
    await despensaService.eliminarItem(req.params.id, idUtilizador);
    res.status(204).send();
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    next(err);
  }
});

module.exports = router;