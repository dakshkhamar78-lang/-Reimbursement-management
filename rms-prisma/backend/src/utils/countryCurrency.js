const axios = require('axios');

const fallbackMap = {
  India: 'INR',
  USA: 'USD',
  'United States': 'USD',
  Germany: 'EUR',
  France: 'EUR',
  UK: 'GBP',
  'United Kingdom': 'GBP',
  Canada: 'CAD',
  Australia: 'AUD',
  Japan: 'JPY',
};

async function resolveCurrencyByCountry(country) {
  try {
    const { data } = await axios.get('https://restcountries.com/v3.1/all?fields=name,currencies', {
      timeout: 12000,
    });

    const match = data.find((c) => c.name?.common?.toLowerCase() === String(country).toLowerCase());
    if (match?.currencies) {
      const code = Object.keys(match.currencies)[0];
      if (code) return code;
    }
  } catch (error) {
    console.warn('Country currency API fallback:', error.message);
  }

  return fallbackMap[country] || 'USD';
}

module.exports = { resolveCurrencyByCountry };

