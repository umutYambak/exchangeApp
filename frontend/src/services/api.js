import axios from 'axios';

const API_URL = 'http://localhost:3000/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add token to requests
api.interceptors.request.use((config) => {
    // We can get the token from localStorage or where PB stores it
    // For now, let's assume we pass it manually or PB SDK handles it if we kept PB valid
    // But since we are decoupling, we might need to manage token storage manually if we drop PB SDK completely for Auth
    // HOWEVER, the plan says "Refactor authSlice".
    // Let's grab it from localStorage if available
    const pocketbase_auth = localStorage.getItem('pocketbase_auth');
    if (pocketbase_auth) {
        const { token } = JSON.parse(pocketbase_auth);
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
    }
    return config;
});

export default api;
