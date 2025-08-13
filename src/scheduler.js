const cron = require('node-cron');
const { criarCobranca } = require('./gerencianet');
const { sendMessage } = require('./whatsapp');
const config = require('./config');
const logger = require('./logger');

function agendarCobrancas(cliente) {
  // Dia 5: enviar cobrança
  cron.schedule('0 9 5 * *', async () => {
    try {
      const vencimento = getVencimento();
      const cobranca = await criarCobranca(cliente, vencimento, 5);
      await sendMessage(config.whatsapp.recipient, `Olá! Mensalidade de R$5,00. Pague até ${vencimento}. PIX: ${config.pixKey}`, cobranca.pdf.boleto);
    } catch (err) {
      logger.error('Erro no agendamento de cobrança:', err.message);
    }
  });

  // Dia 11: gerar nova cobrança com multa/juros se não pago
  cron.schedule('0 9 11 * *', async () => {
    try {
      // Verifique status do pagamento (implemente consulta)
      const pago = false; // Exemplo
      if (!pago) {
        const vencimento = getVencimento(true);
        const cobranca = await criarCobranca(cliente, vencimento, 5, 0.5, 0.1);
        await sendMessage(config.whatsapp.recipient, `Nova cobrança com multa/juros. Pague até ${vencimento}. PIX: ${config.pixKey}`, cobranca.pdf.boleto);
      }
    } catch (err) {
      logger.error('Erro no agendamento de cobrança com multa:', err.message);
    }
  });
}

function getVencimento(comMulta = false) {
  const now = new Date();
  let mes = now.getMonth() + 2;
  let ano = now.getFullYear();
  if (mes > 12) { mes = 1; ano++; }
  return `${ano}-${mes.toString().padStart(2, '0')}-10`;
}

module.exports = { agendarCobrancas };
