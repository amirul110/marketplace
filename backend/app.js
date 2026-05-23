require('dotenv').config();
const app = require('./src/app');

const PORT = Number(process.env.PORT || 4000);
app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`[SafeTrade Backend] Listening on http://localhost:${PORT}`);
});
