const app = require('./app');
const { initDatabase } = require('./db');

const PORT = Number(process.env.PORT) || 3000;

async function start() {
  await initDatabase();
  app.listen(PORT, () => {
    console.log(`TaskFlow API corriendo en http://localhost:${PORT}`);
    console.log(`Health check: http://localhost:${PORT}/api/health`);
  });
}

start().catch((err) => {
  console.error('Error al iniciar el servidor:', err);
  process.exit(1);
});
