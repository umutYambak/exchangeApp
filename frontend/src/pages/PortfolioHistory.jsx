import React, { useState, useMemo, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { getRealPortfolioHistory } from '../services/historyService';
import { translations } from '../utils/translations';
import { formatNumber } from '../utils/format';
import { calculateGlobalStats, getPriceInTry } from '../utils/finance';

const PortfolioHistory = () => {
    const { assets } = useSelector((state) => state.portfolio);
    const { rates } = useSelector((state) => state.rates);
    const { history: transactions } = useSelector((state) => state.transactions);
    const { lang } = useSelector((state) => state.ui);
    const t = translations[lang] || translations.tr;

    const [range, setRange] = useState('1M');
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
    const [showCustom, setShowCustom] = useState(false);

    const {
        totalValue: totalNetWorth,
        totalDeposits,
        lifetimePL,
        activeAssetsCount
    } = calculateGlobalStats(assets || [], transactions || [], rates || {});

    useEffect(() => {
        const loadHistory = async () => {
            if (assets && assets.length > 0) {
                setLoading(true);
                const customDates = showCustom && startDate && endDate ? { start: startDate, end: endDate } : null;
                const historyData = await getRealPortfolioHistory(assets || [], transactions || [], range, customDates);
                setData(historyData || []);
                setLoading(false);
            }
        };
        loadHistory();
    }, [assets, transactions, range, startDate, endDate, showCustom]);

    const ranges = [
        { label: '1W', value: '1W' },
        { label: '1M', value: '1M' },
        { label: '1Y', value: '1Y' },
        { label: '5Y', value: '5Y' },
    ];

    if (totalNetWorth === 0 && assets.length === 0) {
        return (
            <div className="glass" style={{ padding: '40px', margin: '0 20px', textAlign: 'center' }}>
                <h2 className="text-gradient" style={{ marginBottom: '20px' }}>{t.portfolioAnalysis || 'Portfolyo Analizi'}</h2>
                <p style={{ color: 'var(--text-secondary)' }}>
                    {lang === 'tr' ? 'Geçmiş verisi oluşturmak için önce varlık eklemelisiniz.' : 'You need to add assets to generate history data.'}
                </p>
            </div>
        );
    }

    return (
        <div style={{ padding: '0 20px', paddingBottom: '40px' }}>
            {/* Header Section */}
            <div style={{ marginBottom: '32px' }}>
                <h2 className="text-gradient" style={{ fontSize: '1.8rem', fontWeight: '800', marginBottom: '8px' }}>
                    {t.portfolioAnalysis || 'Portfolyo Analizi'}
                </h2>
                <p style={{ color: 'var(--text-secondary)' }}>
                    {t.performance || 'Performans'} verilerinizi ve varlık dağılımınızı inceleyin.
                </p>
            </div>

            {/* Metrics Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '32px' }}>
                <div className="glass" style={{ padding: '24px', borderRadius: '20px' }}>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: '600' }}>{t.totalNetWorth}</span>
                    <div style={{ fontSize: '1.5rem', fontWeight: '800', marginTop: '8px', color: '#fff' }}>
                        {formatNumber(totalNetWorth)} <span style={{ fontSize: '0.9rem', color: 'var(--primary)' }}>TRY</span>
                    </div>
                </div>
                <div className="glass" style={{ padding: '24px', borderRadius: '20px' }}>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: '600' }}>{t.lifetimePL}</span>
                    <div style={{ fontSize: '1.5rem', fontWeight: '800', marginTop: '8px', color: lifetimePL >= 0 ? 'var(--accent)' : 'var(--error)' }}>
                        {lifetimePL >= 0 ? '+' : ''}{formatNumber(lifetimePL)} <span style={{ fontSize: '0.9rem' }}>TRY</span>
                    </div>
                </div>
                <div className="glass" style={{ padding: '24px', borderRadius: '20px' }}>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: '600' }}>{t.totalDeposits}</span>
                    <div style={{ fontSize: '1.5rem', fontWeight: '800', marginTop: '8px', color: '#fff' }}>
                        {formatNumber(totalDeposits)} <span style={{ fontSize: '0.9rem', color: 'var(--primary)' }}>TRY</span>
                    </div>
                </div>
                <div className="glass" style={{ padding: '24px', borderRadius: '20px' }}>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: '600' }}>{t.activeAssets}</span>
                    <div style={{ fontSize: '1.5rem', fontWeight: '800', marginTop: '8px', color: '#fff' }}>
                        {activeAssetsCount}
                    </div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '3fr 1fr', gap: '24px' }}>
                {/* Left Column: Chart & Table */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

                    {/* Performance Chart Card */}
                    <div className="glass" style={{ padding: '24px', borderRadius: '24px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
                            <h3 style={{ fontSize: '1.1rem', fontWeight: '700' }}>{t.performance}</h3>
                            <div style={{ display: 'flex', background: 'rgba(255,255,255,0.05)', borderRadius: '10px', padding: '4px', gap: '4px' }}>
                                {ranges.map(r => (
                                    <button
                                        key={r.value}
                                        onClick={() => {
                                            setRange(r.value);
                                            setShowCustom(false);
                                        }}
                                        style={{
                                            background: (range === r.value && !showCustom) ? 'var(--primary)' : 'transparent',
                                            color: (range === r.value && !showCustom) ? '#fff' : 'var(--text-secondary)',
                                            border: 'none',
                                            padding: '8px 14px',
                                            borderRadius: '8px',
                                            cursor: 'pointer',
                                            fontWeight: '600',
                                            fontSize: '0.8rem',
                                            transition: 'all 0.2s'
                                        }}
                                    >
                                        {r.label}
                                    </button>
                                ))}
                                <button
                                    onClick={() => setShowCustom(!showCustom)}
                                    style={{
                                        background: showCustom ? 'var(--primary)' : 'transparent',
                                        color: showCustom ? '#fff' : 'var(--text-secondary)',
                                        border: 'none',
                                        padding: '8px 14px',
                                        borderRadius: '8px',
                                        cursor: 'pointer',
                                        fontWeight: '600',
                                        fontSize: '0.8rem',
                                        transition: 'all 0.2s'
                                    }}
                                >
                                    {t.custom}
                                </button>
                            </div>
                        </div>

                        {/* Custom Date Selection */}
                        {showCustom && (
                            <div style={{
                                display: 'flex',
                                gap: '16px',
                                alignItems: 'center',
                                marginBottom: '24px',
                                padding: '16px',
                                background: 'rgba(255,255,255,0.02)',
                                borderRadius: '16px',
                                border: '1px solid var(--glass-border)',
                                flexWrap: 'wrap'
                            }}>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                    <label style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>{t.startDate}</label>
                                    <input
                                        type="date"
                                        value={startDate}
                                        onChange={(e) => setStartDate(e.target.value)}
                                        style={{
                                            background: 'rgba(15, 23, 42, 0.6)',
                                            border: '1px solid var(--glass-border)',
                                            borderRadius: '8px',
                                            padding: '8px 12px',
                                            color: '#fff',
                                            outline: 'none',
                                            fontSize: '0.8rem'
                                        }}
                                    />
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                    <label style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>{t.endDate}</label>
                                    <input
                                        type="date"
                                        value={endDate}
                                        onChange={(e) => setEndDate(e.target.value)}
                                        style={{
                                            background: 'rgba(15, 23, 42, 0.6)',
                                            border: '1px solid var(--glass-border)',
                                            borderRadius: '8px',
                                            padding: '8px 12px',
                                            color: '#fff',
                                            outline: 'none',
                                            fontSize: '0.8rem'
                                        }}
                                    />
                                </div>
                            </div>
                        )}

                        <div style={{ height: '360px', width: '100%', position: 'relative' }}>
                            {loading && (
                                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.2)', zIndex: 1, borderRadius: '15px', backdropFilter: 'blur(2px)' }}>
                                    <div className="text-gradient" style={{ fontWeight: 'bold' }}>{lang === 'tr' ? 'Veriler Getiriliyor...' : 'Fetching Data...'}</div>
                                </div>
                            )}
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={data}>
                                    <defs>
                                        <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.4} />
                                            <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                                    <XAxis
                                        dataKey="date"
                                        stroke="var(--text-secondary)"
                                        tick={{ fill: 'var(--text-secondary)', fontSize: 11 }}
                                        axisLine={false}
                                        tickLine={false}
                                        tickFormatter={(val) => {
                                            const d = new Date(val);
                                            return d.toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-US', { day: '2-digit', month: '2-digit' });
                                        }}
                                    />
                                    <YAxis
                                        stroke="var(--text-secondary)"
                                        tick={{ fill: 'var(--text-secondary)', fontSize: 11 }}
                                        axisLine={false}
                                        tickLine={false}
                                        domain={['auto', 'auto']}
                                        tickFormatter={(val) => formatNumber(val, 0)}
                                    />
                                    <Tooltip
                                        contentStyle={{ background: 'rgba(15, 23, 42, 0.9)', border: '1px solid var(--glass-border)', borderRadius: '12px', backdropFilter: 'blur(10px)', boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }}
                                        labelStyle={{ color: 'var(--text-secondary)', marginBottom: '8px', fontWeight: 'bold' }}
                                        itemStyle={{ color: '#fff' }}
                                        formatter={(value) => [`${formatNumber(value, 2)} TRY`, t.profitLossChart]}
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="value"
                                        stroke="var(--primary)"
                                        strokeWidth={4}
                                        fillOpacity={1}
                                        fill="url(#colorValue)"
                                        animationDuration={1500}
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Asset Performance Table */}
                    <div className="glass" style={{ padding: '24px', borderRadius: '24px' }}>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '20px' }}>{t.assets || 'Varlıklar'}</h3>
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                <thead>
                                    <tr style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', borderBottom: '1px solid var(--glass-border)' }}>
                                        <th style={{ padding: '12px 16px' }}>{t.symbol || 'Varlık'}</th>
                                        <th style={{ padding: '12px 16px' }}>{t.amount || 'Miktar'}</th>
                                        <th style={{ padding: '12px 16px' }}>{t.valueLabel || 'Değer'} (TRY)</th>
                                        <th style={{ padding: '12px 16px' }}>{t.allocation || 'Dağılım'}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {assets.filter(a => a.amount > 0).sort((a, b) => {
                                        const valA = a.amount * getPriceInTry(a.symbol, rates);
                                        const valB = b.amount * getPriceInTry(b.symbol, rates);
                                        return valB - valA;
                                    }).map((asset, idx) => {
                                        const currentVal = asset.amount * getPriceInTry(asset.symbol, rates);
                                        const allocation = (currentVal / totalNetWorth) * 100;

                                        return (
                                            <tr key={asset.symbol} style={{ borderBottom: idx === assets.length - 1 ? 'none' : '1px solid rgba(255,255,255,0.03)' }}>
                                                <td style={{ padding: '16px' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                        <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '0.7rem' }}>
                                                            {asset.symbol[0]}
                                                        </div>
                                                        <span style={{ fontWeight: '700' }}>{asset.symbol}</span>
                                                    </div>
                                                </td>
                                                <td style={{ padding: '16px', fontWeight: '500' }}>{formatNumber(asset.amount, asset.symbol === 'TRY' ? 2 : 4)}</td>
                                                <td style={{ padding: '16px', fontWeight: '700' }}>{formatNumber(currentVal, 2)}</td>
                                                <td style={{ padding: '16px' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                        <div style={{ flex: 1, height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
                                                            <div style={{ width: `${allocation}%`, height: '100%', background: 'var(--primary)', boxShadow: '0 0 10px var(--primary)' }}></div>
                                                        </div>
                                                        <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', minWidth: '35px' }}>%{allocation.toFixed(1)}</span>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* Right Column: Timeline */}
                <div className="glass" style={{ padding: '24px', borderRadius: '24px', height: 'fit-content' }}>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '24px' }}>{t.timeline || 'İşlem Zaman Çizelgesi'}</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
                        {transactions.slice(0, 15).map((txn, idx) => (
                            <div key={txn.id} style={{ display: 'flex', gap: '16px', paddingBottom: '20px', position: 'relative' }}>
                                {/* Timeline line */}
                                {idx < transactions.slice(0, 15).length - 1 && (
                                    <div style={{ position: 'absolute', left: '15px', top: '30px', bottom: '0', width: '2px', background: 'rgba(255,255,255,0.05)' }}></div>
                                )}

                                <div style={{
                                    width: '32px',
                                    height: '32px',
                                    borderRadius: '50%',
                                    background: txn.type === 'buy' ? 'rgba(34, 197, 94, 0.1)' : (txn.type === 'deposit' ? 'rgba(99, 102, 241, 0.1)' : 'rgba(239, 68, 68, 0.1)'),
                                    border: `1px solid ${txn.type === 'buy' ? 'rgba(34, 197, 94, 0.2)' : (txn.type === 'deposit' ? 'rgba(99, 102, 241, 0.2)' : 'rgba(239, 68, 68, 0.2)')}`,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '0.9rem',
                                    color: txn.type === 'buy' ? 'var(--accent)' : (txn.type === 'deposit' ? 'var(--primary)' : 'var(--error)'),
                                    zIndex: 1,
                                    flexShrink: 0
                                }}>
                                    {txn.type === 'buy' ? '↑' : (txn.type === 'deposit' ? '+' : '↓')}
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                    <div style={{ fontSize: '0.85rem', fontWeight: '700' }}>
                                        {txn.type === 'buy' ? (lang === 'tr' ? 'Alım' : 'Buy') : (txn.type === 'deposit' ? (lang === 'tr' ? 'Yatırma' : 'Deposit') : (lang === 'tr' ? 'Satış' : 'Sell'))} {txn.symbol}
                                    </div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                        {new Date(txn.created).toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-US', { day: '2-digit', month: 'short' })} • {formatNumber(txn.total || txn.amount, 2)} TRY
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PortfolioHistory;
