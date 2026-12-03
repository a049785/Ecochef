const despensaRepository = require('../db/despensaRepository');

function validarDadosDespensa({ idIngrediente, quantidade, unidade, dataValidade }) {
  const idIng = Number(idIngrediente);
  const qtd = Number(quantidade);
  const un = typeof unidade === 'string' ? unidade.trim() : '';

  if (!Number.isInteger(idIng) || idIng <= 0) {
    return { erro: 'Ingrediente inválido.' };
  }
  if (!Number.isFinite(qtd) || qtd <= 0) {
    return { erro: 'A quantidade deve ser superior a zero.' };
  }
  if (!un) {
    return { erro: 'A unidade é obrigatória.' };
  }

  let validadeFormatada = null;
  if (dataValidade !== undefined && dataValidade !== null && String(dataValidade).trim() !== '') {
    const d = new Date(dataValidade);
    if (Number.isNaN(d.getTime())) {
      return { erro: 'Data de validade inválida.' };
    }
    validadeFormatada = d.toISOString().slice(0, 10);
  }

  return {
    dados: {
      idIngrediente: idIng,
      quantidade: qtd,
      unidade: un,
      dataValidade: validadeFormatada
    }
  };
}

async function obterDespensa(idUtilizador) {
  return despensaRepository.listarDespensaPorUtilizador(idUtilizador);
}

async function criarItem(idUtilizador, payload) {
  const { erro, dados } = validarDadosDespensa(payload);
  if (erro) {
    const err = new Error(erro);
    err.statusCode = 400;
    throw err;
  }
  return despensaRepository.adicionarItemDespensa({
    idUtilizador,
    ...dados
  });
}

async function editarItem(idItem, idUtilizador, payload) {
  const id = Number(idItem);
  if (!Number.isInteger(id) || id <= 0) {
    const err = new Error('ID de item inválido.');
    err.statusCode = 400;
    throw err;
  }

  const { erro, dados } = validarDadosDespensa(payload);
  if (erro) {
    const err = new Error(erro);
    err.statusCode = 400;
    throw err;
  }

  const atualizado = await despensaRepository.atualizarItemDespensa({
    idItem: id,
    idUtilizador,
    ...dados
  });

  if (!atualizado) {
    const err = new Error('Item não encontrado na despensa do utilizador.');
    err.statusCode = 404;
    throw err;
  }

  return atualizado;
}

async function eliminarItem(idItem, idUtilizador) {
  const id = Number(idItem);
  if (!Number.isInteger(id) || id <= 0) {
    const err = new Error('ID de item inválido.');
    err.statusCode = 400;
    throw err;
  }

  const removido = await despensaRepository.removerItemDespensa(id, idUtilizador);
  if (!removido) {
    const err = new Error('Item não encontrado na despensa do utilizador.');
    err.statusCode = 404;
    throw err;
  }
}

module.exports = {
  obterDespensa,
  criarItem,
  editarItem,
  eliminarItem
};