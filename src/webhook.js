const express = require('express');
const { sendMessage } = require('./whatsapp');
const config = require('./config');
const logger = require('./logger');

function setupWebhook(app) {
  app.post('/webhook/gerencianet', async (req, res) => {
    try {
      const { status, pdf_nf } = req.body;
      if (status === 'paid') {
        await sendMessage(config.whatsapp.number, 'Pagamento confirmado! Segue nota fiscal.', pdf_nf);
      }
      res.sendStatus(200);
    } catch (err) {
      logger.error('Erro no webhook:', err.message);
      res.sendStatus(500);
    }
  });
}

module.exports = { setupWebhook };
