import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { NavLink } from 'react-router-dom'; // Using NavLink for active state
import { logout } from '../../store/slices/authSlice';
import { setLanguage } from '../../store/slices/uiSlice';
import { translations } from '../../utils/translations';
import { deposit } from '../../store/slices/portfolioSlice';
import { formatNumber, parseLocalizedNumber } from '../../utils/format';

const Layout = ({ children }) => {
    const [showDeposit, setShowDeposit] = React.useState(false);
    const [depositAmount, setDepositAmount] = React.useState('');
    const { user } = useSelector((state) => state.auth);
    const { assets } = useSelector((state) => state.portfolio);
    const { lang } = useSelector((state) => state.ui);
    const dispatch = useDispatch();
    const t = translations[lang];

    const tryAsset = assets.find(a => a.symbol === 'TRY');
    const tryBalance = tryAsset?.amount || 0;

    return (
        <div>
            {/* Navbar */}
            <nav className="glass" style={{ margin: '20px', padding: '15px 30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderRadius: '15px', position: 'sticky', top: '20px', zIndex: 100 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '30px' }}>
                    {/* Logo */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ width: '40px', height: '40px', background: 'var(--primary)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '1.2rem', color: '#fff' }}>A</div>
                        <span style={{ fontSize: '1.5rem', fontWeight: '700', letterSpacing: '-0.5px' }}>{t.appName.slice(0, -3)}<span style={{ color: 'var(--primary)' }}>{t.appName.slice(-3)}</span></span>
                    </div>

                    {/* Navigation Links */}
                    <div style={{ display: 'flex', gap: '20px', marginLeft: '20px' }}>
                        <NavLink
                            to="/"
                            style={({ isActive }) => ({
                                color: isActive ? '#fff' : 'var(--text-secondary)',
                                textDecoration: 'none',
                                fontWeight: isActive ? '700' : '500',
                                fontSize: '0.9rem',
                                transition: 'color 0.2s'
                            })}
                        >
                            Dashboard
                        </NavLink>
                        <NavLink
                            to="/history/rates"
                            style={({ isActive }) => ({
                                color: isActive ? '#fff' : 'var(--text-secondary)',
                                textDecoration: 'none',
                                fontWeight: isActive ? '700' : '500',
                                fontSize: '0.9rem',
                                transition: 'color 0.2s'
                            })}
                        >
                            Kur Geçmişi
                        </NavLink>
                        <NavLink
                            to="/history/portfolio"
                            style={({ isActive }) => ({
                                color: isActive ? '#fff' : 'var(--text-secondary)',
                                textDecoration: 'none',
                                fontWeight: isActive ? '700' : '500',
                                fontSize: '0.9rem',
                                transition: 'color 0.2s'
                            })}
                        >
                            Portfolyo Geçmişi
                        </NavLink>
                    </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                    {/* Language Switcher */}
                    <select
                        value={lang}
                        onChange={(e) => dispatch(setLanguage(e.target.value))}
                        style={{
                            padding: '4px 8px',
                            borderRadius: '6px',
                            background: 'rgba(255,255,255,0.05)',
                            color: 'var(--text-secondary)',
                            border: '1px solid var(--glass-border)',
                            cursor: 'pointer',
                            fontSize: '0.75rem',
                            outline: 'none',
                            transition: 'all 0.2s'
                        }}
                    >
                        <option value="tr">TR</option>
                        <option value="en">EN</option>
                    </select>

                    {/* User Profile & Balance Card */}
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                        <div className="glass" style={{
                            padding: '10px 24px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '24px',
                            borderRadius: '16px',
                            background: 'rgba(255,255,255,0.03)',
                            border: '1px solid rgba(255,255,255,0.08)',
                            minWidth: '320px'
                        }}>
                            <div style={{
                                width: '36px',
                                height: '36px',
                                borderRadius: '10px',
                                background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: 'bold',
                                fontSize: '1rem',
                                color: '#fff',
                                boxShadow: '0 4px 12px rgba(99, 102, 241, 0.2)',
                                flexShrink: 0
                            }}>
                                {user?.name?.[0]?.toUpperCase() || 'U'}
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '24px', flex: 1 }}>
                                <span style={{ fontSize: '0.9rem', fontWeight: '600', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{user?.name || user?.email?.split('@')[0]}</span>

                                <div style={{ width: '1px', height: '24px', background: 'rgba(255,255,255,0.1)' }}></div>

                                <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                                    <span style={{ fontSize: '1.2rem', color: '#fff', fontWeight: '800' }}>{formatNumber(tryBalance)}</span>
                                    <span style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: '700' }}>TRY</span>
                                </div>
                                <button
                                    onClick={() => setShowDeposit(true)}
                                    style={{
                                        width: '28px',
                                        height: '28px',
                                        borderRadius: '50%',
                                        background: 'rgba(34, 197, 94, 0.1)',
                                        border: '1px solid rgba(34, 197, 94, 0.2)',
                                        color: 'var(--accent)',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: '1.2rem',
                                        transition: 'all 0.2s'
                                    }}
                                    onMouseEnter={(e) => {
                                        e.target.style.background = 'var(--accent)';
                                        e.target.style.color = '#fff';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.target.style.background = 'rgba(34, 197, 94, 0.1)';
                                        e.target.style.color = 'var(--accent)';
                                    }}
                                >
                                    +
                                </button>
                            </div>
                        </div>
                    </div>

                    <button onClick={() => dispatch(logout())} className="btn btn-secondary" style={{ padding: '10px 20px', fontSize: '0.85rem' }}>
                        {t.logout}
                    </button>
                </div>
            </nav>

            {/* Deposit Modal */}
            {showDeposit && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
                    <div className="glass" style={{ width: '100%', maxWidth: '400px', padding: '32px', position: 'relative' }}>
                        <h2 className="text-gradient" style={{ marginBottom: '16px' }}>{t.depositTitle}</h2>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '24px' }}>{t.depositDesc}</p>

                        <div style={{ marginBottom: '24px' }}>
                            <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>{t.amountLabel} (TRY)</label>
                            <input
                                type="text"
                                value={depositAmount ? parseFloat(depositAmount).toLocaleString('tr-TR') : ''}
                                onChange={(e) => {
                                    const val = e.target.value;
                                    const parsed = parseLocalizedNumber(val);
                                    if (val === '' || (!isNaN(parsed) && parsed >= 0)) {
                                        setDepositAmount(val.replace(/\./g, '').replace(/,/g, '.'));
                                    }
                                }}
                                placeholder="0"
                                style={{
                                    width: '100%',
                                    padding: '16px',
                                    borderRadius: '12px',
                                    background: 'rgba(15, 23, 42, 0.6)',
                                    border: '1px solid var(--glass-border)',
                                    fontSize: '1.5rem',
                                    fontWeight: '800',
                                    outline: 'none',
                                    textAlign: 'center',
                                    color: 'var(--primary)'
                                }}
                            />
                        </div>

                        <div style={{ display: 'flex', gap: '12px' }}>
                            <button
                                onClick={() => {
                                    setShowDeposit(false);
                                    setDepositAmount('');
                                }}
                                className="btn btn-secondary"
                                style={{ flex: 1, justifyContent: 'center' }}
                            >
                                {t.cancel}
                            </button>
                            <button
                                onClick={() => {
                                    const val = parseFloat(depositAmount);
                                    if (val > 0) {
                                        dispatch(deposit({ userId: user.id, amount: val }));
                                        setShowDeposit(false);
                                        setDepositAmount('');
                                    }
                                }}
                                className="btn btn-primary"
                                style={{ flex: 1, justifyContent: 'center' }}
                            >
                                {t.confirm}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <main style={{ maxWidth: '1400px', margin: '0 auto', paddingBottom: '40px' }}>
                {children}
            </main>

            <footer style={{ marginTop: 'auto', borderTop: '1px solid var(--glass-border)', padding: '40px 0', background: 'rgba(0,0,0,0.2)' }}>
                <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '0 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                            <div style={{ width: '24px', height: '24px', background: 'var(--primary)', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.7rem', color: '#fff' }}>A</div>
                            <span style={{ fontSize: '1rem', fontWeight: '700', letterSpacing: '-0.5px' }}>{t.appName.slice(0, -3)}<span style={{ color: 'var(--primary)' }}>{t.appName.slice(-3)}</span></span>
                        </div>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>© {new Date().getFullYear()} {t.appName} Finansal Teknolojiler A.Ş. All rights reserved.</p>
                    </div>

                    <div style={{ display: 'flex', gap: '30px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        <span style={{ cursor: 'pointer' }} onMouseEnter={(e) => e.target.style.color = '#fff'} onMouseLeave={(e) => e.target.style.color = 'var(--text-secondary)'}>Terms of Use</span>
                        <span style={{ cursor: 'pointer' }} onMouseEnter={(e) => e.target.style.color = '#fff'} onMouseLeave={(e) => e.target.style.color = 'var(--text-secondary)'}>Privacy Policy</span>
                        <span style={{ cursor: 'pointer' }} onMouseEnter={(e) => e.target.style.color = '#fff'} onMouseLeave={(e) => e.target.style.color = 'var(--text-secondary)'}>Support</span>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default Layout;
