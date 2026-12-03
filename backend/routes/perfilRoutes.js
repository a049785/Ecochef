const express = require('express');
const perfilService = require('../services/perfilService');

const router = express.Router();

function obterIdUtilizadorAtual(req) {
  const headerVal = req.header('x-user-id');
  const parsed = Number(headerVal);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 2;
}

router.get('/perfil', async (req, res, next) => {
  try {
    const idUtilizador = obterIdUtilizadorAtual(req);
    const perfil = await perfilService.obterPerfil(idUtilizador);
    res.json(perfil);
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    next(err);
  }
});

router.put('/perfil', async (req, res, next) => {
  try {
    const idUtilizador = obterIdUtilizadorAtual(req);
    const atualizado = await perfilService.atualizarPerfil(idUtilizador, req.body);
    res.json(atualizado);
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    next(err);
  }
});

router.get('/preferencias-ingredientes', async (req, res, next) => {
  try {
    const idUtilizador = obterIdUtilizadorAtual(req);
    const lista = await perfilService.obterPreferenciasIngredientes(idUtilizador);
    res.json(lista);
  } catch (err) {
    next(err);
  }
});

router.put('/preferencias-ingredientes', async (req, res, next) => {
  try {
    const idUtilizador = obterIdUtilizadorAtual(req);
    const lista = await perfilService.definirPreferenciaIngrediente(idUtilizador, req.body);
    res.json(lista);
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    next(err);
  }
});

module.exports = router;