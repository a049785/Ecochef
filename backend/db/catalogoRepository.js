const { getPool } = require('./sqlClient');

async function listarIngredientesAtivos() {
  const pool = await getPool();
  const result = await pool.request().query(`
    SELECT
      IdIngrediente,
      Nome,
      Categoria,
      UnidadePadrao,
      CaloriasPor100
    FROM dbo.Ingrediente
    WHERE Ativo = 1
    ORDER BY Nome ASC
  `);
  return result.recordset;
}

async function listarAlergias() {
  const pool = await getPool();
  const result = await pool.request().query(`
    SELECT IdAlergia, Nome, Descricao
    FROM dbo.Alergia
    ORDER BY Nome ASC
  `);
  return result.recordset;
}

async function listarDietas() {
  const pool = await getPool();
  const result = await pool.request().query(`
    SELECT IdDieta, Nome, Descricao
    FROM dbo.Dieta
    ORDER BY Nome ASC
  `);
  return result.recordset;
}

module.exports = {
  listarIngredientesAtivos,
  listarAlergias,
  listarDietas
};