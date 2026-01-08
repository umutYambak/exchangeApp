import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { register } from '../../store/slices/authSlice';
import { translations } from '../../utils/translations';

const Register = ({ onSwitch }) => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [passwordConfirm, setPasswordConfirm] = useState('');
    const [validationError, setValidationError] = useState('');

    const { loading, error } = useSelector((state) => state.auth);
    const { lang } = useSelector((state) => state.ui);
    const dispatch = useDispatch();

    const t = translations[lang];

    const handleSubmit = (e) => {
        e.preventDefault();
        setValidationError('');

        if (password !== passwordConfirm) {
            setValidationError(lang === 'tr' ? 'Şifreler uyuşmuyor!' : 'Passwords do not match!');
            return;
        }

        dispatch(register({ name, email, password, passwordConfirm }));
    };

    return (
        <div className="glass" style={{ width: '100%', maxWidth: '400px', padding: '40px' }}>
            <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                <div style={{ width: '60px', height: '60px', background: 'var(--primary)', borderRadius: '15px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '1.8rem', color: '#fff', marginBottom: '16px', boxShadow: '0 10px 20px rgba(99, 102, 241, 0.3)' }}>A</div>
                <h2 className="text-gradient" style={{ fontSize: '1.8rem' }}>{t.registerTitle}</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '8px' }}>ExchangeApp dünyasına katılın.</p>
            </div>

            <form onSubmit={handleSubmit}>
                <div className="input-group">
                    <label>{t.namePlaceholder}</label>
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder={t.namePlaceholder}
                        required
                    />
                </div>
                <div className="input-group">
                    <label>E-posta</label>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={t.emailPlaceholder}
                        required
                    />
                </div>
                <div className="input-group">
                    <label>Şifre</label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={t.passwordPlaceholder}
                        required
                    />
                </div>
                <div className="input-group">
                    <label>{lang === 'tr' ? 'Şifre Tekrar' : 'Confirm Password'}</label>
                    <input
                        type="password"
                        value={passwordConfirm}
                        onChange={(e) => setPasswordConfirm(e.target.value)}
                        placeholder={t.passwordPlaceholder}
                        required
                    />
                </div>

                {(error || validationError) && (
                    <div style={{ color: 'var(--error)', fontSize: '0.85rem', marginBottom: '16px', padding: '10px', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '8px', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
                        {validationError || error}
                    </div>
                )}

                <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '12px' }} disabled={loading}>
                    {loading ? t.processing : t.registerBtn}
                </button>
            </form>

            <div style={{ marginTop: '24px', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                {t.alreadyHaveAccount} {' '}
                <span
                    onClick={onSwitch}
                    style={{ color: 'var(--primary)', fontWeight: '600', cursor: 'pointer', textDecoration: 'underline' }}
                >
                    {t.loginBtn}
                </span>
            </div>
        </div>
    );
};

export default Register;
