import { useMemo, useState } from 'react';
import { Panel, Num, Result, Field } from '../components/ui.jsx';

const GRADE_POINTS = {
  'A+': 4.0, A: 4.0, 'A-': 3.7, 'B+': 3.3, B: 3.0, 'B-': 2.7,
  'C+': 2.3, C: 2.0, 'C-': 1.7, 'D+': 1.3, D: 1.0, F: 0,
};

export function GpaCalculator() {
  const [rows, setRows] = useState([
    { grade: 'A', credits: 3 },
    { grade: 'B+', credits: 4 },
  ]);
  const gpa = useMemo(() => {
    const totalCredits = rows.reduce((s, r) => s + (+r.credits || 0), 0);
    const points = rows.reduce((s, r) => s + (GRADE_POINTS[r.grade] ?? 0) * (+r.credits || 0), 0);
    return totalCredits ? points / totalCredits : 0;
  }, [rows]);
  const update = (i, k, v) => setRows(rows.map((r, idx) => (idx === i ? { ...r, [k]: v } : r)));

  return (
    <Panel>
      {rows.map((r, i) => (
        <div key={i} className="row" style={{ marginBottom: 8 }}>
          <select value={r.grade} onChange={(e) => update(i, 'grade', e.target.value)} style={{ maxWidth: 120 }}>
            {Object.keys(GRADE_POINTS).map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
          <input type="number" value={r.credits} onChange={(e) => update(i, 'credits', Number(e.target.value))} style={{ maxWidth: 100 }} />
          <button className="btn" onClick={() => setRows(rows.filter((_, idx) => idx !== i))}>Remove</button>
        </div>
      ))}
      <div className="row" style={{ marginTop: 8 }}>
        <button className="btn" onClick={() => setRows([...rows, { grade: 'A', credits: 3 }])}>+ Add course</button>
      </div>
      <Result>GPA: {gpa.toFixed(2)}</Result>
    </Panel>
  );
}

export function CgpaCalculator() {
  const [pastCgpa, setPast] = useState(3.5);
  const [pastCredits, setPastCredits] = useState(60);
  const [semGpa, setSem] = useState(3.8);
  const [semCredits, setSemCredits] = useState(15);
  const cgpa = (pastCgpa * pastCredits + semGpa * semCredits) / (pastCredits + semCredits);
  return (
    <Panel>
      <div className="grid-2">
        <Num label="Previous CGPA" value={pastCgpa} onChange={setPast} />
        <Num label="Previous credits" value={pastCredits} onChange={setPastCredits} />
        <Num label="New GPA" value={semGpa} onChange={setSem} />
        <Num label="New credits" value={semCredits} onChange={setSemCredits} />
      </div>
      <Result>New CGPA: {isFinite(cgpa) ? cgpa.toFixed(2) : '—'}</Result>
    </Panel>
  );
}

export function GradeCalculator() {
  const [rows, setRows] = useState([
    { name: 'Homework', grade: 85, weight: 20 },
    { name: 'Exam', grade: 78, weight: 80 },
  ]);
  const update = (i, k, v) => setRows(rows.map((r, idx) => (idx === i ? { ...r, [k]: v } : r)));
  const totalWeight = rows.reduce((s, r) => s + (+r.weight || 0), 0);
  const weighted = rows.reduce((s, r) => s + (+r.grade || 0) * (+r.weight || 0), 0) / (totalWeight || 1);
  return (
    <Panel>
      {rows.map((r, i) => (
        <div key={i} className="row" style={{ marginBottom: 8 }}>
          <input value={r.name} onChange={(e) => update(i, 'name', e.target.value)} style={{ maxWidth: 140 }} />
          <input type="number" value={r.grade} onChange={(e) => update(i, 'grade', Number(e.target.value))} placeholder="Grade %" style={{ maxWidth: 110 }} />
          <input type="number" value={r.weight} onChange={(e) => update(i, 'weight', Number(e.target.value))} placeholder="Weight" style={{ maxWidth: 100 }} />
          <button className="btn" onClick={() => setRows(rows.filter((_, idx) => idx !== i))}>×</button>
        </div>
      ))}
      <div className="row" style={{ marginTop: 8 }}>
        <button className="btn" onClick={() => setRows([...rows, { name: 'New', grade: 0, weight: 0 }])}>+ Add</button>
      </div>
      <Result>Weighted average: {weighted.toFixed(2)}%</Result>
    </Panel>
  );
}

export function FinalGrade() {
  const [current, setCurrent] = useState(75);
  const [weight, setWeight] = useState(40);
  const [desired, setDesired] = useState(85);
  const needed = (desired - current * (1 - weight / 100)) / (weight / 100);
  return (
    <Panel>
      <div className="grid-3">
        <Num label="Current grade %" value={current} onChange={setCurrent} />
        <Num label="Final exam weight %" value={weight} onChange={setWeight} />
        <Num label="Desired final grade %" value={desired} onChange={setDesired} />
      </div>
      <Result>You need {isFinite(needed) ? needed.toFixed(1) : '—'}% on the final exam.</Result>
    </Panel>
  );
}

const PCT_TO_GRADE = [[93, 'A'], [90, 'A-'], [87, 'B+'], [83, 'B'], [80, 'B-'], [77, 'C+'], [73, 'C'], [70, 'C-'], [67, 'D+'], [63, 'D'], [60, 'D-'], [0, 'F']];

export function PercentageToGrade() {
  const [pct, setPct] = useState(88);
  const g = PCT_TO_GRADE.find(([p]) => pct >= p)[1];
  return (
    <Panel>
      <Num label="Percentage" value={pct} onChange={setPct} />
      <Result>{pct}% → Grade {g}</Result>
    </Panel>
  );
}

export function ScientificCalculator() {
  const [expr, setExpr] = useState('');
  const [out, setOut] = useState('');
  const ALLOWED = /^[0-9+\-*/().,%\s^a-zA-Z]+$/;

  const calc = () => {
    if (!ALLOWED.test(expr)) {
      setOut('Invalid characters');
      return;
    }
    try {
      const js = expr
        .replace(/\^/g, '**')
        .replace(/sqrt\(/g, 'Math.sqrt(')
        .replace(/sin\(/g, 'Math.sin(')
        .replace(/cos\(/g, 'Math.cos(')
        .replace(/tan\(/g, 'Math.tan(')
        .replace(/log\(/g, 'Math.log10(')
        .replace(/ln\(/g, 'Math.log(')
        .replace(/pi/g, 'Math.PI')
        .replace(/e/g, 'Math.E');
      const result = Function(`"use strict"; return (${js});`)();
      setOut(String(result));
    } catch (e) {
      setOut('Error: ' + e.message);
    }
  };

  return (
    <Panel>
      <input className="input" value={expr} onChange={(e) => setExpr(e.target.value)} placeholder="e.g. sqrt(16) + 2^3" />
      <div className="row" style={{ marginTop: 12 }}>
        <button className="btn btn-primary" onClick={calc}>Calculate</button>
        <button className="btn" onClick={() => { setExpr(''); setOut(''); }}>Clear</button>
      </div>
      <Result>{out || 'Result will appear here.'}</Result>
    </Panel>
  );
}

const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));

export function FractionCalculator() {
  const [n1, setN1] = useState(1);
  const [d1, setD1] = useState(2);
  const [n2, setN2] = useState(1);
  const [d2, setD2] = useState(3);
  const [op, setOp] = useState('+');

  let rn = 0;
  let rd = 1;
  if (op === '+') { rn = n1 * d2 + n2 * d1; rd = d1 * d2; }
  if (op === '-') { rn = n1 * d2 - n2 * d1; rd = d1 * d2; }
  if (op === '*') { rn = n1 * n2; rd = d1 * d2; }
  if (op === '/') { rn = n1 * d2; rd = d1 * n2; }
  const g = gcd(rn, rd) || 1;
  rn /= g;
  rd /= g;

  return (
    <Panel>
      <div className="grid-2">
        <div className="row">
          <Num label="Numerator 1" value={n1} onChange={setN1} />
          <Num label="Denominator 1" value={d1} onChange={setD1} />
        </div>
        <div className="row">
          <Num label="Numerator 2" value={n2} onChange={setN2} />
          <Num label="Denominator 2" value={d2} onChange={setD2} />
        </div>
      </div>
      <Field label="Operation">
        <select value={op} onChange={(e) => setOp(e.target.value)} style={{ maxWidth: 120 }}>
          <option>+</option>
          <option>-</option>
          <option>*</option>
          <option>/</option>
        </select>
      </Field>
      <Result>{rn}/{rd} ≈ {(rn / rd).toFixed(4)}</Result>
    </Panel>
  );
}

export function QuadraticSolver() {
  const [a, setA] = useState(1);
  const [b, setB] = useState(-3);
  const [c, setC] = useState(2);
  const D = b * b - 4 * a * c;
  let out;
  if (a === 0) out = 'a cannot be 0 for a quadratic.';
  else if (D > 0) out = `Two real roots:\n x1 = ${((-b + Math.sqrt(D)) / (2 * a)).toFixed(4)}\n x2 = ${((-b - Math.sqrt(D)) / (2 * a)).toFixed(4)}`;
  else if (D === 0) out = `One real root: x = ${(-b / (2 * a)).toFixed(4)}`;
  else out = `Complex roots:\n x = ${(-b / (2 * a)).toFixed(4)} ± ${(Math.sqrt(-D) / (2 * a)).toFixed(4)}i`;
  return (
    <Panel>
      <div className="grid-3">
        <Num label="a" value={a} onChange={setA} />
        <Num label="b" value={b} onChange={setB} />
        <Num label="c" value={c} onChange={setC} />
      </div>
      <Result>{out}</Result>
    </Panel>
  );
}

const LAPLACE_TABLE = [
  [/^1$/, '1/s'],
  [/^t$/, '1/s^2'],
  [/^t\^?(\d+)$/, (m) => `${m[1]}!/s^${Number(m[1]) + 1}`],
  [/^e\^?\(?([-+]?\d*\.?\d*)t\)?$/, (m) => `1/(s - ${m[1] || 1})`],
  [/^sin\((\d*\.?\d*)t\)$/, (m) => `${m[1] || 1}/(s^2 + ${(m[1] || 1) ** 2})`],
  [/^cos\((\d*\.?\d*)t\)$/, (m) => `s/(s^2 + ${(m[1] || 1) ** 2})`],
];

export function LaplaceCalculator() {
  const [expr, setExpr] = useState('sin(2t)');
  const clean = expr.replace(/\s+/g, '');
  const found = LAPLACE_TABLE.find(([re]) => re.test(clean));
  const out = found
    ? typeof found[1] === 'function'
      ? found[1](clean.match(found[0]))
      : found[1]
    : 'Not in the built-in table. Try: 1, t, t^3, e^at, sin(at), cos(at).';
  return (
    <Panel>
      <input className="input" value={expr} onChange={(e) => setExpr(e.target.value)} />
      <Result>{`L{${expr}} = ${out}`}</Result>
    </Panel>
  );
}

const CONV = {
  length: { m: 1, km: 1000, cm: 0.01, mm: 0.001, mi: 1609.34, ft: 0.3048, in: 0.0254 },
  weight: { kg: 1, g: 0.001, lb: 0.453592, oz: 0.0283495 },
};

export function UnitConversionCalculator() {
  const [cat, setCat] = useState('length');
  const [from, setFrom] = useState('m');
  const [to, setTo] = useState('ft');
  const [val, setVal] = useState(1);
  const units = Object.keys(CONV[cat]);
  const out = (val * CONV[cat][from]) / CONV[cat][to];

  return (
    <Panel>
      <div className="grid-2">
        <Field label="Category">
          <select
            value={cat}
            onChange={(e) => {
              setCat(e.target.value);
              const u = Object.keys(CONV[e.target.value]);
              setFrom(u[0]);
              setTo(u[1]);
            }}
          >
            <option value="length">Length</option>
            <option value="weight">Weight</option>
          </select>
        </Field>
        <Num label="Value" value={val} onChange={setVal} />
        <Field label="From">
          <select value={from} onChange={(e) => setFrom(e.target.value)}>
            {units.map((u) => <option key={u}>{u}</option>)}
          </select>
        </Field>
        <Field label="To">
          <select value={to} onChange={(e) => setTo(e.target.value)}>
            {units.map((u) => <option key={u}>{u}</option>)}
          </select>
        </Field>
      </div>
      <Result>{val} {from} = {out.toFixed(6)} {to}</Result>
    </Panel>
  );
}