const { sql, getPool } = require('./sqlClient');

async function obterPerfilCompleto(idUtilizador) {
  const pool = await getPool();

  const userRes = await pool.request()
    .input('IdUtilizador', sql.Int, idUtilizador)
    .query(`
      SELECT IdUtilizador, Nome, Email, FotografiaUrl, ProvedorOAuth, DataRegisto, NivelAcesso, Estado
      FROM dbo.Utilizador
      WHERE IdUtilizador = @IdUtilizador
    `);

  const utilizador = userRes.recordset[0];
  if (!utilizador) return null;

  const alergiasRes = await pool.request()
    .input('IdUtilizador', sql.Int, idUtilizador)
    .query(`
      SELECT a.IdAlergia, a.Nome, a.Descricao
      FROM dbo.Utilizador_Alergia ua
      JOIN dbo.Alergia a ON a.IdAlergia = ua.IdAlergia
      WHERE ua.IdUtilizador = @IdUtilizador
      ORDER BY a.Nome ASC
    `);

  const dietasRes = await pool.request()
    .input('IdUtilizador', sql.Int, idUtilizador)
    .query(`
      SELECT d.IdDieta, d.Nome, d.Descricao
      FROM dbo.Utilizador_Dieta ud
      JOIN dbo.Dieta d ON d.IdDieta = ud.IdDieta
      WHERE ud.IdUtilizador = @IdUtilizador
      ORDER BY d.Nome ASC
    `);

  return {
    ...utilizador,
    alergias: alergiasRes.recordset,
    dietas: dietasRes.recordset
  };
}

async function atualizarPerfilEPreferencias({ idUtilizador, nome, fotografiaUrl, idsAlergias, idsDietas }) {
  const pool = await getPool();
  const transaction = new sql.Transaction(pool);
  await transaction.begin();

  try {
    await new sql.Request(transaction)
      .input('IdUtilizador', sql.Int, idUtilizador)
      .input('Nome', sql.VarChar(100), nome)
      .input('FotografiaUrl', sql.VarChar(300), fotografiaUrl || null)
      .query(`
        UPDATE dbo.Utilizador
        SET Nome = @Nome, FotografiaUrl = @FotografiaUrl
        WHERE IdUtilizador = @IdUtilizador
      `);

    if (Array.isArray(idsAlergias)) {
      await new sql.Request(transaction)
        .input('IdUtilizador', sql.Int, idUtilizador)
        .query(`DELETE FROM dbo.Utilizador_Alergia WHERE IdUtilizador = @IdUtilizador`);

      for (const idAlergia of idsAlergias) {
        await new sql.Request(transaction)
          .input('IdUtilizador', sql.Int, idUtilizador)
          .input('IdAlergia', sql.Int, idAlergia)
          .query(`
            INSERT INTO dbo.Utilizador_Alergia (IdUtilizador, IdAlergia)
            VALUES (@IdUtilizador, @IdAlergia)
          `);
      }
    }

    if (Array.isArray(idsDietas)) {
      await new sql.Request(transaction)
        .input('IdUtilizador', sql.Int, idUtilizador)
        .query(`DELETE FROM dbo.Utilizador_Dieta WHERE IdUtilizador = @IdUtilizador`);

      for (const idDieta of idsDietas) {
        await new sql.Request(transaction)
          .input('IdUtilizador', sql.Int, idUtilizador)
          .input('IdDieta', sql.Int, idDieta)
          .query(`
            INSERT INTO dbo.Utilizador_Dieta (IdUtilizador, IdDieta)
            VALUES (@IdUtilizador, @IdDieta)
          `);
      }
    }

    await transaction.commit();
    return obterPerfilCompleto(idUtilizador);
  } catch (err) {
    await transaction.rollback();
    throw err;
  }
}

async function listarPreferenciasIngredientes(idUtilizador) {
  const pool = await getPool();
  const result = await pool.request()
    .input('IdUtilizador', sql.Int, idUtilizador)
    .query(`
      SELECT
        p.IdIngrediente,
        i.Nome AS NomeIngrediente,
        i.Categoria,
        p.Preferencia,
        p.Motivo,
        p.DataAtualizacao
      FROM dbo.Preferencia_Ingrediente p
      JOIN dbo.Ingrediente i ON i.IdIngrediente = p.IdIngrediente
      WHERE p.IdUtilizador = @IdUtilizador
      ORDER BY p.Preferencia ASC, i.Nome ASC
    `);
  return result.recordset;
}

async function guardarPreferenciaIngrediente({ idUtilizador, idIngrediente, preferencia, motivo }) {
  const pool = await getPool();
  await pool.request()
    .input('IdUtilizador', sql.Int, idUtilizador)
    .input('IdIngrediente', sql.Int, idIngrediente)
    .input('Preferencia', sql.VarChar(20), preferencia)
    .input('Motivo', sql.VarChar(200), motivo || null)
    .query(`
      MERGE dbo.Preferencia_Ingrediente AS target
      USING (SELECT @IdUtilizador AS IdUtilizador, @IdIngrediente AS IdIngrediente) AS source
      ON (target.IdUtilizador = source.IdUtilizador AND target.IdIngrediente = source.IdIngrediente)
      WHEN MATCHED THEN
        UPDATE SET
          Preferencia = @Preferencia,
          Motivo = @Motivo,
          DataAtualizacao = GETDATE()
      WHEN NOT MATCHED THEN
        INSERT (IdUtilizador, IdIngrediente, Preferencia, Motivo, DataAtualizacao)
        VALUES (@IdUtilizador, @IdIngrediente, @Preferencia, @Motivo, GETDATE());
    `);

  return listarPreferenciasIngredientes(idUtilizador);
}

module.exports = {
  obterPerfilCompleto,
  atualizarPerfilEPreferencias,
  listarPreferenciasIngredientes,
  guardarPreferenciaIngrediente
};