import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import PocketBase from 'pocketbase';
import authRoutes from './routes/auth.js';
import tradeRoutes from './routes/trade.js';
import portfolioRoutes from './routes/portfolio.js';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// PocketBase initialization
const pb = new PocketBase('http://127.0.0.1:8090');

// Authenticate as Admin for backend operations
const authenticateBackend = async () => {
    try {
        await pb.collection('_superusers').authWithPassword('admin@exchange.local', 'AdminPassword123!');
        console.log('✅ Backend authenticated as Admin');
    } catch (err) {
        console.error('❌ Backend auth failed:', err.message);
    }
};
authenticateBackend();

// Make pb available to routes
app.use((req, res, next) => {
    req.pb = pb;
    next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/trade', tradeRoutes);
app.use('/api/portfolio', portfolioRoutes);

// Health check
app.get('/', (req, res) => {
    res.json({ status: 'ok', message: 'Exchange Backend API' });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
