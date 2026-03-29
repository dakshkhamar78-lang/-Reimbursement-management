import React, { useState, useEffect } from 'react';
import { DollarSign, TrendingUp, RefreshCw } from 'lucide-react';
import { dashboardService } from '../../../services/dashboardService';

const MultiCurrency = ({ baseAmount = 0, baseCurrency = 'USD' }) => {
  const [exchangeRates, setExchangeRates] = useState({});
  const [selectedCurrency, setSelectedCurrency] = useState('USD');
  const [isLoading, setIsLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);

  useEffect(() => {
    const fetchExchangeRates = async () => {
      try {
        setIsLoading(true);
        const response = await dashboardService.getExchangeRates(baseCurrency);
        setExchangeRates(response.data.rates || {});
        setLastUpdated(response.data.lastUpdated);
      } catch (error) {
        console.error('Failed to fetch exchange rates:', error);
        // Fallback rates
        setExchangeRates({
          USD: 1,
          EUR: 0.85,
          GBP: 0.73,
          JPY: 110.5,
          CAD: 1.25,
          AUD: 1.35,
          INR: 74.5,
          CNY: 6.45
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchExchangeRates();
    // Refresh rates every hour
    const interval = setInterval(fetchExchangeRates, 3600000);
    return () => clearInterval(interval);
  }, [baseCurrency]);

  const formatCurrency = (amount, currency) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(amount || 0);
  };

  const convertAmount = (amount, fromCurrency, toCurrency) => {
    if (fromCurrency === toCurrency) return amount;
    
    const fromRate = exchangeRates[fromCurrency] || 1;
    const toRate = exchangeRates[toCurrency] || 1;
    
    // Convert to USD first, then to target currency
    const usdAmount = amount / fromRate;
    return usdAmount * toRate;
  };

  const getConvertedAmount = (currency) => {
    return convertAmount(baseAmount, baseCurrency, currency);
  };

  const refreshRates = async () => {
    try {
      setIsLoading(true);
      const response = await dashboardService.getExchangeRates(baseCurrency);
      setExchangeRates(response.data.rates || {});
      setLastUpdated(response.data.lastUpdated);
    } catch (error) {
      console.error('Failed to refresh exchange rates:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const popularCurrencies = ['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD'];
  const allCurrencies = Object.keys(exchangeRates);

  return (
    <div className="p-6 bg-white rounded-xl border border-slate-200">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
            <TrendingUp className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-800">Multi-Currency View</h3>
            <p className="text-sm text-slate-600">Real-time exchange rates</p>
          </div>
        </div>
        
        <button
          onClick={refreshRates}
          disabled={isLoading}
          className="flex items-center gap-2 px-3 py-2 text-sm bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Base Amount Display */}
      <div className="mb-6 p-4 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg border border-indigo-200">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-indigo-700 font-medium">Base Amount</p>
            <p className="text-2xl font-bold text-indigo-900">
              {formatCurrency(baseAmount, baseCurrency)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-indigo-700 font-medium">Currency</p>
            <select
              value={baseCurrency}
              onChange={(e) => setSelectedCurrency(e.target.value)}
              className="mt-1 px-3 py-1 border border-indigo-300 rounded-lg text-sm font-medium focus:ring-2 focus:ring-indigo-500"
            >
              {allCurrencies.map(currency => (
                <option key={currency} value={currency}>{currency}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Popular Currencies */}
      <div className="mb-6">
        <h4 className="text-sm font-semibold text-slate-700 mb-3">Popular Currencies</h4>
        <div className="grid grid-cols-2 gap-3">
          {popularCurrencies.map(currency => (
            <div
              key={currency}
              className={`p-3 rounded-lg border transition-all duration-200 ${
                currency === selectedCurrency
                  ? 'border-indigo-500 bg-indigo-50'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-slate-800">{currency}</p>
                  <p className="text-xs text-slate-600">
                    1 {baseCurrency} = {exchangeRates[currency]?.toFixed(4) || 'N/A'} {currency}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-slate-900">
                    {formatCurrency(getConvertedAmount(currency), currency)}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* All Currencies */}
      <div className="mb-4">
        <h4 className="text-sm font-semibold text-slate-700 mb-3">All Currencies</h4>
        <div className="max-h-48 overflow-y-auto space-y-2">
          {allCurrencies.map(currency => (
            <div
              key={currency}
              className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <DollarSign className="w-4 h-4 text-slate-500" />
                <span className="font-medium text-slate-800">{currency}</span>
              </div>
              <div className="text-right">
                <p className="font-medium text-slate-900">
                  {formatCurrency(getConvertedAmount(currency), currency)}
                </p>
                <p className="text-xs text-slate-600">
                  Rate: {exchangeRates[currency]?.toFixed(4) || 'N/A'}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      {lastUpdated && (
        <div className="text-center">
          <p className="text-xs text-slate-500">
            Last updated: {new Date(lastUpdated).toLocaleString()}
          </p>
          <p className="text-xs text-slate-400">
            Exchange rates are for informational purposes only
          </p>
        </div>
      )}
    </div>
  );
};

export default MultiCurrency;
