const { default: makeWASocket, useMultiFileAuthState } = require('@whiskeysockets/baileys');
const fs = require('fs');
const logger = require('./logger');
let sock;

async function connectWhatsApp() {
  const { state, saveCreds } = await useMultiFileAuthState('auth_info');
  sock = makeWASocket({ auth: state });
  sock.ev.on('creds.update', saveCreds);
  sock.ev.on('connection.update', (update) => {
    if (update.qr) logger.info('Escaneie o QR code para conectar o WhatsApp!');
  });
  logger.info('WhatsApp conectado!');
}

async function sendMessage(number, text, filePath) {
  try {
    await sock.sendMessage(number + '@s.whatsapp.net', { text });
    if (filePath && fs.existsSync(filePath)) {
      const buffer = fs.readFileSync(filePath);
      await sock.sendMessage(number + '@s.whatsapp.net', {
        document: buffer,
        mimetype: 'application/pdf',
        fileName: 'boleto.pdf'
      });
    }
    logger.info(`Mensagem enviada para ${number}`);
  } catch (err) {
    logger.error('Erro ao enviar mensagem WhatsApp:', err.message);
  }
}

module.exports = { connectWhatsApp, sendMessage };
