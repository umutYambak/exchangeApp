import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { fetchExchangeRates } from '../../services/exchangeRate';

export const getRates = createAsyncThunk(
    'rates/getRates',
    async (_, { rejectWithValue }) => {
        try {
            const rates = await fetchExchangeRates();
            return rates;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

const initialState = {
    rates: {},
    baseCurrency: 'TRY',
    loading: false,
    error: null,
    lastUpdated: null,
};

const ratesSlice = createSlice({
    name: 'rates',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(getRates.pending, (state) => {
                state.loading = true;
            })
            .addCase(getRates.fulfilled, (state, action) => {
                state.loading = false;
                state.rates = action.payload;
                state.lastUpdated = new Date().toISOString();
            })
            .addCase(getRates.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export default ratesSlice.reducer;
