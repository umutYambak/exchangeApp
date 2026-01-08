import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { useSelector } from 'react-redux';
import { translations } from '../../utils/translations';
import { formatNumber } from '../../utils/format';

const PortfolioChart = () => {
    const { assets } = useSelector((state) => state.portfolio);
    const { rates } = useSelector((state) => state.rates);
    const { lang } = useSelector((state) => state.ui);
    const t = translations[lang] || translations.tr;

    // Calculate value of each asset in TRY
    const data = (assets || []).map(asset => {
        let valueInTRY = asset.amount;
        if (asset.symbol !== 'TRY') {
            const rate = (rates && rates[asset.symbol]) ? (1 / rates[asset.symbol]) : 0;
            valueInTRY = asset.amount * rate;
        }
        return {
            name: asset.symbol,
            value: typeof valueInTRY === 'number' ? parseFloat(valueInTRY.toFixed(2)) : 0
        };
    }).filter(d => d.value > 0);

    const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4'];

    if (data.length === 0) {
        return (
            <div style={{ height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
                {t.noData}
            </div>
        );
    }

    return (
        <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
                <PieChart>
                    <Pie
                        data={data}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                    >
                        {data.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                    </Pie>
                    <Tooltip
                        contentStyle={{ background: 'rgba(15, 23, 42, 0.9)', border: '1px solid var(--glass-border)', borderRadius: '12px' }}
                        itemStyle={{ color: '#fff' }}
                        formatter={(value, name, props) => {
                            const totalValue = data.reduce((acc, curr) => acc + curr.value, 0);
                            const percentage = ((value / totalValue) * 100).toFixed(1);
                            const label = lang === 'tr' ? `%${formatNumber(percentage, 1)}` : `${formatNumber(percentage, 1)}%`;
                            return [`${formatNumber(value, 2)} TRY (${label})`, t.valueLabel];
                        }}
                    />
                    <Legend verticalAlign="bottom" height={36} />
                </PieChart>
            </ResponsiveContainer>
        </div>
    );
};

export default PortfolioChart;
