const API_URL = 'https://api.exchangerate-api.com/v4/latest/TRY';

export const fetchExchangeRates = async () => {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error('Failed to fetch rates');
        const data = await response.json();
        return data.rates;
    } catch (error) {
        console.error('Error fetching exchange rates:', error);
        throw error;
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
