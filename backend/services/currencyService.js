import axios from 'axios';

class CurrencyService {
  constructor() {
    this.exchangeBaseUrl = 'https://api.exchangerate-api.com/v4/latest';
    this.countryApiUrl = 'https://restcountries.com/v3.1/all?fields=name,currencies';
    this.ratesCache = new Map();
    this.ratesCacheExpiry = new Map();
    this.countryCache = new Map(); // Store country code/name to currency mapping
    this.countryCacheTimestamp = 0;
  }

  // Populate country cache if needed
  async populateCountryCache() {
    const now = Date.now();
    // Cache for 24 hours
    if (this.countryCache.size > 0 && now - this.countryCacheTimestamp < 24 * 60 * 60 * 1000) {
      return;
    }

    try {
      const response = await axios.get(this.countryApiUrl);
      const countries = response.data;
      
      countries.forEach(country => {
        if (country.currencies) {
          const mainCurrency = Object.keys(country.currencies)[0];
          // Support both common name and official name caching
          if (country.name.common) {
            this.countryCache.set(country.name.common.toUpperCase(), mainCurrency);
          }
          if (country.name.official) {
            this.countryCache.set(country.name.official.toUpperCase(), mainCurrency);
          }
        }
      });
      // Add a fallback for typical 'US', 'IN' abbreviations as they might not perfectly match
      this.countryCache.set('US', 'USD');
      this.countryCache.set('USA', 'USD');
      this.countryCache.set('UNITED STATES', 'USD');
      this.countryCache.set('IN', 'INR');
      this.countryCache.set('INDIA', 'INR');
      this.countryCache.set('UK', 'GBP');
      this.countryCache.set('UNITED KINGDOM', 'GBP');
      
      this.countryCacheTimestamp = now;
    } catch (error) {
      console.error('Failed to populate country currency cache:', error.message);
    }
  }

  async detectCurrency(countryNameOrCode) {
    await this.populateCountryCache();
    const lookup = countryNameOrCode.trim().toUpperCase();
    return this.countryCache.get(lookup) || 'USD';
  }

  async getConversionRate(fromCurrency, toCurrency) {
    if (fromCurrency === toCurrency) return 1;

    const cacheKey = `${fromCurrency}_${toCurrency}`;
    const now = Date.now();
    
    // Valid for 2 hours
    if (this.ratesCache.has(cacheKey) && now < this.ratesCacheExpiry.get(cacheKey)) {
      return this.ratesCache.get(cacheKey);
    }

    try {
      const response = await axios.get(`${this.exchangeBaseUrl}/${fromCurrency}`);
      if (response.data && response.data.rates) {
        const rate = response.data.rates[toCurrency];
        if (rate) {
          this.ratesCache.set(cacheKey, rate);
          this.ratesCacheExpiry.set(cacheKey, now + 2 * 60 * 60 * 1000); // 2 hours
          return rate;
        }
      }
      throw new Error('Rate not found in API response');
    } catch (error) {
      console.error('Currency conversion error:', error.message);
      return 1; // Fallback
    }
  }

  async convertAmount(amount, fromCurrency, toCurrency) {
    const rate = await this.getConversionRate(fromCurrency, toCurrency);
    return {
      originalAmount: amount,
      originalCurrency: fromCurrency,
      convertedAmount: parseFloat((amount * rate).toFixed(2)),
      convertedCurrency: toCurrency,
      rate: rate,
    };
  }
}

export default new CurrencyService();
