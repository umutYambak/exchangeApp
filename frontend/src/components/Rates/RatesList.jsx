import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getRates } from '../../store/slices/ratesSlice';
import { translations } from '../../utils/translations';

const RatesList = () => {
    const dispatch = useDispatch();
    const stateRates = useSelector((state) => state.rates);
    const { rates, loading, lastUpdated } = stateRates;
    const { lang } = useSelector((state) => state.ui);
    const t = translations[lang];

    useEffect(() => {
        dispatch(getRates());
    }, [dispatch]);

    const majorCurrencies = ['USD', 'EUR', 'GBP', 'CHF', 'JPY', 'CAD', 'AUD', 'CNY', 'RUB'];
    const spread = 0.02;

    return (
        <div className="glass" style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
            {/* Header Area */}
            <div style={{ padding: '20px 20px 15px', borderBottom: '1px solid var(--glass-border)' }}>
                <h3 className="text-gradient" style={{ fontSize: '1.1rem', marginBottom: '4px' }}>{t.markets}</h3>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.7rem', color: 'var(--accent)', fontWeight: '600' }}>● {t.live}</span>
                    <span style={{ fontSize: '0.65rem', color: 'var(--text-secondary)' }}>
                        {t.lastUpdate}: {lastUpdated ? new Date(lastUpdated).toLocaleTimeString(lang === 'tr' ? 'tr-TR' : 'en-US', { hour: '2-digit', minute: '2-digit' }) : '--:--'}
                    </span>
                </div>
            </div>

            {/* Table Header */}
            <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr 1fr', padding: '10px 20px', background: 'rgba(255,255,255,0.02)', fontSize: '0.7rem', fontWeight: '700', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                <span>{t.symbol}</span>
                <span style={{ textAlign: 'right' }}>{t.buy}</span>
                <span style={{ textAlign: 'right' }}>{t.sell}</span>
            </div>

            {/* Scrollable List */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '0 5px 10px 0', scrollbarWidth: 'thin' }}>
                {loading && Object.keys(rates).length === 0 ? (
                    <div style={{ padding: '20px', textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{t.loadingRates}</div>
                ) : (
                    majorCurrencies.map(symbol => {
                        const baseRate = rates[symbol] ? (1 / rates[symbol]) : 0;
                        const prevBaseRate = (stateRates.prevRates && stateRates.prevRates[symbol]) ? (1 / stateRates.prevRates[symbol]) : baseRate;

                        const buyPrice = (baseRate * (1 - spread)).toFixed(4);
                        const sellPrice = (baseRate * (1 + spread)).toFixed(4);

                        const isUp = baseRate > prevBaseRate;
                        const isDown = baseRate < prevBaseRate;
                        const flashClass = isUp ? 'flash-up' : isDown ? 'flash-down' : '';

                        return (
                            <div key={symbol} style={{
                                display: 'grid',
                                gridTemplateColumns: '80px 1fr 1fr',
                                padding: '14px 20px',
                                borderBottom: '1px solid rgba(255,255,255,0.03)',
                                transition: 'background 0.2s ease',
                                cursor: 'default'
                            }}
                                onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                                onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <span style={{ fontWeight: '700', fontSize: '0.9rem' }}>{symbol}</span>
                                </div>

                                <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                                    <span key={`${symbol}-buy-${buyPrice}`} className={flashClass} style={{ fontSize: '0.95rem', fontWeight: '600', color: '#fff' }}>
                                        {buyPrice}
                                    </span>
                                </div>

                                <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                                    <span key={`${symbol}-sell-${sellPrice}`} className={flashClass} style={{ fontSize: '0.95rem', fontWeight: '700', color: 'var(--primary)' }}>
                                        {sellPrice}
                                    </span>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            {/* Footer / Status */}
            <div style={{ padding: '10px 20px', background: 'rgba(0,0,0,0.1)', borderTop: '1px solid var(--glass-border)', fontSize: '0.65rem', color: 'var(--text-secondary)', textAlign: 'center' }}>
                {t.baseCurrency}: <span style={{ color: '#fff', fontWeight: '600' }}>TRY</span>
            </div>
        </div>
    );
};

export default RatesList;
