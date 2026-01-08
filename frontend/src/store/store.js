import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import ratesReducer from './slices/ratesSlice';
import portfolioReducer from './slices/portfolioSlice';
import transactionsReducer from './slices/transactionsSlice';
import uiReducer from './slices/uiSlice';

export const store = configureStore({
    reducer: {
        auth: authReducer,
        rates: ratesReducer,
        portfolio: portfolioReducer,
        transactions: transactionsReducer,
        ui: uiReducer,
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: false,
        }),
});
