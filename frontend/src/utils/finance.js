/**
 * Financial calculation utilities to ensure consistency across the application.
 */

/**
 * Returns the price of 1 unit of a symbol in TRY.
 * Our store stores rates as "1 TRY = X units", so we invert it.
 */
export const getPriceInTry = (symbol, rates) => {
    if (symbol === 'TRY') return 1;
    if (!rates) return 0;
    const rate = rates[symbol];
    return rate ? (1 / rate) : 0;
};

/**
 * Calculates the total value of assets in TRY.
 */
export const calculateTotalValue = (assets, rates) => {
    return assets.reduce((total, asset) => {
        const price = getPriceInTry(asset.symbol, rates);
        return total + (asset.amount * price);
    }, 0);
};

/**
 * Calculates average cost and profit/loss for a single asset based on transactions.
 */
export const calculateAssetPerformance = (asset, transactions, currentPrice) => {
    if (!asset || asset.symbol === 'TRY') return { avgCost: 0, profitLoss: 0, plPercentage: 0 };

    const assetTxns = (transactions || []).filter(txn => txn.symbol === asset.symbol);

    const buyTxns = assetTxns.filter(t => t.type === 'buy');
    const sellTxns = assetTxns.filter(t => t.type === 'sell');

    const totalSpent = buyTxns.reduce((sum, t) => sum + (parseFloat(t.total) || (parseFloat(t.amount) * parseFloat(t.rate)) || 0), 0);
    const totalReceived = sellTxns.reduce((sum, t) => sum + (parseFloat(t.total) || (parseFloat(t.amount) * parseFloat(t.rate)) || 0), 0);
    const totalBoughtAmount = buyTxns.reduce((sum, t) => sum + (parseFloat(t.amount) || 0), 0);

    const avgCost = totalBoughtAmount > 0 ? totalSpent / totalBoughtAmount : 0;

    // Profit/Loss = (Current Holdings * Current Price) + Total Sales - Total Purchases
    const profitLoss = (asset.amount * currentPrice) + totalReceived - totalSpent;

    const costBasis = asset.amount * avgCost;
    const plPercentage = costBasis > 0 ? (profitLoss / costBasis) * 100 : 0;

    return { avgCost, profitLoss, plPercentage };
};

/**
 * Calculates global portfolio statistics.
 */
export const calculateGlobalStats = (assets, transactions, rates) => {
    if (!Array.isArray(assets)) return { totalValue: 0, totalPL: 0, totalDeposits: 0, activeAssetsCount: 0, lifetimePL: 0 };
    const totalValue = calculateTotalValue(assets, rates || {});

    const totalDeposits = (transactions || [])
        .filter(t => t.type === 'deposit')
        .reduce((sum, t) => sum + (parseFloat(t.total || t.amount) || 0), 0);

    // Total P/L from all non-TRY assets
    let totalPL = 0;
    assets.forEach(asset => {
        if (asset.symbol !== 'TRY') {
            const price = getPriceInTry(asset.symbol, rates);
            const { profitLoss } = calculateAssetPerformance(asset, transactions, price);
            totalPL += profitLoss;
        }
    });

    const activeAssetsCount = assets.filter(a => a.amount > 0.0001 && a.symbol !== 'TRY').length;

    return {
        totalValue,
        totalPL,
        totalDeposits,
        activeAssetsCount,
        lifetimePL: totalValue - totalDeposits // Alternative logic for lifetime P/L
    };
};
