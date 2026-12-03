const { sql, getPool } = require('./sqlClient');

async function listarDespensaPorUtilizador(idUtilizador) {
  const pool = await getPool();
  const result = await pool.request()
    .input('IdUtilizador', sql.Int, idUtilizador)
    .query(`
      SELECT
        d.IdItem,
        d.IdUtilizador,
        d.IdIngrediente,
        i.Nome AS NomeIngrediente,
        i.Categoria,
        d.Quantidade,
        d.Unidade,
        d.DataValidade,
        d.DataAdicao
      FROM dbo.Despensa_Item d
      JOIN dbo.Ingrediente i ON i.IdIngrediente = d.IdIngrediente
      WHERE d.IdUtilizador = @IdUtilizador
      ORDER BY
        CASE WHEN d.DataValidade IS NULL THEN 1 ELSE 0 END ASC,
        d.DataValidade ASC,
        i.Nome ASC
    `);
  return result.recordset;
}

async function adicionarItemDespensa({ idUtilizador, idIngrediente, quantidade, unidade, dataValidade }) {
  const pool = await getPool();
  const result = await pool.request()
    .input('IdUtilizador', sql.Int, idUtilizador)
    .input('IdIngrediente', sql.Int, idIngrediente)
    .input('Quantidade', sql.Decimal(8, 2), quantidade)
    .input('Unidade', sql.VarChar(20), unidade)
    .input('DataValidade', sql.Date, dataValidade || null)
    .query(`
      INSERT INTO dbo.Despensa_Item (IdUtilizador, IdIngrediente, Quantidade, Unidade, DataValidade)
      OUTPUT
        INSERTED.IdItem,
        INSERTED.IdUtilizador,
        INSERTED.IdIngrediente,
        INSERTED.Quantidade,
        INSERTED.Unidade,
        INSERTED.DataValidade,
        INSERTED.DataAdicao
      VALUES (@IdUtilizador, @IdIngrediente, @Quantidade, @Unidade, @DataValidade)
    `);
  return result.recordset[0];
}

async function atualizarItemDespensa({ idItem, idUtilizador, quantidade, unidade, dataValidade }) {
  const pool = await getPool();
  const result = await pool.request()
    .input('IdItem', sql.Int, idItem)
    .input('IdUtilizador', sql.Int, idUtilizador)
    .input('Quantidade', sql.Decimal(8, 2), quantidade)
    .input('Unidade', sql.VarChar(20), unidade)
    .input('DataValidade', sql.Date, dataValidade || null)
    .query(`
      UPDATE dbo.Despensa_Item
      SET
        Quantidade = @Quantidade,
        Unidade = @Unidade,
        DataValidade = @DataValidade
      OUTPUT
        INSERTED.IdItem,
        INSERTED.IdUtilizador,
        INSERTED.IdIngrediente,
        INSERTED.Quantidade,
        INSERTED.Unidade,
        INSERTED.DataValidade,
        INSERTED.DataAdicao
      WHERE IdItem = @IdItem AND IdUtilizador = @IdUtilizador
    `);
  return result.recordset[0] || null;
}

async function removerItemDespensa(idItem, idUtilizador) {
  const pool = await getPool();
  const result = await pool.request()
    .input('IdItem', sql.Int, idItem)
    .input('IdUtilizador', sql.Int, idUtilizador)
    .query(`
      DELETE FROM dbo.Despensa_Item
      WHERE IdItem = @IdItem AND IdUtilizador = @IdUtilizador
    `);
  return result.rowsAffected[0] > 0;
}

module.exports = {
  listarDespensaPorUtilizador,
  adicionarItemDespensa,
  atualizarItemDespensa,
  removerItemDespensa
};