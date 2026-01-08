/**
 * Real History Service using Frankfurter API
 */

const BASE_URL = 'https://api.frankfurter.app';

export const getRealRateHistory = async (symbol, range) => {
    const end = new Date().toISOString().split('T')[0];
    const startDate = new Date();

    if (range === '1W') startDate.setDate(startDate.getDate() - 7);
    else if (range === '1M') startDate.setMonth(startDate.getMonth() - 1);
    else if (range === '1Y') startDate.setFullYear(startDate.getFullYear() - 1);
    else if (range === '5Y') startDate.setFullYear(startDate.getFullYear() - 5);

    const start = startDate.toISOString().split('T')[0];

    try {
        // Frankfurter natively supports TRY as a destination
        const response = await fetch(`${BASE_URL}/${start}..${end}?from=${symbol}&to=TRY`);
        if (!response.ok) throw new Error('API Error');
        const data = await response.json();

        return Object.entries(data.rates).map(([date, rates]) => ({
            date,
            value: rates.TRY
        }));
    } catch (error) {
        console.error('Rate history error:', error);
        return [];
    }
};

export const getRealPortfolioHistory = async (assets, range) => {
    if (!assets || assets.length === 0) return [];

    const end = new Date().toISOString().split('T')[0];
    const startDate = new Date();
    if (range === '1W') startDate.setDate(startDate.getDate() - 7);
    else if (range === '1M') startDate.setMonth(startDate.getMonth() - 1);
    else if (range === '1Y') startDate.setFullYear(startDate.getFullYear() - 1);
    else if (range === '5Y') startDate.setFullYear(startDate.getFullYear() - 5);
    const start = startDate.toISOString().split('T')[0];

    try {
        // Fetch all necessary symbols in one go (relative to EUR as base)
        const symbols = assets.filter(a => a.symbol !== 'TRY').map(a => a.symbol).join(',');
        const url = `${BASE_URL}/${start}..${end}?to=TRY${symbols ? ',' + symbols : ''}`;

        const response = await fetch(url);
        if (!response.ok) throw new Error('Portfolio history API Error');
        const data = await response.json();

        const historyData = Object.entries(data.rates).map(([date, rates]) => {
            let totalLocal = 0;

            assets.forEach(asset => {
                if (asset.symbol === 'TRY') {
                    totalLocal += asset.amount;
                } else {
                    // rate(EUR/TRY) / rate(EUR/symbol) = rate(symbol/TRY)
                    const tryRate = rates.TRY;
                    const symbolRate = rates[asset.symbol];
                    if (tryRate && symbolRate) {
                        const conversionRate = tryRate / symbolRate;
                        totalLocal += asset.amount * conversionRate;
                    }
                }
            });

            return {
                date,
                value: Number(totalLocal.toFixed(2))
            };
        });

        return historyData;
    } catch (error) {
        console.error('Portfolio history error:', error);
        return [];
    }
};
