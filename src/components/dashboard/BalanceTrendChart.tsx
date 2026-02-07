import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { formatCurrency } from '@/lib/format';
import type { BalanceTrendPoint, Currency } from '@/types/database';

interface BalanceTrendChartProps {
  data: BalanceTrendPoint[];
  currency: Currency;
}

interface TooltipPayload {
  name: string;
  value: number;
  color: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayload[];
  label?: string;
  currency: Currency;
}

function CustomTooltip({ active, payload, label, currency }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;

  return (
    <div className="bg-[#0A0A0C] border border-white/8 rounded-xl px-4 py-3 shadow-2xl">
      <p className="text-white font-medium text-sm mb-2">{label}</p>
      <div className="space-y-1.5">
        {payload.map((entry, index) => (
          <div key={index} className="flex items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <div
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-white/50 text-xs">
                {entry.name === 'ingresos' ? 'Ingresos' : entry.name === 'gastos' ? 'Gastos' : entry.name}
              </span>
            </div>
            <span className="text-white text-xs font-medium">
              {formatCurrency(entry.value, currency)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function BalanceTrendChart({ data, currency }: BalanceTrendChartProps) {
  const chartData = data.map(d => ({
    name: d.month_label,
    ingresos: Number(d.income),
    gastos: Number(d.expenses),
  }));

  if (chartData.length === 0) {
    return (
      <div className="card p-7">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-base font-semibold text-white">Performance</h3>
        </div>
        <div className="flex items-center justify-center h-64 text-white/30 text-sm">
          Sin datos para mostrar
        </div>
      </div>
    );
  }

  return (
    <div className="card p-7">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-base font-semibold text-white">Performance</h3>
          <p className="text-[11px] text-white/30 mt-0.5">Ingresos vs gastos mensuales</p>
        </div>
        <div className="flex items-center gap-5">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-[#00FFaa]" />
            <span className="text-[11px] text-white/50">Ingresos</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-[#FFB800]" />
            <span className="text-[11px] text-white/50">Gastos</span>
          </div>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={260}>
        <AreaChart data={chartData} margin={{ left: -20, right: 10, top: 10, bottom: 0 }}>
          <defs>
            <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#00FFaa" stopOpacity={0.12} />
              <stop offset="95%" stopColor="#00FFaa" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#FFB800" stopOpacity={0.08} />
              <stop offset="95%" stopColor="#FFB800" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="rgba(255, 255, 255, 0.03)"
            vertical={false}
          />
          <XAxis
            dataKey="name"
            tick={{ fill: 'rgba(255, 255, 255, 0.35)', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            dy={10}
          />
          <YAxis
            tickFormatter={v => `${(v / 1000).toFixed(0)}k`}
            tick={{ fill: 'rgba(255, 255, 255, 0.35)', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={45}
          />
          <Tooltip
            content={<CustomTooltip currency={currency} />}
            cursor={{ stroke: 'rgba(255, 255, 255, 0.06)', strokeWidth: 1 }}
          />
          <Area
            type="monotone"
            dataKey="ingresos"
            stroke="#00FFaa"
            fill="url(#incomeGradient)"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, fill: '#00FFaa', strokeWidth: 2, stroke: '#050506' }}
          />
          <Area
            type="monotone"
            dataKey="gastos"
            stroke="#FFB800"
            fill="url(#expenseGradient)"
            strokeWidth={1.5}
            dot={false}
            activeDot={{ r: 3, fill: '#FFB800', strokeWidth: 2, stroke: '#050506' }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
