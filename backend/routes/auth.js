import express from 'express';
const router = express.Router();

// Helper to get PB instance
const getPb = (req) => req.pb;

// Login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const pb = getPb(req);

        const authData = await pb.collection('users').authWithPassword(email, password);
        res.json({
            token: authData.token,
            user: authData.record
        });
    } catch (error) {
        res.status(401).json({ message: error.message || 'Login failed' });
    }
});

// Register
router.post('/register', async (req, res) => {
    try {
        const userData = req.body;
        const pb = getPb(req);

        // 1. Create user
        const newUser = await pb.collection('users').create(userData);

        // 1.1 Create Initial Assets (10,000 TRY)
        try {
            await pb.collection('assets').create({
                user: newUser.id,
                symbol: 'TRY',
                amount: 10000
            });
            console.log(`✅ Initial assets created for user ${newUser.id}`);
        } catch (assetError) {
            console.error('❌ Failed to create initial assets:', assetError);
            // Don't block registration if asset creation fails, but log it
        }

        // 2. Auto login
        const authData = await pb.collection('users').authWithPassword(userData.email, userData.password);

        res.json({
            token: authData.token,
            user: authData.record
        });
    } catch (error) {
        res.status(400).json({
            message: error.message || 'Registration failed',
            data: error.data?.data || error.data
        });
    }
});

export default router;
