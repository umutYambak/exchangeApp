import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getRates } from '../../store/slices/ratesSlice';
import { translations } from '../../utils/translations';
import { formatNumber } from '../../utils/format';
import { getPriceInTry } from '../../utils/finance';
import { MAJOR_CURRENCIES, COMMODITIES, TRADING_SPREAD } from '../../constants/config';

const RatesList = () => {
    const dispatch = useDispatch();
    const stateRates = useSelector((state) => state.rates);
    const { rates, loading, lastUpdated } = stateRates;
    const { lang } = useSelector((state) => state.ui);
    const t = translations[lang] || translations.tr;

    useEffect(() => {
        dispatch(getRates());
    }, [dispatch]);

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
            <div style={{ display: 'grid', gridTemplateColumns: '70px 1.2fr 1.2fr', padding: '10px 16px', background: 'rgba(255,255,255,0.02)', fontSize: '0.7rem', fontWeight: '700', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                <span>{t.symbol}</span>
                <span style={{ textAlign: 'right', paddingRight: '8px' }}>{t.buy}</span>
                <span style={{ textAlign: 'right', paddingRight: '8px' }}>{t.sell}</span>
            </div>

            {/* Scrollable List */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '0 5px 10px 0', scrollbarWidth: 'thin' }}>
                {loading && Object.keys(rates || {}).length === 0 ? (
                    <div style={{ padding: '20px', textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{t.loadingRates}</div>
                ) : (
                    <>
                        {/* Currencies Section */}
                        <div style={{ padding: '12px 20px 8px', fontSize: '0.7rem', fontWeight: '700', color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                            💱 {t.currencies}
                        </div>
                        {['USD', 'EUR', 'GBP', 'CHF', 'JPY', 'CAD', 'AUD', 'CNY', 'RUB'].map(symbol => {
                            const baseRate = getPriceInTry(symbol, rates);
                            const prevBaseRate = getPriceInTry(symbol, stateRates.prevRates || {});
                            const buyPrice = baseRate * (1 - TRADING_SPREAD);
                            const sellPrice = baseRate * (1 + TRADING_SPREAD);
                            const isUp = baseRate > prevBaseRate;
                            const isDown = baseRate < prevBaseRate;
                            const flashClass = isUp ? 'flash-up' : isDown ? 'flash-down' : '';

                            // Dynamic font size based on price magnitude
                            const priceStr = formatNumber(buyPrice, 4);
                            const fontSize = priceStr.length > 10 ? '0.8rem' : priceStr.length > 8 ? '0.85rem' : '0.9rem';

                            return (
                                <div key={symbol} style={{
                                    display: 'grid',
                                    gridTemplateColumns: '70px 1.2fr 1.2fr',
                                    padding: '12px 16px',
                                    borderBottom: '1px solid rgba(255,255,255,0.03)',
                                    transition: 'background 0.2s ease',
                                    cursor: 'default'
                                }}
                                    onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                                    onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                                >
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        <span style={{ fontWeight: '700', fontSize: '0.85rem' }}>{symbol}</span>
                                    </div>
                                    <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingRight: '8px' }}>
                                        <span key={`${symbol}-buy-${buyPrice}`} className={flashClass} style={{ fontSize, fontWeight: '600', color: '#fff', whiteSpace: 'nowrap' }}>
                                            {formatNumber(buyPrice, 4)}
                                        </span>
                                    </div>
                                    <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingRight: '8px' }}>
                                        <span key={`${symbol}-sell-${sellPrice}`} className={flashClass} style={{ fontSize, fontWeight: '700', color: 'var(--primary)', whiteSpace: 'nowrap' }}>
                                            {formatNumber(sellPrice, 4)}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}

                        {/* Crypto Section */}
                        <div style={{ padding: '12px 20px 8px', fontSize: '0.7rem', fontWeight: '700', color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: '8px' }}>
                            ₿ {t.crypto}
                        </div>
                        {['BTC', 'ETH'].map(symbol => {
                            const baseRate = getPriceInTry(symbol, rates);
                            const prevBaseRate = getPriceInTry(symbol, stateRates.prevRates || {});
                            const buyPrice = baseRate * (1 - TRADING_SPREAD);
                            const sellPrice = baseRate * (1 + TRADING_SPREAD);
                            const isUp = baseRate > prevBaseRate;
                            const isDown = baseRate < prevBaseRate;
                            const flashClass = isUp ? 'flash-up' : isDown ? 'flash-down' : '';

                            // Dynamic font size based on price magnitude
                            const priceStr = formatNumber(buyPrice, 4);
                            const fontSize = priceStr.length > 10 ? '0.8rem' : priceStr.length > 8 ? '0.85rem' : '0.9rem';

                            return (
                                <div key={symbol} style={{
                                    display: 'grid',
                                    gridTemplateColumns: '70px 1.2fr 1.2fr',
                                    padding: '12px 16px',
                                    borderBottom: '1px solid rgba(255,255,255,0.03)',
                                    transition: 'background 0.2s ease',
                                    cursor: 'default'
                                }}
                                    onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                                    onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                                >
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        <span style={{ fontWeight: '700', fontSize: '0.85rem' }}>{symbol}</span>
                                    </div>
                                    <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingRight: '8px' }}>
                                        <span key={`${symbol}-buy-${buyPrice}`} className={flashClass} style={{ fontSize, fontWeight: '600', color: '#fff', whiteSpace: 'nowrap' }}>
                                            {formatNumber(buyPrice, 4)}
                                        </span>
                                    </div>
                                    <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingRight: '8px' }}>
                                        <span key={`${symbol}-sell-${sellPrice}`} className={flashClass} style={{ fontSize, fontWeight: '700', color: 'var(--primary)', whiteSpace: 'nowrap' }}>
                                            {formatNumber(sellPrice, 4)}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}

                        {/* Commodities Section */}
                        <div style={{ padding: '12px 20px 8px', fontSize: '0.7rem', fontWeight: '700', color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: '8px' }}>
                            🏆 {t.commodities}
                        </div>
                        {(COMMODITIES || []).map(symbol => {
                            const baseRate = getPriceInTry(symbol, rates);
                            const prevBaseRate = getPriceInTry(symbol, stateRates.prevRates || {});
                            const buyPrice = baseRate * (1 - TRADING_SPREAD);
                            const sellPrice = baseRate * (1 + TRADING_SPREAD);
                            const isUp = baseRate > prevBaseRate;
                            const isDown = baseRate < prevBaseRate;
                            const flashClass = isUp ? 'flash-up' : isDown ? 'flash-down' : '';

                            // Commodity display names with descriptions
                            const commodityNames = {
                                'XAU': { name: lang === 'tr' ? 'Altın' : 'Gold', desc: 'Troy Ons' },
                                'XAG': { name: lang === 'tr' ? 'Gümüş' : 'Silver', desc: 'Troy Ons' },
                                'XPT': { name: lang === 'tr' ? 'Platin' : 'Platinum', desc: 'Troy Ons' },
                                'XPD': { name: lang === 'tr' ? 'Paladyum' : 'Palladium', desc: 'Troy Ons' },
                                'BRENT': { name: lang === 'tr' ? 'Brent Petrol' : 'Brent Crude', desc: lang === 'tr' ? 'Varil' : 'Barrel' },
                                'WTI': { name: lang === 'tr' ? 'WTI Petrol' : 'WTI Crude', desc: lang === 'tr' ? 'Varil' : 'Barrel' },
                                'NG': { name: lang === 'tr' ? 'Doğal Gaz' : 'Natural Gas', desc: 'MMBtu' },
                                'COPPER': { name: lang === 'tr' ? 'Bakır' : 'Copper', desc: lang === 'tr' ? 'Pound' : 'Pound' },
                                'WHEAT': { name: lang === 'tr' ? 'Buğday' : 'Wheat', desc: 'Bushel' },
                                'CORN': { name: lang === 'tr' ? 'Mısır' : 'Corn', desc: 'Bushel' }
                            };

                            // Dynamic font size based on price magnitude
                            const priceStr = formatNumber(buyPrice, 4);
                            const fontSize = priceStr.length > 10 ? '0.8rem' : priceStr.length > 8 ? '0.85rem' : '0.9rem';

                            return (
                                <div key={symbol} style={{
                                    display: 'grid',
                                    gridTemplateColumns: '70px 1.2fr 1.2fr',
                                    padding: '12px 16px',
                                    borderBottom: '1px solid rgba(255,255,255,0.03)',
                                    transition: 'background 0.2s ease',
                                    cursor: 'default'
                                }}
                                    onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                                    onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                                >
                                    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                                        <span style={{ fontWeight: '700', fontSize: '0.8rem' }}>{symbol}</span>
                                        <span style={{ fontSize: '0.6rem', color: 'var(--text-secondary)' }}>{commodityNames[symbol]?.name}</span>
                                    </div>
                                    <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingRight: '8px' }}>
                                        <span key={`${symbol}-buy-${buyPrice}`} className={flashClass} style={{ fontSize, fontWeight: '600', color: '#fff', whiteSpace: 'nowrap' }}>
                                            {formatNumber(buyPrice, 4)}
                                        </span>
                                    </div>
                                    <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingRight: '8px' }}>
                                        <span key={`${symbol}-sell-${sellPrice}`} className={flashClass} style={{ fontSize, fontWeight: '700', color: 'var(--primary)', whiteSpace: 'nowrap' }}>
                                            {formatNumber(sellPrice, 4)}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </>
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
