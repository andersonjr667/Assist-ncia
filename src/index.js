const express = require('express');
const { connectWhatsApp } = require('./whatsapp');
const { agendarCobrancas } = require('./scheduler');
const { setupWebhook } = require('./webhook');
const config = require('./config');
const logger = require('./logger');

const app = express();
app.use(express.json());

setupWebhook(app);

const path = require('path');
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../index.html'));
});

app.listen(config.port, async () => {
  logger.info(`Servidor rodando na porta ${config.port}`);
  await connectWhatsApp();
  // Exemplo de cliente
  const cliente = {
    name: 'Cliente Exemplo',
    cpf: config.pixKey,
    phone_number: config.whatsapp.recipient
  };
  agendarCobrancas(cliente);
});
