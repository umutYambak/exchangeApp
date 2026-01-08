import express from 'express';
const router = express.Router();

// Helper to get PB instance
const getPb = (req) => req.pb;

// Buy/Sell Transaction
router.post('/', async (req, res) => {
    try {
        const { userId, type, symbol, amount, price } = req.body;
        const pb = getPb(req);

        // 1. Input Validation & Parsing
        const numAmount = parseFloat(amount);
        const numPrice = parseFloat(price);

        if (isNaN(numAmount) || numAmount <= 0) {
            return res.status(400).json({ message: 'Invalid amount' });
        }
        if (isNaN(numPrice) || numPrice <= 0) {
            return res.status(400).json({ message: 'Invalid price' });
        }

        const totalTRY = numAmount * numPrice;

        // 2. Get User Assets
        const assets = await pb.collection('assets').getFullList({
            filter: `user = "${userId}"`,
        });

        // Use case-insensitive matching if needed, but usually symbols are standard upper case
        const tryAsset = assets.find(a => a.symbol === 'TRY');
        const targetAsset = assets.find(a => a.symbol === symbol);

        // Helper to get balance safely
        const getBalance = (asset) => asset ? asset.amount : 0;

        if (type === 'buy') {
            const currentTryBalance = getBalance(tryAsset);

            if (currentTryBalance < totalTRY) {
                return res.status(400).json({
                    message: `Insufficient TRY balance. Required: ${totalTRY.toFixed(2)}, Available: ${currentTryBalance.toFixed(2)}`
                });
            }

            // Update TRY (decrease by full cost)
            // If we are here, tryAsset MUST exist because balance > 0 check passed (and totalTRY > 0)
            if (tryAsset) {
                await pb.collection('assets').update(tryAsset.id, {
                    amount: tryAsset.amount - totalTRY
                });
            } else {
                return res.status(400).json({ message: 'System Error: TRY wallet not found despite balance check.' });
            }

            // Calculate Commission (0.1% = 1/1000)
            // Commission is taken from the ASSET BEING BOUGHT
            const commissionRate = 0.001;
            const commissionAmount = numAmount * commissionRate;
            const netAmount = numAmount - commissionAmount;

            console.log(`Commission applied: ${commissionAmount} ${symbol} (Rate: ${commissionRate})`);

            // Update or Create Target Asset (increase by net amount)
            if (targetAsset) {
                await pb.collection('assets').update(targetAsset.id, {
                    amount: targetAsset.amount + netAmount
                });
            } else {
                await pb.collection('assets').create({
                    user: userId,
                    symbol: symbol,
                    amount: netAmount
                });
            }

        } else if (type === 'sell') {
            const currentTargetBalance = getBalance(targetAsset);

            if (currentTargetBalance < numAmount) {
                return res.status(400).json({
                    message: `Insufficient ${symbol} balance. Required: ${numAmount}, Available: ${currentTargetBalance}`
                });
            }

            // Update Target Asset (decrease)
            await pb.collection('assets').update(targetAsset.id, {
                amount: targetAsset.amount - numAmount
            });

            // Update TRY (increase)
            if (tryAsset) {
                await pb.collection('assets').update(tryAsset.id, {
                    amount: tryAsset.amount + totalTRY
                });
            } else {
                await pb.collection('assets').create({
                    user: userId,
                    symbol: 'TRY',
                    amount: totalTRY
                });
            }

        } else {
            return res.status(400).json({ message: 'Invalid transaction type' });
        }

        // 3. Create Transaction Record
        const record = await pb.collection('transactions').create({
            user: userId,
            type,
            symbol,
            amount: numAmount,
            rate: numPrice,
            total: totalTRY
        });

        res.json({ success: true, transaction: record });

    } catch (error) {
        console.error('Trade error:', error);
        res.status(500).json({ message: error.message || 'Transaction failed' });
    }
});

export default router;
