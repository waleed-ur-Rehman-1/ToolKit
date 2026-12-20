import { useMemo, useState } from 'react';
import { Panel, Num, Result, Field } from '../components/ui.jsx';

function CalcForm({ fields, compute, initial, cols = 2 }) {
  const [v, setV] = useState(initial);
  const out = compute(v);
  return (
    <Panel>
      <div className={cols === 3 ? 'grid-3' : 'grid-2'}>
        {fields.map((f) => (
          <Num key={f.k} label={f.label} value={v[f.k]} onChange={(val) => setV({ ...v, [f.k]: val })} />
        ))}
      </div>
      <Result>{out}</Result>
    </Panel>
  );
}

const emi = (P, annual, years) => {
  const r = annual / 1200;
  const n = years * 12;
  if (!P || !years) return 0;
  return r === 0 ? P / n : (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
};

export function PercentageCalculator() {
  return (
    <CalcForm
      initial={{ x: 15, y: 200 }}
      fields={[{ k: 'x', label: 'X' }, { k: 'y', label: 'Y' }]}
      compute={(v) => {
        const { x, y } = v;
        return `${x}% of ${y} = ${((x * y) / 100).toFixed(2)}\n${x} is ${y ? ((x / y) * 100).toFixed(2) : 0}% of ${y}\nChange from ${x} to ${y}: ${x ? (((y - x) / x) * 100).toFixed(2) : 0}%`;
      }}
    />
  );
}

export function AgeCalculator() {
  const [dob, setDob] = useState('');
  const out = useMemo(() => {
    if (!dob) return 'Select a date of birth.';
    const d = new Date(dob);
    const now = new Date();
    let y = now.getFullYear() - d.getFullYear();
    let m = now.getMonth() - d.getMonth();
    let days = now.getDate() - d.getDate();
    if (days < 0) {
      m--;
      days += new Date(now.getFullYear(), now.getMonth(), 0).getDate();
    }
    if (m < 0) {
      y--;
      m += 12;
    }
    return `${y} years, ${m} months, ${days} days`;
  }, [dob]);
  return (
    <Panel>
      <Field label="Date of birth">
        <input type="date" value={dob} onChange={(e) => setDob(e.target.value)} />
      </Field>
      <Result>{out}</Result>
    </Panel>
  );
}

export function DateCalculator() {
  const [date, setDate] = useState('');
  const [days, setDays] = useState(30);
  const out = useMemo(() => {
    if (!date) return 'Pick a date.';
    const d = new Date(date);
    const plus = new Date(d);
    plus.setDate(plus.getDate() + days);
    return `+${days} days → ${plus.toDateString()}`;
  }, [date, days]);
  return (
    <Panel>
      <div className="grid-2">
        <Field label="Start date">
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </Field>
        <Num label="Days (negative to subtract)" value={days} onChange={setDays} />
      </div>
      <Result>{out}</Result>
    </Panel>
  );
}

export function TimeDuration() {
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const out = useMemo(() => {
    if (!start || !end) return 'Pick start and end date/time.';
    const ms = new Date(end) - new Date(start);
    if (ms < 0) return 'End is before start.';
    const s = Math.floor(ms / 1000);
    return `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m ${s % 60}s`;
  }, [start, end]);
  return (
    <Panel>
      <div className="grid-2">
        <Field label="Start">
          <input type="datetime-local" value={start} onChange={(e) => setStart(e.target.value)} />
        </Field>
        <Field label="End">
          <input type="datetime-local" value={end} onChange={(e) => setEnd(e.target.value)} />
        </Field>
      </div>
      <Result>{out}</Result>
    </Panel>
  );
}

export function BmiCalculator() {
  return (
    <CalcForm
      initial={{ kg: 70, cm: 175 }}
      fields={[{ k: 'kg', label: 'Weight (kg)' }, { k: 'cm', label: 'Height (cm)' }]}
      compute={({ kg, cm }) => {
        const bmi = cm ? kg / Math.pow(cm / 100, 2) : 0;
        const cat = bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal' : bmi < 30 ? 'Overweight' : 'Obese';
        return `BMI = ${bmi.toFixed(1)} (${cat})`;
      }}
    />
  );
}

export function EmiCalculator() {
  return (
    <CalcForm
      cols={3}
      initial={{ p: 500000, rate: 9, years: 5 }}
      fields={[
        { k: 'p', label: 'Loan amount' },
        { k: 'rate', label: 'Annual interest %' },
        { k: 'years', label: 'Tenure (years)' },
      ]}
      compute={({ p, rate, years }) => {
        const e = emi(p, rate, years);
        return `Monthly EMI: ${e.toFixed(2)}\nTotal payment: ${(e * years * 12).toFixed(2)}\nTotal interest: ${(e * years * 12 - p).toFixed(2)}`;
      }}
    />
  );
}

export function MortgageCalculator() {
  return (
    <CalcForm
      initial={{ price: 300000, down: 60000, rate: 6.5, years: 30 }}
      fields={[
        { k: 'price', label: 'Home price' },
        { k: 'down', label: 'Down payment' },
        { k: 'rate', label: 'Annual interest %' },
        { k: 'years', label: 'Years' },
      ]}
      compute={({ price, down, rate, years }) => `Monthly payment: ${emi(price - down, rate, years).toFixed(2)}`}
    />
  );
}

export function CompoundInterest() {
  return (
    <CalcForm
      initial={{ p: 1000, rate: 5, years: 10, n: 12 }}
      fields={[
        { k: 'p', label: 'Principal' },
        { k: 'rate', label: 'Annual rate %' },
        { k: 'years', label: 'Years' },
        { k: 'n', label: 'Compounds per year' },
      ]}
      compute={({ p, rate, years, n }) => {
        const A = p * Math.pow(1 + rate / 100 / (n || 1), (n || 1) * years);
        return `Future value: ${A.toFixed(2)}\nInterest earned: ${(A - p).toFixed(2)}`;
      }}
    />
  );
}

export function ProfitMargin() {
  return (
    <CalcForm
      initial={{ rev: 1000, cost: 600 }}
      fields={[{ k: 'rev', label: 'Revenue' }, { k: 'cost', label: 'Cost' }]}
      compute={({ rev, cost }) => {
        const profit = rev - cost;
        const margin = rev ? (profit / rev) * 100 : 0;
        return `Profit: ${profit}\nMargin: ${margin.toFixed(2)}%`;
      }}
    />
  );
}

export function SalaryCalculator() {
  return (
    <CalcForm
      cols={3}
      initial={{ gross: 50000, tax: 20, other: 5 }}
      fields={[
        { k: 'gross', label: 'Gross salary' },
        { k: 'tax', label: 'Tax %' },
        { k: 'other', label: 'Other deductions %' },
      ]}
      compute={({ gross, tax, other }) => `Net salary: ${(gross * (1 - (tax + other) / 100)).toFixed(2)}`}
    />
  );
}