const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const { PORT, UPLOADS_DIR } = require('./config/env');
require('./config/database');
const routes = require('./routes');
const tratarErros = require('./middlewares/erros');

const app = express();
app.disable('x-powered-by');
app.use(cors({ origin: process.env.CORS_ORIGIN || true }));
app.use(express.json({ limit: '1mb' }));

app.use('/uploads', express.static(UPLOADS_DIR, {
  maxAge: '7d',
  setHeaders: (res) => res.setHeader('X-Content-Type-Options', 'nosniff'),
}));

app.use('/api', routes);
app.use('/api', (req, res) => res.status(404).json({ erro: 'Rota não encontrada.' }));

// Em produção o backend serve o frontend compilado (frontend/dist).
const dist = path.join(__dirname, '..', '..', 'frontend', 'dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get('*', (req, res) => res.sendFile(path.join(dist, 'index.html')));
}

app.use(tratarErros);

if (require.main === module) {
  app.listen(PORT, () => console.log(`PortSenai API em http://localhost:${PORT}`));
}

module.exports = app;
