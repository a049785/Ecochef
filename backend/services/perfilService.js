const perfilRepository = require('../db/perfilRepository');

const PREFERENCIAS_VALIDAS = ['Rejeitado', 'Neutro', 'Preferido'];

async function obterPerfil(idUtilizador) {
  const perfil = await perfilRepository.obterPerfilCompleto(idUtilizador);
  if (!perfil) {
    const err = new Error('Utilizador não encontrado.');
    err.statusCode = 404;
    throw err;
  }
  return perfil;
}

async function atualizarPerfil(idUtilizador, payload) {
  const nome = typeof payload.nome === 'string' ? payload.nome.trim() : '';
  if (!nome) {
    const err = new Error('O nome do utilizador é obrigatório.');
    err.statusCode = 400;
    throw err;
  }

  const fotografiaUrl = typeof payload.fotografiaUrl === 'string' ? payload.fotografiaUrl.trim() : null;
  const idsAlergias = Array.isArray(payload.idsAlergias)
    ? [...new Set(payload.idsAlergias.map(Number).filter((n) => Number.isInteger(n) && n > 0))]
    : undefined;
  const idsDietas = Array.isArray(payload.idsDietas)
    ? [...new Set(payload.idsDietas.map(Number).filter((n) => Number.isInteger(n) && n > 0))]
    : undefined;

  return perfilRepository.atualizarPerfilEPreferencias({
    idUtilizador,
    nome,
    fotografiaUrl,
    idsAlergias,
    idsDietas
  });
}

async function obterPreferenciasIngredientes(idUtilizador) {
  return perfilRepository.listarPreferenciasIngredientes(idUtilizador);
}

async function definirPreferenciaIngrediente(idUtilizador, payload) {
  const idIngrediente = Number(payload.idIngrediente);
  const preferencia = typeof payload.preferencia === 'string' ? payload.preferencia.trim() : '';
  const motivo = typeof payload.motivo === 'string' ? payload.motivo.trim() : null;

  if (!Number.isInteger(idIngrediente) || idIngrediente <= 0) {
    const err = new Error('Ingrediente inválido.');
    err.statusCode = 400;
    throw err;
  }

  if (!PREFERENCIAS_VALIDAS.includes(preferencia)) {
    const err = new Error('Preferência inválida. Valores permitidos: Rejeitado, Neutro ou Preferido.');
    err.statusCode = 400;
    throw err;
  }

  return perfilRepository.guardarPreferenciaIngrediente({
    idUtilizador,
    idIngrediente,
    preferencia,
    motivo
  });
}

module.exports = {
  obterPerfil,
  atualizarPerfil,
  obterPreferenciasIngredientes,
  definirPreferenciaIngrediente
};