require('dotenv').config();
const express = require('express');
const cors = require('cors');

const catalogoRoutes = require('./routes/catalogoRoutes');
const despensaRoutes = require('./routes/despensaRoutes');
const perfilRoutes = require('./routes/perfilRoutes');

const app = express();
const PORT = process.env.PORT || 8080;

app.use(cors());
app.use(express.json());

// Verificacao rapida de estado da API
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'EcoChef API' });
});

// Rotas da aplicacao
app.use('/api', catalogoRoutes);
app.use('/api', despensaRoutes);
app.use('/api', perfilRoutes);

// Tratamento global de erros
app.use((err, req, res, next) => {
  console.error('[API Error]', err.message);
  res.status(500).json({ error: 'Erro interno do servidor.' });
});

app.listen(PORT, () => {
  console.log(`Servidor EcoChef a correr na porta ${PORT}`);
});