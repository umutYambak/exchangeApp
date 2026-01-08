import express from 'express';
const router = express.Router();

const getPb = (req) => req.pb;

// Initialize Balance
router.post('/init', async (req, res) => {
    try {
        const { userId } = req.body;
        const pb = getPb(req);

        // Check if TRY asset already exists
        const existing = await pb.collection('assets').getFullList({
            filter: `user = "${userId}" && symbol = "TRY"`,
        });

        if (existing.length === 0) {
            console.log('Creating initial balance for user:', userId);
            const record = await pb.collection('assets').create({
                user: userId,
                symbol: 'TRY',
                amount: 10000,
            });

            // IMPORTANT: Record the initial balance as a deposit transaction
            // so it's not counted as profit in P/L calculations.
            await pb.collection('transactions').create({
                user: userId,
                type: 'deposit',
                amount: 10000,
                symbol: 'TRY',
                rate: 1,
                total: 10000
            });

            return res.json({ status: 'created', asset: record });
        } else {
            return res.json({ status: 'exists', asset: existing[0] });
        }

    } catch (error) {
        console.error('Portfolio init error:', error);
        res.status(500).json({ message: error.message });
    }
});

// Deposit Balance
router.post('/deposit', async (req, res) => {
    try {
        const { userId, amount } = req.body;
        const pb = getPb(req);

        if (!userId || !amount || isNaN(amount)) {
            return res.status(400).json({ message: 'Geçersiz kullanıcı ID veya miktar' });
        }

        let existing;
        try {
            existing = await pb.collection('assets').getFirstListItem(`user="${userId}" && symbol="TRY"`);
        } catch (pbError) {
            console.log('TRY asset not found for user, creating one...', userId);
            // Fallback: create if not exists
            existing = await pb.collection('assets').create({
                user: userId,
                symbol: 'TRY',
                amount: 0
            });
        }

        const record = await pb.collection('assets').update(existing.id, {
            amount: parseFloat(existing.amount) + parseFloat(amount)
        });

        // Add to transactions history
        await pb.collection('transactions').create({
            user: userId,
            type: 'deposit',
            amount: parseFloat(amount),
            symbol: 'TRY',
            rate: 1,
            total: parseFloat(amount)
        });

        console.log(`✅ Success: ${amount} TRY deposited for user ${userId}`);
        res.json({ status: 'success', asset: record });
    } catch (error) {
        console.error('❌ Deposit error:', error);
        res.status(500).json({ message: error.message || 'Deposit failed' });
    }
});

export default router;
