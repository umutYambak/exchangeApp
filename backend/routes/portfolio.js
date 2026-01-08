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
            return res.json({ status: 'created', asset: record });
        } else {
            return res.json({ status: 'exists', asset: existing[0] });
        }

    } catch (error) {
        console.error('Portfolio init error:', error);
        res.status(500).json({ message: error.message });
    }
});

export default router;
