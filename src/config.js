require('dotenv').config();
module.exports = {
  gerencianet: {
    client_id: process.env.GERENCIANET_CLIENT_ID,
    client_secret: process.env.GERENCIANET_CLIENT_SECRET,
    sandbox: process.env.GERENCIANET_SANDBOX === 'true'
  },
  whatsapp: {
    number: process.env.WHATSAPP_NUMBER,
    recipient: process.env.WHATSAPP_RECIPIENT
  },
  pixKey: process.env.PIX_KEY,
  port: 3000
};
