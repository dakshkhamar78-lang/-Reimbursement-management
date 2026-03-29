const axios = require('axios');

async function convertCurrency(amount, from, to) {
  if (from === to) {
    return {
      convertedAmount: Number(amount),
      rate: 1,
    };
  }

  const { data } = await axios.get(`https://api.exchangerate-api.com/v4/latest/${from}`, {
    timeout: 12000,
  });

  const rate = data?.rates?.[to];
  if (!rate) {
    throw new Error(`Exchange rate unavailable: ${from} -> ${to}`);
  }

  return {
    convertedAmount: Number((Number(amount) * Number(rate)).toFixed(2)),
    rate: Number(rate),
  };
}

module.exports = { convertCurrency };

