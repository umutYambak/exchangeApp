import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    lang: localStorage.getItem('lang') || 'tr'
};

const uiSlice = createSlice({
    name: 'ui',
    initialState,
    reducers: {
        setLanguage: (state, action) => {
            state.lang = action.payload;
            localStorage.setItem('lang', action.payload);
        }
    }
});

export const { setLanguage } = uiSlice.actions;
export default uiSlice.reducer;
