import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { pb } from '../../services/pocketbase';
import api from '../../services/api';

export const fetchAssets = createAsyncThunk(
    'portfolio/fetchAssets',
    async (userId, { rejectWithValue }) => {
        try {
            const records = await pb.collection('assets').getFullList({
                filter: `user = "${userId}"`,
            });
            return records;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

export const initializeBalance = createAsyncThunk(
    'portfolio/initializeBalance',
    async (userId, { dispatch, rejectWithValue }) => {
        try {
            console.log('Bakiye kontrol ediliyor... Kullanıcı ID:', userId);

            // Check if TRY asset already exists
            const existing = await pb.collection('assets').getFullList({
                filter: `user = "${userId}" && symbol = "TRY"`,
            });

            if (existing.length === 0) {
                console.log('TRY bakiyesi bulunamadı, 10.000 TRY oluşturuluyor...');
                const response = await api.post('/portfolio/init', { userId });
                const record = response.data.asset;

                console.log('✅ Başlangıç bakiyesi oluşturuldu/getirildi:', record.id);
                dispatch(fetchAssets(userId));
                return record;
            } else {
                console.log('Mevcut bakiye bulundu:', existing[0].amount, 'TRY');
                return existing[0];
            }
        } catch (error) {
            if (!error.isAbort) {
                console.error('Bakiye ilklendirme hatası:', error.message);
            }
            return rejectWithValue(error.message);
        }
    }
);

export const deposit = createAsyncThunk(
    'portfolio/deposit',
    async ({ userId, amount }, { dispatch, rejectWithValue }) => {
        try {
            const response = await api.post('/portfolio/deposit', { userId, amount });
            dispatch(fetchAssets(userId));
            // Also refresh transactions since we add a record there
            const { fetchTransactions } = await import('./transactionsSlice');
            dispatch(fetchTransactions(userId));
            return response.data.asset;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

const initialState = {
    assets: [],
    loading: false,
    error: null,
};

const portfolioSlice = createSlice({
    name: 'portfolio',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchAssets.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchAssets.fulfilled, (state, action) => {
                state.loading = false;
                state.assets = action.payload;
            })
            .addCase(fetchAssets.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(initializeBalance.fulfilled, (state, action) => {
                const index = state.assets.findIndex(a => a.id === action.payload.id);
                if (index !== -1) {
                    state.assets[index] = action.payload;
                } else {
                    state.assets.push(action.payload);
                }
            })
            .addCase(deposit.pending, (state) => {
                state.loading = true;
            })
            .addCase(deposit.fulfilled, (state, action) => {
                state.loading = false;
                const index = state.assets.findIndex(a => a.id === action.payload.id);
                if (index !== -1) {
                    state.assets[index] = action.payload;
                } else {
                    state.assets.push(action.payload);
                }
            })
            .addCase(deposit.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export default portfolioSlice.reducer;
