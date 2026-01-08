import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { pb } from '../../services/pocketbase';

export const fetchTransactions = createAsyncThunk(
    'transactions/fetchTransactions',
    async (userId, { rejectWithValue }) => {
        try {
            const records = await pb.collection('transactions').getFullList({
                filter: `user = "${userId}"`,
                sort: '-created',
            });
            return records;
        } catch (error) {
            if (error.isAbort) return rejectWithValue('autocancelled');
            return rejectWithValue(error.message);
        }
    }
);

const initialState = {
    history: [],
    loading: false,
    error: null,
};

const transactionsSlice = createSlice({
    name: 'transactions',
    initialState,
    reducers: {
        addTransaction: (state, action) => {
            state.history.unshift(action.payload);
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchTransactions.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchTransactions.fulfilled, (state, action) => {
                state.loading = false;
                state.history = action.payload;
            })
            .addCase(fetchTransactions.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export const { addTransaction } = transactionsSlice.actions;
export default transactionsSlice.reducer;
