import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getRates } from '../store/slices/ratesSlice';
import { fetchAssets } from '../store/slices/portfolioSlice';
import { fetchTransactions } from '../store/slices/transactionsSlice';
import { translations } from '../utils/translations';
import PortfolioChart from '../components/Portfolio/PortfolioChart';
import TradingView from '../components/Trading/TradingView';
import RatesList from '../components/Rates/RatesList';

const Dashboard = () => {
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.auth);
    const { assets } = useSelector((state) => state.portfolio);
    const { history } = useSelector((state) => state.transactions);
    const stateRates = useSelector((state) => state.rates);
    const { rates } = stateRates;
    const { lang } = useSelector((state) => state.ui);
    const t = translations[lang];

    useEffect(() => {
        if (user) {
            dispatch(fetchAssets(user.id));
            dispatch(fetchTransactions(user.id));
        }
    }, [dispatch, user]);

    useEffect(() => {
        dispatch(getRates());
        const interval = setInterval(() => dispatch(getRates()), 5000);
        return () => clearInterval(interval);
    }, [dispatch]);

    const calculateTotalNetWorth = () => {
        return assets.reduce((total, asset) => {
            const rate = rates[asset.symbol] ? (1 / rates[asset.symbol]) : 0;
            return total + (asset.amount * (asset.symbol === 'TRY' ? 1 : rate));
        }, 0);
    };

    const totalNetWorth = calculateTotalNetWorth();

    const calculateStats = () => {
        let totalPL = 0;
        let activeAssetsCount = assets.filter(a => a.amount > 0.0001 && a.symbol !== 'TRY').length;

        assets.forEach(asset => {
            if (asset.symbol !== 'TRY') {
                const rate = rates[asset.symbol] ? (1 / rates[asset.symbol]) : 0;
                const currentPrice = rate;
                const assetTxns = (history || []).filter(txn => txn.symbol === asset.symbol);
                const totalSpent = assetTxns.filter(t => t.type === 'buy').reduce((sum, t) => sum + (parseFloat(t.total) || (parseFloat(t.amount) * parseFloat(t.rate)) || 0), 0);
                const totalReceived = assetTxns.filter(t => t.type === 'sell').reduce((sum, t) => sum + (parseFloat(t.total) || (parseFloat(t.amount) * parseFloat(t.rate)) || 0), 0);
                totalPL += (asset.amount * currentPrice) + totalReceived - totalSpent;
            }
        });

        return { totalPL, activeAssetsCount };
    };

    const { totalPL, activeAssetsCount } = calculateStats();

    return (
        <div className="container">
            <header style={{ marginBottom: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '20px', flexWrap: 'wrap' }}>
                <div>
                    <h2 className="text-gradient" style={{ fontSize: '2rem', marginBottom: '8px' }}>{t.welcome}, {user?.username}</h2>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Piyasa hareketlerini ve portföy durumunuzu anlık takip edin.</p>
                </div>

                <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                    <div className="glass" style={{ padding: '16px 24px', minWidth: '200px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: '600', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>{t.totalBalance}</span>
                        <div style={{ fontSize: '1.4rem', fontWeight: '800', color: 'var(--primary)' }}>
                            {totalNetWorth.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} <span style={{ fontSize: '0.8rem' }}>TRY</span>
                        </div>
                    </div>

                    <div className="glass" style={{ padding: '16px 24px', minWidth: '180px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: '600', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>{t.profitLoss}</span>
                        <div style={{ fontSize: '1.4rem', fontWeight: '800', color: totalPL >= 0 ? 'var(--accent)' : 'var(--error)' }}>
                            {totalPL >= 0 ? '+' : ''}{totalPL.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} <span style={{ fontSize: '0.8rem' }}>TRY</span>
                        </div>
                    </div>

                    <div className="glass" style={{ padding: '16px 24px', minWidth: '140px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: '600', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>{t.activeAssets}</span>
                        <div style={{ fontSize: '1.4rem', fontWeight: '800', color: '#fff' }}>
                            {activeAssetsCount}
                        </div>
                    </div>
                </div>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(280px, 1fr) 2fr minmax(320px, 1fr)', gap: '24px', alignItems: 'start' }}>
                {/* Left Column: Live Markets */}
                <aside style={{ height: 'calc(100vh - 250px)', position: 'sticky', top: '24px' }}>
                    <RatesList />
                </aside>

                {/* Center Column: Analysis & Assets */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    <div className="glass" style={{ padding: '24px' }}>
                        <h3 className="text-gradient" style={{ marginBottom: '20px' }}>{t.portfolioAnalysis}</h3>
                        <div style={{ height: '300px' }}>
                            <PortfolioChart />
                        </div>
                    </div>

                    <div className="glass" style={{ padding: '24px' }}>
                        <h3 className="text-gradient" style={{ marginBottom: '20px' }}>{t.myAssets}</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            {assets
                                .filter(asset => asset.amount > 0.0001)
                                .map(asset => {
                                    const rate = rates[asset.symbol] ? (1 / rates[asset.symbol]) : 0;
                                    const prevRate = (stateRates.prevRates && stateRates.prevRates[asset.symbol]) ? (1 / stateRates.prevRates[asset.symbol]) : rate;
                                    const currentPrice = rate;
                                    const currentTotalVal = asset.amount * currentPrice;
                                    const flashClass = currentPrice > prevRate ? 'flash-up' : currentPrice < prevRate ? 'flash-down' : '';

                                    let avgCost = 0;
                                    let profitLoss = 0;
                                    let plPercentage = 0;

                                    if (asset.symbol !== 'TRY') {
                                        const assetTxns = (history || []).filter(txn => txn.symbol === asset.symbol);

                                        const totalSpent = assetTxns
                                            .filter(t => t.type === 'buy')
                                            .reduce((sum, t) => sum + (parseFloat(t.total) || (parseFloat(t.amount) * parseFloat(t.rate)) || 0), 0);

                                        const totalReceived = assetTxns
                                            .filter(t => t.type === 'sell')
                                            .reduce((sum, t) => sum + (parseFloat(t.total) || (parseFloat(t.amount) * parseFloat(t.rate)) || 0), 0);

                                        const totalBoughtAmount = assetTxns
                                            .filter(t => t.type === 'buy')
                                            .reduce((sum, t) => sum + (parseFloat(t.amount) || 0), 0);

                                        avgCost = totalBoughtAmount > 0 ? totalSpent / totalBoughtAmount : 0;

                                        // Total P/L = (Current Amount * Current Price) + Total Sells - Total Buys
                                        profitLoss = (asset.amount * currentPrice) + totalReceived - totalSpent;

                                        // Use Total Spent as basis for percentage if it's there, otherwise use cost basis
                                        const costBasis = asset.amount * avgCost;
                                        plPercentage = costBasis > 0 ? (profitLoss / costBasis) * 100 : 0;
                                    }

                                    return (
                                        <div key={asset.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: '1.2', minWidth: 0 }}>
                                                <div style={{ width: '32px', height: '32px', background: 'var(--bg-dark)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 'bold', color: 'var(--primary)', flexShrink: 0 }}>{asset.symbol[0]}</div>
                                                <div style={{ overflow: 'hidden' }}>
                                                    <div style={{ fontWeight: '600' }}>{asset.symbol}</div>
                                                    {asset.symbol !== 'TRY' && avgCost > 0 && (
                                                        <div style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                                                            {t.avgCost}: {avgCost.toFixed(2)}
                                                            <span style={{ margin: '0 4px' }}>|</span>
                                                            <span key={`price-${currentPrice}`} className={flashClass}>{currentPrice.toFixed(2)}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            {asset.symbol !== 'TRY' && (
                                                <div style={{ flex: '1', textAlign: 'center', padding: '0 8px' }}>
                                                    <div style={{
                                                        fontSize: '0.85rem',
                                                        fontWeight: 'bold',
                                                        color: profitLoss >= 0 ? '#10b981' : '#f43f5e'
                                                    }}>
                                                        {profitLoss >= 0 ? '+' : ''}{profitLoss.toFixed(2)} TRY
                                                    </div>
                                                    <div style={{
                                                        fontSize: '0.7rem',
                                                        color: profitLoss >= 0 ? '#10b981' : '#f43f5e',
                                                        opacity: 1,
                                                        fontWeight: '600'
                                                    }}>
                                                        {profitLoss >= 0 ? '+' : ''}{plPercentage.toFixed(2)}%
                                                    </div>
                                                </div>
                                            )}

                                            <div style={{ textAlign: 'right', flex: '1' }}>
                                                <div style={{ fontWeight: '700' }}>{asset.amount.toLocaleString('tr-TR', { minimumFractionDigits: asset.symbol === 'TRY' ? 2 : 4 })}</div>
                                                <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>
                                                    {asset.symbol !== 'TRY' ? (
                                                        <span key={`val-${currentTotalVal}`} className={flashClass}>
                                                            {currentTotalVal.toFixed(2)} TRY
                                                        </span>
                                                    ) : t.cash}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            {assets.filter(a => a.amount > 0.0001).length === 0 && <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '20px' }}>{t.noAssets}</p>}
                        </div>
                    </div>
                </div>

                {/* Right Column: Actions & History */}
                <aside style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    <TradingView />
                    <div className="glass" style={{ padding: '24px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h3 className="text-gradient" style={{ fontSize: '1.1rem' }}>{t.recentTransactions}</h3>
                            <span style={{ fontSize: '0.7rem', color: 'var(--primary)', cursor: 'pointer' }}>{t.all}</span>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {history.slice(0, 4).map(txn => {
                                const txnTotal = parseFloat(txn.total) || (parseFloat(txn.amount) * parseFloat(txn.rate)) || 0;
                                return (
                                    <div key={txn.id} style={{ paddingBottom: '12px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                                            <span style={{ fontWeight: '600', fontSize: '0.85rem', color: txn.type === 'buy' ? 'var(--accent)' : 'var(--error)' }}>
                                                {txn.type === 'buy' ? t.buy.toUpperCase() : t.sell.toUpperCase()} {txn.symbol}
                                            </span>
                                            <span style={{ fontSize: '0.85rem', fontWeight: '700' }}>{txn.amount}</span>
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-secondary)' }}>
                                            <span>{new Date(txn.created).toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-US')}</span>
                                            <span>{txnTotal.toFixed(2)} TRY</span>
                                        </div>
                                    </div>
                                );
                            })}
                            {history.length === 0 && <p style={{ color: 'var(--text-secondary)', textAlign: 'center', fontSize: '0.8rem' }}>{t.noTransactions}</p>}
                        </div>
                    </div>
                </aside>
            </div>
        </div>
    );
};

export default Dashboard;
