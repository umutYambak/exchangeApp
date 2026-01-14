import { API_CONFIG } from '../constants/config';
import { fetchCommodityRatesEnhanced } from './commodityRate';

const { CURRENCY_API, CRYPTO_API, FALLBACK_API } = API_CONFIG;

const robustParse = (val) => {
    if (val === null || val === undefined) return 0;
    if (typeof val === 'number') return val;
    // Remove currency symbols, handle Turkish formatting (dot for thousands, comma for decimal)
    const cleaned = val.toString().replace(/[^0-9,.-]/g, '').replace(/\./g, '').replace(',', '.');
    const parsed = parseFloat(cleaned);
    return isNaN(parsed) ? 0 : parsed;
};

export const fetchExchangeRates = async () => {
    try {
        const [currencyRes, cryptoRes] = await Promise.all([
            fetch(CURRENCY_API).catch(() => null),
            fetch(CRYPTO_API).catch(() => null)
        ]);

        let ratesInTry = {};

        if (currencyRes && currencyRes.ok) {
            const data = await currencyRes.json();
            Object.entries(data).forEach(([symbol, info]) => {
                // Skip non-rate metadata
                if (info && typeof info === 'object' && info.Selling) {
                    const price = robustParse(info.Selling);
                    if (price > 0) {
                        ratesInTry[symbol] = 1 / price;
                    }
                }
            });
        }

        if (cryptoRes && cryptoRes.ok) {
            const data = await cryptoRes.json();
            if (data.Rates) {
                Object.entries(data.Rates).forEach(([symbol, info]) => {
                    if (info && typeof info === 'object' && info.Selling) {
                        const price = robustParse(info.Selling);
                        if (price > 0) {
                            ratesInTry[symbol] = 1 / price;
                        }
                    }
                });
            }
        }

        // If Truncgil failed or returned nothing, use fallback
        if (Object.keys(ratesInTry).length === 0) {
            console.warn('Truncgil API failed, using fallback source');
            const fallbackRes = await fetch(FALLBACK_API);
            const fallbackData = await fallbackRes.json();
            return fallbackData.rates;
        }

        // Fetch commodity rates
        try {
            // Get USD/TRY rate for accurate commodity conversions
            const usdRate = ratesInTry.USD ? (1 / ratesInTry.USD) : 34;
            const commodityRates = await fetchCommodityRatesEnhanced(usdRate);

            // Merge commodity rates with currency/crypto rates
            Object.assign(ratesInTry, commodityRates);
        } catch (error) {
            console.warn('Commodity rates fetch failed:', error);
        }

        return ratesInTry;
    } catch (error) {
        console.error('Error fetching exchange rates:', error);
        // Last ditch effort fallback if even the promise logic fails
        try {
            const fallbackRes = await fetch(FALLBACK_API);
            const fallbackData = await fallbackRes.json();
            return fallbackData.rates;
        } catch (e) {
            throw error;
        }
    }
};

export const fetchHistoricalRates = async (symbol, range) => {
    const end = new Date().toISOString().split('T')[0];
    const startDate = new Date();

    if (range === '1W') startDate.setDate(startDate.getDate() - 7);
    else if (range === '1M') startDate.setMonth(startDate.getMonth() - 1);
    else if (range === '1Y') startDate.setFullYear(startDate.getFullYear() - 1);

    const start = startDate.toISOString().split('T')[0];

    // Frankfurter API handles historical time series well
    const url = `https://api.frankfurter.app/${start}..${end}?from=${symbol}&to=TRY`;

    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error('History fetch failed');
        const data = await response.json();

        return Object.entries(data.rates).map(([date, rates]) => ({
            date,
            value: rates.TRY
        }));
    } catch (error) {
        console.error('Historical rate fetch error:', error);
        return [];
    }
};
