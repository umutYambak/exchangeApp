export const MAJOR_CURRENCIES = ['USD', 'EUR', 'GBP', 'CHF', 'JPY', 'CAD', 'AUD', 'CNY', 'RUB', 'BTC', 'ETH'];

export const COMMODITIES = ['XAU', 'XAG', 'XPT', 'XPD', 'BRENT', 'WTI', 'NG', 'COPPER', 'WHEAT', 'CORN'];

export const TRADING_SPREAD = 0.02; // 2% commission spread

export const POLLING_INTERVAL = 5000; // 5 seconds for rate updates

export const API_CONFIG = {
    CURRENCY_API: 'https://finans.truncgil.com/v3/today.json',
    CRYPTO_API: 'https://finance.truncgil.com/api/crypto-currency-rates',
    METALS_API: 'https://metals-api.com/api/latest',
    COMMODITIES_API: 'https://commodities-api.com/api/latest',
    FALLBACK_API: 'https://api.exchangerate-api.com/v4/latest/TRY'
};
