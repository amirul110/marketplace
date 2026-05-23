// Helpers for generating short business codes
function randomDigits(n) {
  let s = '';
  for (let i = 0; i < n; i++) s += Math.floor(Math.random() * 10);
  return s;
}

function randomAlnum(n) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789';
  let s = '';
  for (let i = 0; i < n; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}

module.exports = {
  generateOrderCode: () => `ST-${randomDigits(10)}`,
  generateCaseCode: () => `CASE-${randomDigits(4)}-${randomAlnum(2)}`,
};
