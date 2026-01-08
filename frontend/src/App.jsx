import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from './store/slices/authSlice';
import { fetchAssets, initializeBalance } from './store/slices/portfolioSlice';
import { fetchTransactions } from './store/slices/transactionsSlice';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import RatesList from './components/Rates/RatesList';
import TradingView from './components/Trading/TradingView';
import PortfolioChart from './components/Portfolio/PortfolioChart';
import { pb } from './services/pocketbase';
import { translations } from './utils/translations';
import { setLanguage } from './store/slices/uiSlice';
import { getRates } from './store/slices/ratesSlice';

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout/Layout';
import Dashboard from './pages/Dashboard';
import RateHistory from './pages/RateHistory';
import PortfolioHistory from './pages/PortfolioHistory';

const App = () => {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const { lang } = useSelector((state) => state.ui);
  const [isRegister, setIsRegister] = useState(false);
  const dispatch = useDispatch();

  useEffect(() => {
    let isInitialized = false;
    const initData = async () => {
      if (isAuthenticated && user && !isInitialized) {
        isInitialized = true;
        try {
          await dispatch(initializeBalance(user.id)).unwrap();
          dispatch(fetchAssets(user.id));
          dispatch(fetchTransactions(user.id));
        } catch (err) {
          if (err !== 'autocancelled') console.error('Data load error:', err);
        }
      }
    };
    initData();
  }, [isAuthenticated, user, dispatch]);

  // Global rate polling
  useEffect(() => {
    dispatch(getRates());
    const interval = setInterval(() => {
      dispatch(getRates());
    }, 30000);
    return () => clearInterval(interval);
  }, [dispatch]);

  if (!isAuthenticated) {
    return (
      <div style={{ display: 'flex', minHeight: '100vh', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
        <div style={{ position: 'fixed', top: '20px', right: '20px' }}>
          <select
            value={lang}
            onChange={(e) => dispatch(setLanguage(e.target.value))}
            style={{ padding: '8px', borderRadius: '8px', background: 'var(--bg-card)', color: '#fff', border: '1px solid var(--glass-border)' }}
          >
            <option value="tr">TR</option>
            <option value="en">EN</option>
          </select>
        </div>
        {isRegister ? (
          <Register onSwitch={() => setIsRegister(false)} />
        ) : (
          <Login onSwitch={() => setIsRegister(true)} />
        )}
      </div>
    );
  }

  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/history/rates" element={<RateHistory />} />
          <Route path="/history/portfolio" element={<PortfolioHistory />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </Router>
  );
};

export default App;
