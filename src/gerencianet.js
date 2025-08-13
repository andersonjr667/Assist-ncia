const axios = require('axios');
const logger = require('./logger');
const config = require('./config');

const BASE_URL = config.gerencianet.sandbox
  ? 'https://sandbox.gerencianet.com.br/v1'
  : 'https://api.gerencianet.com.br/v1';

async function getToken() {
  try {
    // Gerencianet usa OAuth2, ajuste conforme docs reais
    const res = await axios.post(
      `${BASE_URL}/authorize`,
      {
        client_id: config.gerencianet.client_id,
        client_secret: config.gerencianet.client_secret
      }
    );
    return res.data.access_token;
  } catch (err) {
    logger.error('Erro ao obter token Gerencianet:', err.message);
    throw err;
  }
}

async function criarCobranca(cliente, vencimento, valor, multa = 0, juros = 0) {
  const token = await getToken();
  // Exemplo simplificado, ajuste conforme docs Gerencianet
  const body = {
    items: [{ name: 'Mensalidade', value: valor * 100, amount: 1 }],
    payment: {
      banking_billet: {
        expire_at: vencimento,
        customer: cliente,
        fine: { value: multa },
        interest: { value: juros }
      }
    }
  };
  try {
    const res = await axios.post(`${BASE_URL}/charge`, body, {
      headers: { Authorization: `Bearer ${token}` }
    });
    logger.info('Cobrança criada:', res.data);
    return res.data;
  } catch (err) {
    logger.error('Erro ao criar cobrança:', err.message);
    throw err;
  }
}

module.exports = { criarCobranca };
