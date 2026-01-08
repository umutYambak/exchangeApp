import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchAssets } from '../store/slices/portfolioSlice';
import { fetchTransactions } from '../store/slices/transactionsSlice';
import { pb } from '../services/pocketbase';
import { translations } from '../utils/translations';
import RatesList from '../components/Rates/RatesList';
import TradingView from '../components/Trading/TradingView';
import PortfolioChart from '../components/Portfolio/PortfolioChart';

const Dashboard = () => {
    const { user } = useSelector((state) => state.auth);
    const { assets } = useSelector((state) => state.portfolio);
    const { history } = useSelector((state) => state.transactions);
    const { rates } = useSelector((state) => state.rates);
    const { lang } = useSelector((state) => state.ui);
    const dispatch = useDispatch();

    const t = translations[lang];

    const [showDepositModal, setShowDepositModal] = useState(false);
    const [depositAmount, setDepositAmount] = useState('');

    const tryAsset = assets.find(a => a.symbol === 'TRY');

    const handleDepositSubmit = async (e) => {
        e.preventDefault();
        const numAmount = parseFloat(depositAmount);

        if (isNaN(numAmount) || numAmount <= 0) {
            alert(lang === 'tr' ? "Geçerli bir tutar giriniz." : "Please enter a valid amount.");
            return;
        }

        try {
            if (!tryAsset) throw new Error("TRY account not found.");

            await pb.collection('assets').update(tryAsset.id, {
                amount: tryAsset.amount + numAmount
            });

            await pb.collection('transactions').create({
                user: user.id,
                type: 'buy',
                symbol: 'TRY',
                amount: numAmount,
                rate: 1,
                total: numAmount,
                note: t.depositNote
            });

            dispatch(fetchAssets(user.id));
            dispatch(fetchTransactions(user.id)); // Assuming this is imported or available via slice
            setDepositAmount('');
            setShowDepositModal(false);
            alert(t.successDeposit);
        } catch (error) {
            console.error('Deposit error:', error);
            alert('Error: ' + error.message);
        }
    };

    // Calculate total net worth in TRY with memoization for efficiency
    const totalNetWorth = React.useMemo(() => {
        return assets.reduce((total, asset) => {
            if (asset.symbol === 'TRY') return total + asset.amount;
            const rate = rates[asset.symbol] ? (1 / rates[asset.symbol]) : 0;
            return total + (asset.amount * rate);
        }, 0);
    }, [assets, rates]);

    return (
        <>
            {/* Deposit Modal */}
            {showDepositModal && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
                    <div className="glass" style={{ padding: '30px', maxWidth: '400px', width: '100%', boxShadow: '0 20px 50px rgba(0,0,0,0.5)' }}>
                        <h2 className="text-gradient" style={{ marginBottom: '10px' }}>{t.depositTitle}</h2>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '24px' }}>{t.depositDesc}</p>

                        <form onSubmit={handleDepositSubmit}>
                            <div className="input-group">
                                <label>{t.amountLabel} (TRY)</label>
                                <input
                                    type="number"
                                    value={depositAmount}
                                    onChange={(e) => setDepositAmount(e.target.value)}
                                    placeholder="0.00"
                                    autoFocus
                                    required
                                />
                            </div>

                            <div style={{ display: 'flex', gap: '12px', marginTop: '30px' }}>
                                <button type="button" onClick={() => setShowDepositModal(false)} className="btn btn-secondary" style={{ flex: 1 }}>
                                    {t.cancel}
                                </button>
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                                    {t.confirm}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Main Content */}
            <div style={{ padding: '0 20px 40px' }}> {/* Removed max-width/margin as it will be in layout */}
                {/* Header Summary */}
                <div className="glass" style={{ padding: '24px', marginBottom: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <h1 className="text-gradient" style={{ fontSize: '2rem', marginBottom: '4px' }}>{t.welcome}, {user?.name || 'Yatırımcı'}!</h1>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Varlıklarını yönetmeye ve kâr etmeye hemen başla.</p>
                    </div>
                    <div style={{ textAlign: 'right', borderLeft: '2px solid var(--glass-border)', paddingLeft: '30px' }}>
                        <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', display: 'block', marginBottom: '4px' }}>{t.totalNetWorth}</span>
                        <h2 style={{ fontSize: '2.2rem', fontWeight: '800', margin: 0 }}>{totalNetWorth.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} <span style={{ fontSize: '1rem', fontWeight: '400', opacity: 0.7 }}>TRY</span></h2>

                        {/* New Deposit Button in Header for Quick Access */}
                        <button
                            onClick={() => setShowDepositModal(true)}
                            style={{
                                marginTop: '10px',
                                background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                                border: 'none',
                                color: 'white',
                                borderRadius: '6px',
                                padding: '8px 16px',
                                cursor: 'pointer',
                                fontSize: '0.9rem',
                                fontWeight: 'bold',
                                boxShadow: '0 0 15px rgba(99, 102, 241, 0.3)',
                                transition: 'all 0.2s',
                                width: '100%'
                            }}
                        >
                            {t.addBalance}
                        </button>
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr 350px', gap: '24px', alignItems: 'start' }}>

                    {/* Column 1: Markets */}
                    <aside style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                        <RatesList />
                    </aside>

                    {/* Column 2: Portfolio Analysis */}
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
                                {assets.map(asset => (
                                    <div key={asset.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <div style={{ width: '32px', height: '32px', background: 'var(--bg-dark)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 'bold', color: 'var(--primary)' }}>{asset.symbol[0]}</div>
                                            <span style={{ fontWeight: '600' }}>{asset.symbol}</span>
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                            <div style={{ fontWeight: '700' }}>{asset.amount.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</div>
                                            <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>
                                                {asset.symbol !== 'TRY' ? `${((asset.amount * (rates[asset.symbol] ? (1 / rates[asset.symbol]) : 0))).toFixed(2)} TRY` : t.cash}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                {assets.length === 0 && <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '20px' }}>{t.noAssets}</p>}
                            </div>
                        </div>
                    </div>

                    {/* Column 3: Actions & History */}
                    <aside style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                        <TradingView />

                        <div className="glass" style={{ padding: '24px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                                <h3 className="text-gradient" style={{ fontSize: '1.1rem' }}>{t.recentTransactions}</h3>
                                <span style={{ fontSize: '0.7rem', color: 'var(--primary)', cursor: 'pointer' }}>{t.all}</span>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                {history.slice(0, 4).map(txn => (
                                    <div key={txn.id} style={{ paddingBottom: '12px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                                            <span style={{ fontWeight: '600', fontSize: '0.85rem', color: txn.type === 'buy' ? 'var(--accent)' : 'var(--error)' }}>
                                                {txn.type === 'buy' ? t.buy.toUpperCase() : t.sell.toUpperCase()} {txn.symbol}
                                            </span>
                                            <span style={{ fontSize: '0.85rem', fontWeight: '700' }}>{txn.amount}</span>
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-secondary)' }}>
                                            <span>{new Date(txn.created).toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-US')}</span>
                                            <span>{txn.total?.toFixed(2) || '0.00'} TRY</span>
                                        </div>
                                    </div>
                                ))}
                                {history.length === 0 && <p style={{ color: 'var(--text-secondary)', textAlign: 'center', fontSize: '0.8rem' }}>{t.noTransactions}</p>}
                            </div>
                        </div>
                    </aside>

                </div>
            </div>
        </>
    );
};

export default Dashboard;
