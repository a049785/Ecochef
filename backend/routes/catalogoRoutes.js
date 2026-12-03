const express = require('express');
const catalogoService = require('../services/catalogoService');

const router = express.Router();

router.get('/ingredientes', async (req, res, next) => {
  try {
    const dados = await catalogoService.obterIngredientes();
    res.json(dados);
  } catch (err) {
    next(err);
  }
});

router.get('/alergias', async (req, res, next) => {
  try {
    const dados = await catalogoService.obterAlergias();
    res.json(dados);
  } catch (err) {
    next(err);
  }
});

router.get('/dietas', async (req, res, next) => {
  try {
    const dados = await catalogoService.obterDietas();
    res.json(dados);
  } catch (err) {
    next(err);
  }
});

module.exports = router;