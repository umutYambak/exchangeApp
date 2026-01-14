import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { pb } from '../../services/pocketbase';
import api from '../../services/api';
import { fetchAssets } from '../../store/slices/portfolioSlice';
import { fetchTransactions } from '../../store/slices/transactionsSlice';
import { translations } from '../../utils/translations';
import { formatNumber, parseLocalizedNumber } from '../../utils/format';
import { getPriceInTry } from '../../utils/finance';
import { MAJOR_CURRENCIES, COMMODITIES, TRADING_SPREAD } from '../../constants/config';

const TradingView = () => {
    const [type, setType] = useState('buy');
    const [symbol, setSymbol] = useState('USD');
    const [amount, setAmount] = useState('');
    const [loading, setLoading] = useState(false);

    const { lang } = useSelector((state) => state.ui);
    const stateRates = useSelector((state) => state.rates);
    const { rates } = stateRates;
    const { user } = useSelector((state) => state.auth);
    const { assets } = useSelector((state) => state.portfolio);
    const dispatch = useDispatch();

    const t = translations[lang] || translations.tr;

    const baseRate = getPriceInTry(symbol, rates);
    const prevBaseRate = getPriceInTry(symbol, stateRates.prevRates || {});
    const flashClass = baseRate > prevBaseRate ? 'flash-up' : baseRate < prevBaseRate ? 'flash-down' : '';

    // Buying takes from TRY, Selling takes from the specific Crypto asset
    const availableBalance = type === 'buy'
        ? (assets.find(a => a.symbol === 'TRY')?.amount || 0)
        : (assets.find(a => a.symbol === symbol)?.amount || 0);

    // Rate calculation
    const effectiveRate = type === 'buy'
        ? baseRate * (1 + TRADING_SPREAD)
        : baseRate * (1 - TRADING_SPREAD);

    const currentRateDisplay = effectiveRate.toFixed(4);
    const totalTRY = (parseFloat(amount || 0) * effectiveRate).toFixed(2);

    const handleMax = () => {
        if (type === 'buy') {
            // For buy, we calculate how much crypto we can get for our Total TRY
            // Formula: Amount = TotalTRY / Rate
            // But we ideally want to leave a tiny buffer or handle float precision, but strict division is fine for now
            if (effectiveRate > 0) {
                const maxAmount = availableBalance / effectiveRate;
                setAmount(maxAmount.toFixed(4)); // 4 decimal places for crypto
            }
        } else {
            // For sell, it's just the full crypto amount
            setAmount(availableBalance.toString());
        }
    };

    const handleTransaction = async (e) => {
        e.preventDefault();
        const numAmount = parseFloat(amount || 0);

        if (!numAmount || numAmount <= 0) return;

        setLoading(true);
        try {
            await api.post('/trade', {
                userId: user.id,
                type,
                symbol,
                amount: numAmount,
                price: effectiveRate
            });

            dispatch(fetchAssets(user.id));
            dispatch(fetchTransactions(user.id));

            alert(`${t.tradeSuccess} ${numAmount} ${symbol} ${type === 'buy' ? t.buy.toLowerCase() : t.sell.toLowerCase()}.`);
            setAmount('');
        } catch (error) {
            console.error('Transaction error:', error);
            const msg = error.response?.data?.message || error.message || 'Transaction failed';
            alert('Hata: ' + msg);
        } finally {
            setLoading(false);
        }
    };



    return (
        <div className="glass" style={{ padding: '24px' }}>
            <h3 className="text-gradient" style={{ marginBottom: '24px' }}>{t.quickAction}</h3>

            <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
                <button
                    className={`btn ${type === 'buy' ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ flex: 1 }}
                    onClick={() => setType('buy')}
                >
                    {t.buyBtn}
                </button>
                <button
                    className={`btn ${type === 'sell' ? 'btn-error' : 'btn-secondary'}`}
                    style={{ flex: 1 }}
                    onClick={() => setType('sell')}
                >
                    {t.sellBtn}
                </button>
            </div>

            <form onSubmit={handleTransaction}>
                <div className="input-group">
                    <label>{t.currencyPair}</label>
                    <select value={symbol} onChange={(e) => setSymbol(e.target.value)} style={{ cursor: 'pointer' }}>
                        <optgroup label={`💱 ${t.currencies}`}>
                            {['USD', 'EUR', 'GBP', 'CHF', 'JPY', 'CAD', 'AUD', 'CNY', 'RUB'].map(c => (
                                <option key={c} value={c}>{c} / TRY</option>
                            ))}
                        </optgroup>
                        <optgroup label={`₿ ${t.crypto}`}>
                            {['BTC', 'ETH'].map(c => (
                                <option key={c} value={c}>{c} / TRY</option>
                            ))}
                        </optgroup>
                        <optgroup label={`🏆 ${t.commodities}`}>
                            {(COMMODITIES || []).map(c => {
                                const commodityNames = {
                                    'XAU': lang === 'tr' ? 'Altın' : 'Gold',
                                    'XAG': lang === 'tr' ? 'Gümüş' : 'Silver',
                                    'XPT': lang === 'tr' ? 'Platin' : 'Platinum',
                                    'XPD': lang === 'tr' ? 'Paladyum' : 'Palladium',
                                    'BRENT': lang === 'tr' ? 'Brent Petrol' : 'Brent Crude',
                                    'WTI': lang === 'tr' ? 'WTI Petrol' : 'WTI Crude',
                                    'NG': lang === 'tr' ? 'Doğal Gaz' : 'Natural Gas',
                                    'COPPER': lang === 'tr' ? 'Bakır' : 'Copper',
                                    'WHEAT': lang === 'tr' ? 'Buğday' : 'Wheat',
                                    'CORN': lang === 'tr' ? 'Mısır' : 'Corn'
                                };
                                return (
                                    <option key={c} value={c}>{c} ({commodityNames[c]}) / TRY</option>
                                );
                            })}
                        </optgroup>
                    </select>
                </div>

                <div className="input-group">
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                        <label>{t.amountLabel} ({symbol})</label>
                        <span
                            style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', cursor: 'pointer', textDecoration: 'underline' }}
                            onClick={handleMax}
                        >
                            {t.available || 'Available'}: {formatNumber(availableBalance, type === 'buy' ? 2 : 4)} {type === 'buy' ? 'TRY' : symbol}
                        </span>
                    </div>
                    <div style={{ position: 'relative' }}>
                        <input
                            type="text"
                            value={amount ? (amount.endsWith('.') || (amount.includes('.') && amount.split('.')[1] === '') ? parseFloat(amount).toLocaleString('tr-TR') + ',' : parseFloat(amount).toLocaleString('tr-TR', { maximumFractionDigits: 8 })) : ''}
                            onChange={(e) => {
                                const val = e.target.value;
                                const parsed = parseLocalizedNumber(val);
                                if (val === '' || (!isNaN(parsed) && parsed >= 0)) {
                                    setAmount(val.replace(/\./g, '').replace(/,/g, '.'));
                                }
                            }}
                            placeholder="0,00"
                            required
                            style={{
                                width: '100%',
                                fontSize: '1.2rem',
                                fontWeight: '700'
                            }}
                        />
                        <button
                            type="button"
                            onClick={handleMax}
                            style={{
                                position: 'absolute',
                                right: '8px',
                                top: '50%',
                                transform: 'translateY(-50%)',
                                background: 'rgba(255,255,255,0.1)',
                                border: 'none',
                                borderRadius: '4px',
                                color: '#fff',
                                fontSize: '0.7rem',
                                padding: '4px 8px',
                                cursor: 'pointer'
                            }}
                        >
                            MAX
                        </button>
                    </div>
                </div>

                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '16px', borderRadius: '12px', marginBottom: '24px', border: '1px solid rgba(255,255,255,0.05)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <span style={{ color: 'var(--text-secondary)' }}>{t.marketRate}</span>
                        <span key={`market-${baseRate}`} className={flashClass} style={{ fontWeight: '500', fontSize: '0.9rem' }}>{formatNumber(baseRate, 4)} TRY</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <span style={{ color: 'var(--text-secondary)' }}>{type === 'buy' ? t.buy : t.sell} {t.actionRate}</span>
                        <span key={`action-${effectiveRate}`} className={flashClass} style={{ fontWeight: '600', color: '#fff' }}>{formatNumber(effectiveRate, 4)} TRY</span>
                    </div>
                    <div style={{ height: '1px', background: 'var(--glass-border)', margin: '8px 0' }}></div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: 'var(--text-secondary)', fontWeight: '600' }}>{t.totalAmount}</span>
                        <span style={{ fontWeight: '800', fontSize: '1.2rem', color: type === 'buy' ? 'var(--accent)' : 'var(--error)' }}>
                            {formatNumber(totalTRY, 2)} TRY
                        </span>
                    </div>
                </div>

                <button type="submit" className={`btn ${type === 'buy' ? 'btn-primary' : 'btn-error'}`} style={{ width: '100%' }} disabled={loading}>
                    {loading ? t.processing : (type === 'buy' ? t.buySubmit : t.sellSubmit)}
                </button>
            </form>
        </div>
    );
};

export default TradingView;
