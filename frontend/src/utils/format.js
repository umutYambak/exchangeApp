export const formatNumber = (num, decimals = 2) => {
    if (num === null || num === undefined || isNaN(num)) return '0,00';
    return Number(num).toLocaleString('tr-TR', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    });
};

/**
 * Parses a string that might have Turkish formatting (dot for thousands, comma for decimal)
 * or standard formatting.
 */
export const parseLocalizedNumber = (val) => {
    if (!val) return 0;
    if (typeof val === 'number') return val;
    // Replace dots (thousands) and then comma (decimal)
    const normalized = val.toString().replace(/\./g, '').replace(/,/g, '.');
    return parseFloat(normalized) || 0;
};


export const formatCurrency = (val, symbol = 'TRY') => {
    return `${formatNumber(val)} ${symbol}`;
};
