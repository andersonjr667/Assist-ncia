const axios = require('axios');
const fs = require('fs');
const path = require('path');
const cron = require('node-cron');
const { default: makeWASocket, useMultiFileAuthState } = require('@whiskeysockets/baileys');
const qrcode = require('qrcode-terminal');

const DB_FILE = path.join(__dirname, 'db.json');
const PIX_KEY = process.env.PIX_KEY || '704.482.966-08';
const GERENCIANET_CLIENT_ID = process.env.GERENCIANET_CLIENT_ID || '';
const GERENCIANET_CLIENT_SECRET = process.env.GERENCIANET_CLIENT_SECRET || '';
const GERENCIANET_SANDBOX = process.env.GERENCIANET_SANDBOX === 'true';
const BASE_URL = GERENCIANET_SANDBOX ? 'https://sandbox.gerencianet.com.br/v1' : 'https://api.gerencianet.com.br/v1';

let sock;

async function connectWhatsApp() {
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0'; // Ignora erro de certificado self-signed
  const { state, saveCreds } = await useMultiFileAuthState('auth_info');
  sock = makeWASocket({ auth: state });
  sock.ev.on('creds.update', saveCreds);
  sock.ev.on('connection.update', (update) => {
    if (update.qr) {
      console.log('Escaneie o QR code abaixo para conectar o WhatsApp:');
      qrcode.generate(update.qr, { small: true });
    }
    if (update.connection === 'open') {
      console.log('WhatsApp conectado!');
    }
    if (update.connection === 'close') {
      console.log('Conexão WhatsApp encerrada. Reinicie o servidor para novo QR code.');
    }
  });
}

async function sendMessage(number, text) {
  try {
    await sock.sendMessage(number + '@s.whatsapp.net', { text });
    console.log(`Mensagem enviada para ${number}`);
  } catch (err) {
    console.error('Erro ao enviar mensagem WhatsApp:', err.message);
  }
}

async function getToken() {
  // Gerencianet usa OAuth2 Client Credentials
  try {
    const res = await axios.post(
      'https://sandbox.gerencianet.com.br/v1/authorize',
      {
        client_id: GERENCIANET_CLIENT_ID,
        client_secret: GERENCIANET_CLIENT_SECRET
      }
    );
    return res.data.access_token;
  } catch (err) {
    console.error('Erro ao obter token Gerencianet:', err.message);
    return null;
  }
}

async function gerarCobrancaPix(aluno, vencimento) {
  const token = await getToken();
  if (!token) return null;
  try {
    // Exemplo: criar cobrança PIX (cobrança imediata)
    const body = {
      calendario: { expiracao: 3600 * 24 * 5 },
      valor: { original: '5.00' },
      chave: PIX_KEY,
      solicitacaoPagador: 'Mensalidade Assistência Social',
      infoAdicionais: [
        { nome: 'Aluno', valor: aluno.nome },
        { nome: 'Vencimento', valor: vencimento }
      ]
    };
    const res = await axios.post(
      'https://sandbox.gerencianet.com.br/v2/cob',
      body,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    // Buscar o payload/copia e cola
    const txid = res.data.txid;
    const pixRes = await axios.get(
      `https://sandbox.gerencianet.com.br/v2/loc/${res.data.loc.id}/qrcode`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return {
      valor: 5.00,
      vencimento,
      pix: PIX_KEY,
      copiaCola: pixRes.data.qrcode,
      imagemQrcode: pixRes.data.imagemQrcode,
      pdf: null // Gerencianet não gera PDF para PIX, apenas para boleto
    };
  } catch (err) {
    console.error('Erro ao gerar cobrança PIX:', err.message);
    return null;
  }
}

function agendarCobrancas() {
  cron.schedule('0 9 5 * *', async () => {
    const db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    for (const aluno of db.alunos) {
      const vencimento = getVencimento();
      const cobranca = await gerarCobrancaPix(aluno, vencimento);
      const msg = `Olá ${aluno.nome}! Mensalidade de R$5,00. Pague até ${vencimento}. PIX: ${cobranca.pix}\nCopia e Cola: ${cobranca.copiaCola}`;
      if (aluno.telefone) await sendMessage(aluno.telefone, msg);
    }
  });
}

function getVencimento() {
  const now = new Date();
  let mes = now.getMonth() + 2;
  let ano = now.getFullYear();
  if (mes > 12) { mes = 1; ano++; }
  return `${ano}-${mes.toString().padStart(2, '0')}-10`;
}

module.exports = { connectWhatsApp, agendarCobrancas };
