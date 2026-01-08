import PocketBase from 'pocketbase';

const url = 'http://127.0.0.1:8090';
export const pb = new PocketBase(url);

// Generic error handler
export const getErrorMessage = (error) => {
    if (typeof error === 'string') return error;
    if (error?.data?.message) return error.data.message;
    if (error?.message) return error.message;
    return 'An unexpected error occurred';
};
