import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { getRealRateHistory } from '../services/historyService';
import { translations } from '../utils/translations';
import { formatNumber } from '../utils/format';
import { MAJOR_CURRENCIES } from '../constants/config';

const RateHistory = () => {
    const { lang } = useSelector((state) => state.ui);
    const t = translations[lang];

    const [selectedCurrency, setSelectedCurrency] = useState('USD');
    const [range, setRange] = useState('1M');
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
    const [showCustom, setShowCustom] = useState(false);

    const ranges = [
        { label: '1W', value: '1W' },
        { label: '1M', value: '1M' },
        { label: '1Y', value: '1Y' },
        { label: '5Y', value: '5Y' },
    ];

    React.useEffect(() => {
        const loadHistory = async () => {
            setLoading(true);
            const customDates = showCustom && startDate && endDate ? { start: startDate, end: endDate } : null;
            const history = await getRealRateHistory(selectedCurrency, range, customDates);
            setData(history);
            setLoading(false);
        };
        loadHistory();
    }, [selectedCurrency, range, startDate, endDate, showCustom]);

    return (
        <div className="glass" style={{ padding: '30px', margin: '0 20px', minHeight: '500px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                <div>
                    <h2 className="text-gradient" style={{ marginBottom: '10px' }}>{t.markets} {t.history}</h2>
                    <p style={{ color: 'var(--text-secondary)' }}>
                        {selectedCurrency}/TRY - {range}
                    </p>
                </div>

                <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                    {/* Currency Selector */}
                    <select
                        value={selectedCurrency}
                        onChange={(e) => setSelectedCurrency(e.target.value)}
                        style={{
                            padding: '10px 16px',
                            borderRadius: '8px',
                            background: 'rgba(255,255,255,0.05)',
                            color: '#fff',
                            border: '1px solid var(--glass-border)',
                            outline: 'none',
                            cursor: 'pointer',
                            fontWeight: 'bold'
                        }}
                    >
                        {MAJOR_CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>

                    {/* Range Buttons */}
                    <div style={{ display: 'flex', background: 'rgba(255,255,255,0.05)', borderRadius: '8px', padding: '4px', gap: '4px' }}>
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
                                    padding: '8px 16px',
                                    borderRadius: '6px',
                                    cursor: 'pointer',
                                    fontWeight: '600',
                                    transition: 'all 0.2s',
                                    fontSize: '0.8rem'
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
                                padding: '8px 16px',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                fontWeight: '600',
                                transition: 'all 0.2s',
                                fontSize: '0.8rem'
                            }}
                        >
                            {t.custom}
                        </button>
                    </div>
                </div>
            </div>

            {/* Custom Date Selection */}
            {showCustom && (
                <div style={{
                    display: 'flex',
                    gap: '20px',
                    alignItems: 'center',
                    marginBottom: '20px',
                    padding: '16px',
                    background: 'rgba(255,255,255,0.02)',
                    borderRadius: '12px',
                    border: '1px solid var(--glass-border)'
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
                                outline: 'none'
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
                                outline: 'none'
                            }}
                        />
                    </div>
                    <button
                        className="btn btn-primary"
                        style={{ marginTop: '20px', padding: '8px 20px', fontSize: '0.8rem' }}
                        onClick={() => {
                            // Validation could go here
                        }}
                    >
                        {t.apply}
                    </button>
                </div>
            )}

            <div style={{ height: '400px', width: '100%', position: 'relative' }}>
                {loading && (
                    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.3)', zIndex: 1, borderRadius: '15px' }}>
                        <div className="text-gradient" style={{ fontWeight: 'bold' }}>{lang === 'tr' ? 'Veriler Yükleniyor...' : 'Loading Data...'}</div>
                    </div>
                )}
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                        <XAxis
                            dataKey="date"
                            stroke="var(--text-secondary)"
                            tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
                            tickFormatter={(val) => {
                                const d = new Date(val);
                                return d.toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-US', { day: '2-digit', month: '2-digit' });
                            }}
                        />
                        <YAxis
                            stroke="var(--text-secondary)"
                            tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
                            domain={['auto', 'auto']}
                            tickFormatter={(val) => formatNumber(val, 2)}
                        />
                        <Tooltip
                            contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--glass-border)', borderRadius: '8px' }}
                            labelStyle={{ color: 'var(--text-secondary)' }}
                            formatter={(val) => [formatNumber(val, 4) + ' TRY', t.priceLabel || 'Fiyat']}
                        />
                        <Line
                            type="monotone"
                            dataKey="value"
                            stroke="var(--primary)"
                            strokeWidth={3}
                            dot={false}
                            activeDot={{ r: 6, fill: 'var(--primary)', stroke: '#fff' }}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default RateHistory;
