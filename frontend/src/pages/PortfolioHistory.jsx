import React, { useState, useMemo, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { getRealPortfolioHistory } from '../services/historyService';
import { translations } from '../utils/translations';

const PortfolioHistory = () => {
    const { assets } = useSelector((state) => state.portfolio);
    const { rates } = useSelector((state) => state.rates);
    const { lang } = useSelector((state) => state.ui);
    const t = translations[lang];

    const [range, setRange] = useState('1M');
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(false);

    // Calculate current total net worth in TRY
    const totalNetWorth = useMemo(() => {
        return assets.reduce((total, asset) => {
            if (asset.symbol === 'TRY') return total + asset.amount;
            const rate = rates[asset.symbol] ? (1 / rates[asset.symbol]) : 0;
            return total + (asset.amount * rate);
        }, 0);
    }, [assets, rates]);

    useEffect(() => {
        const loadHistory = async () => {
            if (assets.length > 0) {
                setLoading(true);
                const history = await getRealPortfolioHistory(assets, range);
                setData(history);
                setLoading(false);
            }
        };
        loadHistory();
    }, [assets, range]);

    const ranges = [
        { label: '1W', value: '1W' },
        { label: '1M', value: '1M' },
        { label: '1Y', value: '1Y' },
        { label: '5Y', value: '5Y' },
    ];

    if (totalNetWorth === 0) {
        return (
            <div className="glass" style={{ padding: '40px', margin: '0 20px', textAlign: 'center' }}>
                <h2 className="text-gradient" style={{ marginBottom: '20px' }}>{t.portfolioAnalysis || 'Portfolyo Geçmişi'}</h2>
                <p style={{ color: 'var(--text-secondary)' }}>
                    {lang === 'tr' ? 'Geçmiş verisi oluşturmak için önce varlık eklemelisiniz.' : 'You need to add assets to generate history data.'}
                </p>
            </div>
        );
    }

    return (
        <div className="glass" style={{ padding: '30px', margin: '0 20px', minHeight: '500px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                <div>
                    <h2 className="text-gradient" style={{ marginBottom: '10px' }}>{t.portfolioAnalysis || 'Portfolyo Geçmişi'}</h2>
                    <p style={{ color: 'var(--text-secondary)' }}>
                        {t.totalNetWorth}: <span style={{ color: '#fff', fontWeight: 'bold' }}>{totalNetWorth.toFixed(2)} TRY</span>
                    </p>
                </div>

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

            <div style={{ height: '400px', width: '100%', position: 'relative' }}>
                {loading && (
                    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.3)', zIndex: 1, borderRadius: '15px' }}>
                        <div className="text-gradient" style={{ fontWeight: 'bold' }}>{lang === 'tr' ? 'Hesaplanıyor...' : 'Calculating...'}</div>
                    </div>
                )}
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data}>
                        <defs>
                            <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
                            </linearGradient>
                        </defs>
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
                            tickFormatter={(val) => val.toLocaleString()}
                        />
                        <Tooltip
                            contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--glass-border)', borderRadius: '8px' }}
                            labelStyle={{ color: 'var(--text-secondary)' }}
                            formatter={(value) => [`${value.toFixed(2)} TRY`, 'Value']}
                        />
                        <Area
                            type="monotone"
                            dataKey="value"
                            stroke="var(--primary)"
                            strokeWidth={3}
                            fillOpacity={1}
                            fill="url(#colorValue)"
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default PortfolioHistory;
