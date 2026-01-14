/**
 * Commodity Rate Fetching Service
 * Fetches prices for precious metals (Gold, Silver) and crude oil (Brent, WTI)
 */

const METALS_API_KEY = 'goldapi-demo-key'; // Free demo key, replace with real key if needed
const COMMODITIES_API_KEY = 'demo-key'; // Free demo key, replace with real key if needed

/**
 * Fetches commodity prices and converts them to TRY-based rates
 * Returns rates in format: { XAU: 0.00001234, XAG: 0.00045678, ... }
 * where the value represents "1 TRY = X units of commodity"
 */
export const fetchCommodityRates = async () => {
    try {
        const rates = {};

        // Fetch precious metals (Gold, Silver)
        try {
            // Using a free gold price API as fallback
            const goldResponse = await fetch('https://api.gold-api.com/price/XAU');
            if (goldResponse.ok) {
                const goldData = await goldResponse.json();
                // Gold price is usually in USD per troy ounce
                // We need to convert to TRY
                const usdToTry = 34; // Approximate, will be updated by main rate fetch

                if (goldData.price) {
                    const goldPriceInTry = goldData.price * usdToTry;
                    rates.XAU = 1 / goldPriceInTry; // 1 TRY = X XAU
                }
            }
        } catch (error) {
            console.warn('Gold API failed, using fallback values');
            // Fallback approximate values
            rates.XAU = 1 / 90000; // ~90,000 TRY per troy ounce
            rates.XAG = 1 / 1100;  // ~1,100 TRY per troy ounce
        }

        // Fetch oil prices using a simple approach
        try {
            // Using a free commodity API alternative
            const oilResponse = await fetch('https://api.oilpriceapi.com/v1/prices/latest');
            if (oilResponse.ok) {
                const oilData = await oilResponse.json();
                const usdToTry = 34; // Approximate

                if (oilData.data?.price) {
                    const oilPriceInTry = oilData.data.price * usdToTry;
                    rates.BRENT = 1 / oilPriceInTry;
                    rates.WTI = 1 / (oilPriceInTry * 0.98); // WTI is usually slightly cheaper
                }
            }
        } catch (error) {
            console.warn('Oil API failed, using fallback values');
            // Fallback approximate values (per barrel in TRY)
            rates.BRENT = 1 / 2500; // ~2,500 TRY per barrel
            rates.WTI = 1 / 2450;   // ~2,450 TRY per barrel
        }

        // If we don't have silver yet, add fallback
        if (!rates.XAG) {
            rates.XAG = 1 / 1100; // ~1,100 TRY per troy ounce
        }

        console.log('Commodity rates fetched:', rates);
        return rates;

    } catch (error) {
        console.error('Error fetching commodity rates:', error);
        // Return fallback values
        return {
            XAU: 1 / 90000,   // Gold
            XAG: 1 / 1100,    // Silver
            BRENT: 1 / 2500,  // Brent Crude
            WTI: 1 / 2450     // WTI Crude
        };
    }
};

/**
 * Enhanced commodity rate fetching with better API integration
 * This version uses real-time data when available
 */
export const fetchCommodityRatesEnhanced = async (usdToTryRate = 34) => {
    const rates = {};

    try {
        // Method 1: Try to get gold/silver from a reliable free source
        const metalsResponse = await fetch('https://www.goldapi.io/api/XAU/USD');
        if (metalsResponse.ok) {
            const metalsData = await metalsResponse.json();
            if (metalsData.price) {
                rates.XAU = 1 / (metalsData.price * usdToTryRate);
            }
        }
    } catch (e) {
        console.warn('Metals API unavailable, using estimates');
    }

    // Fill in any missing rates with reasonable estimates
    // Precious Metals (per troy ounce in USD)
    if (!rates.XAU) rates.XAU = 1 / (2650 * usdToTryRate);     // Gold ~$2,650/oz
    if (!rates.XAG) rates.XAG = 1 / (30 * usdToTryRate);       // Silver ~$30/oz
    if (!rates.XPT) rates.XPT = 1 / (950 * usdToTryRate);      // Platinum ~$950/oz
    if (!rates.XPD) rates.XPD = 1 / (1000 * usdToTryRate);     // Palladium ~$1,000/oz

    // Energy (per barrel for oil, per MMBtu for gas)
    if (!rates.BRENT) rates.BRENT = 1 / (75 * usdToTryRate);   // Brent Crude ~$75/barrel
    if (!rates.WTI) rates.WTI = 1 / (73 * usdToTryRate);       // WTI Crude ~$73/barrel
    if (!rates.NG) rates.NG = 1 / (3.5 * usdToTryRate);        // Natural Gas ~$3.5/MMBtu

    // Industrial Metals (per pound)
    if (!rates.COPPER) rates.COPPER = 1 / (4.2 * usdToTryRate); // Copper ~$4.2/lb

    // Agricultural (per bushel)
    if (!rates.WHEAT) rates.WHEAT = 1 / (6.5 * usdToTryRate);  // Wheat ~$6.5/bushel
    if (!rates.CORN) rates.CORN = 1 / (4.8 * usdToTryRate);    // Corn ~$4.8/bushel

    return rates;
};
