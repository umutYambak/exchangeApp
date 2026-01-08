import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { getRealRateHistory } from '../services/historyService';
import { translations } from '../utils/translations';

const RateHistory = () => {
    const { lang } = useSelector((state) => state.ui);
    const t = translations[lang];

    const [selectedCurrency, setSelectedCurrency] = useState('USD');
    const [range, setRange] = useState('1M');
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(false);

    const currencies = ['USD', 'EUR', 'GBP', 'CHF', 'JPY', 'CAD', 'AUD', 'CNY', 'RUB'];
    const ranges = [
        { label: '1W', value: '1W' },
        { label: '1M', value: '1M' },
        { label: '1Y', value: '1Y' },
        { label: '5Y', value: '5Y' },
    ];

    React.useEffect(() => {
        const loadHistory = async () => {
            setLoading(true);
            const history = await getRealRateHistory(selectedCurrency, range);
            setData(history);
            setLoading(false);
        };
        loadHistory();
    }, [selectedCurrency, range]);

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
                        {currencies.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>

                    {/* Range Buttons */}
                    <div style={{ display: 'flex', background: 'rgba(255,255,255,0.05)', borderRadius: '8px', padding: '4px' }}>
                        {ranges.map(r => (
                            <button
                                key={r.value}
                                onClick={() => setRange(r.value)}
                                style={{
                                    background: range === r.value ? 'var(--primary)' : 'transparent',
                                    color: range === r.value ? '#fff' : 'var(--text-secondary)',
                                    border: 'none',
                                    padding: '8px 16px',
                                    borderRadius: '6px',
                                    cursor: 'pointer',
                                    fontWeight: '600',
                                    transition: 'all 0.2s'
                                }}
                            >
                                {r.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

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
                            tickFormatter={(val) => val.toFixed(2)}
                        />
                        <Tooltip
                            contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--glass-border)', borderRadius: '8px' }}
                            labelStyle={{ color: 'var(--text-secondary)' }}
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
