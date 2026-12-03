const catalogoRepository = require('../db/catalogoRepository');

async function obterIngredientes() {
  return catalogoRepository.listarIngredientesAtivos();
}

async function obterAlergias() {
  return catalogoRepository.listarAlergias();
}

async function obterDietas() {
  return catalogoRepository.listarDietas();
}

module.exports = {
  obterIngredientes,
  obterAlergias,
  obterDietas
};