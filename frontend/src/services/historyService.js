/**
 * Real History Service using Frankfurter API
 */

const BASE_URL = 'https://api.frankfurter.app';

const calculateDateRange = (range, customDates) => {
    if (customDates) {
        return { start: customDates.start, end: customDates.end };
    }

    const end = new Date().toISOString().split('T')[0];
    const startDate = new Date();
    if (range === '1W') startDate.setDate(startDate.getDate() - 7);
    else if (range === '1M') startDate.setMonth(startDate.getMonth() - 1);
    else if (range === '1Y') startDate.setFullYear(startDate.getFullYear() - 1);
    else if (range === '5Y') startDate.setFullYear(startDate.getFullYear() - 5);
    const start = startDate.toISOString().split('T')[0];

    return { start, end };
};

export const getRealRateHistory = async (symbol, range, customDates = null) => {
    const { start, end } = calculateDateRange(range, customDates);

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

export const getRealPortfolioHistory = async (assets, transactions, range, customDates = null) => {
    if (!assets || assets.length === 0) return [];

    const { start, end } = calculateDateRange(range, customDates);

    try {
        const symbols = assets.filter(a => a.symbol !== 'TRY').map(a => a.symbol).join(',');
        const url = `${BASE_URL}/${start}..${end}?to=TRY${symbols ? ',' + symbols : ''}`;

        const response = await fetch(url);
        if (!response.ok) throw new Error('Portfolio history API Error');
        const data = await response.json();

        const sortedTxns = [...(transactions || [])].sort((a, b) => new Date(b.created) - new Date(a.created));

        const historyData = Object.entries(data.rates).map(([date, ratesAtDate]) => {
            // Initial state: current assets
            let assetsAtDate = assets.reduce((acc, a) => ({ ...acc, [a.symbol]: a.amount }), {});
            let totalDepositsAtDate = (transactions || [])
                .filter(t => t.type === 'deposit')
                .reduce((sum, t) => sum + (parseFloat(t.total || t.amount) || 0), 0);

            const dateThreshold = new Date(date);
            dateThreshold.setHours(23, 59, 59); // Include everything until end of that day

            // "Unwind" transactions that happened after this date to see what we had back then
            sortedTxns.forEach(t => {
                const tDate = new Date(t.created);
                if (tDate > dateThreshold) {
                    if (t.type === 'buy') {
                        assetsAtDate[t.symbol] = (assetsAtDate[t.symbol] || 0) - (parseFloat(t.amount) || 0);
                        assetsAtDate['TRY'] = (assetsAtDate['TRY'] || 0) + (parseFloat(t.total) || 0);
                    } else if (t.type === 'sell') {
                        assetsAtDate[t.symbol] = (assetsAtDate[t.symbol] || 0) + (parseFloat(t.amount) || 0);
                        assetsAtDate['TRY'] = (assetsAtDate['TRY'] || 0) - (parseFloat(t.total) || 0);
                    } else if (t.type === 'deposit') {
                        assetsAtDate['TRY'] = (assetsAtDate['TRY'] || 0) - (parseFloat(t.total || t.amount) || 0);
                        totalDepositsAtDate -= (parseFloat(t.total || t.amount) || 0);
                    }
                }
            });

            // Calculate valuation at that date
            let netWorth = 0;
            Object.entries(assetsAtDate).forEach(([symbol, amount]) => {
                if (symbol === 'TRY') {
                    netWorth += amount;
                } else {
                    const tryRate = ratesAtDate.TRY;
                    const symbolRate = ratesAtDate[symbol];
                    if (tryRate && symbolRate) {
                        netWorth += amount * (tryRate / symbolRate);
                    }
                }
            });

            return {
                date,
                netWorth: Number(netWorth.toFixed(2)),
                deposits: Number(totalDepositsAtDate.toFixed(2)),
                value: Number((netWorth - totalDepositsAtDate).toFixed(2)) // Primary chart value (Profit/Loss)
            };
        });

        return historyData;
    } catch (error) {
        console.error('Portfolio history error:', error);
        return [];
    }
};
