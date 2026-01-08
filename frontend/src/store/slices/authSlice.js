import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { pb } from '../../services/pocketbase';
import api from '../../services/api';

export const login = createAsyncThunk(
    'auth/login',
    async ({ email, password }, { rejectWithValue }) => {
        try {
            const response = await api.post('/auth/login', { email, password });
            // Manually save to PB authStore to keep other parts of app working (like subscriptions/reads)
            pb.authStore.save(response.data.token, response.data.user);
            return { user: response.data.user, token: response.data.token };
        } catch (error) {
            const message = error.response?.data?.message || error.message || 'Giriş başarısız';
            return rejectWithValue(message);
        }
    }
);

export const register = createAsyncThunk(
    'auth/register',
    async (userData, { rejectWithValue }) => {
        try {
            const response = await api.post('/auth/register', userData);
            // Manually save to PB authStore
            pb.authStore.save(response.data.token, response.data.user);
            return { user: response.data.user, token: response.data.token };
        } catch (error) {
            let message = error.message;
            if (error.response?.data) {
                const data = error.response.data;
                message = data.message || message;
                if (data.data) {
                    const details = Object.entries(data.data)
                        .map(([field, info]) => `${field}: ${info.message}`)
                        .join(', ');
                    message = `${message} (${details})`;
                }
            }
            return rejectWithValue(message);
        }
    }
);

const initialState = {
    user: pb.authStore.model,
    token: pb.authStore.token,
    isAuthenticated: pb.authStore.isValid,
    loading: false,
    error: null,
};

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        logout: (state) => {
            pb.authStore.clear();
            state.user = null;
            state.token = null;
            state.isAuthenticated = false;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(login.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(login.fulfilled, (state, action) => {
                state.loading = false;
                state.user = action.payload.user;
                state.token = action.payload.token;
                state.isAuthenticated = true;
            })
            .addCase(login.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(register.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(register.fulfilled, (state, action) => {
                state.loading = false;
                state.user = action.payload.user;
                state.token = action.payload.token;
                state.isAuthenticated = true;
            })
            .addCase(register.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;
