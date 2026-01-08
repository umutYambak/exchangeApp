import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { NavLink } from 'react-router-dom'; // Using NavLink for active state
import { logout } from '../../store/slices/authSlice';
import { setLanguage } from '../../store/slices/uiSlice';
import { translations } from '../../utils/translations';

const Layout = ({ children }) => {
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
                    <div className="glass" style={{ padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '16px', borderRadius: '12px', background: 'rgba(255,255,255,0.03)' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                            <span style={{ fontSize: '0.85rem', fontWeight: '700', color: '#fff' }}>{user?.name || user?.email?.split('@')[0]}</span>
                            <span style={{ fontSize: '0.75rem', color: 'var(--accent)', fontWeight: '600' }}>{tryBalance.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} TRY</span>
                        </div>
                        <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: 'linear-gradient(135deg, var(--primary), var(--secondary))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', border: '2px solid rgba(255,255,255,0.1)' }}>
                            {user?.name?.[0]?.toUpperCase() || 'U'}
                        </div>
                    </div>

                    <button onClick={() => dispatch(logout())} className="btn btn-secondary" style={{ padding: '10px 20px', fontSize: '0.85rem' }}>
                        {t.logout}
                    </button>
                </div>
            </nav>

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
