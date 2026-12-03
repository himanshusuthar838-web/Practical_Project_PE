import { useEffect, useState } from 'react';
import {
  Activity,
  AlertCircle,
  Moon,
  RotateCcw,
  Sun,
  Ruler,
  Scale,
} from 'lucide-react';

type UnitSystem = 'metric' | 'imperial';
type Category = 'Underweight' | 'Normal' | 'Overweight' | 'Obese';

interface Result {
  bmi: number;
  category: Category;
}

const CATEGORY_STYLES: Record<Category, { text: string; badge: string; ring: string }> = {
  Underweight: {
    text: 'text-yellow-600 dark:text-yellow-400',
    badge: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-500/15 dark:text-yellow-300',
    ring: 'ring-yellow-400/50 dark:ring-yellow-400/30',
  },
  Normal: {
    text: 'text-emerald-600 dark:text-emerald-400',
    badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300',
    ring: 'ring-emerald-400/50 dark:ring-emerald-400/30',
  },
  Overweight: {
    text: 'text-yellow-600 dark:text-yellow-400',
    badge: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-500/15 dark:text-yellow-300',
    ring: 'ring-yellow-400/50 dark:ring-yellow-400/30',
  },
  Obese: {
    text: 'text-red-600 dark:text-red-400',
    badge: 'bg-red-100 text-red-800 dark:bg-red-500/15 dark:text-red-300',
    ring: 'ring-red-400/50 dark:ring-red-400/30',
  },
};

function categorize(bmi: number): Category {
  if (bmi < 18.5) return 'Underweight';
  if (bmi < 25) return 'Normal';
  if (bmi < 30) return 'Overweight';
  return 'Obese';
}

export default function App() {
  const [dark, setDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const saved = localStorage.getItem('bmi-theme');
    if (saved) return saved === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('bmi-theme', dark ? 'dark' : 'light');
  }, [dark]);

  const [units, setUnits] = useState<UnitSystem>('metric');
  const [weight, setWeight] = useState('');
  const [heightCm, setHeightCm] = useState('');
  const [feet, setFeet] = useState('');
  const [inches, setInches] = useState('');
  const [error, setError] = useState('');
  const [result, setResult] = useState<Result | null>(null);

  const switchUnits = (next: UnitSystem) => {
    if (next === units) return;
    setUnits(next);
    setError('');
    setResult(null);
  };

  const calculate = () => {
    setError('');
    setResult(null);

    let bmi: number;

    if (units === 'metric') {
      const kg = parseFloat(weight.trim().replace(',', '.'));
      const cm = parseFloat(heightCm.trim().replace(',', '.'));
      if (!weight.trim() || !heightCm.trim() || isNaN(kg) || isNaN(cm)) {
        setError('Please enter both your weight and height.');
        return;
      }
      if (kg < 10 || kg > 500 || cm < 50 || cm > 280) {
        setError('Please enter realistic values (weight 10-500 kg, height 50-280 cm).');
        return;
      }
      bmi = kg / Math.pow(cm / 100, 2);
    } else {
      const lbs = parseFloat(weight.trim().replace(',', '.'));
      const ft = parseFloat(feet.trim().replace(',', '.'));
      const ins = inches.trim() === '' ? 0 : parseFloat(inches.trim().replace(',', '.'));
      if (!weight.trim() || !feet.trim() || isNaN(lbs) || isNaN(ft) || isNaN(ins)) {
        setError('Please enter your weight and height (feet are required).');
        return;
      }
      if (lbs < 22 || lbs > 1100 || ft < 2 || ft > 9 || ins < 0 || ins >= 12) {
        setError('Please enter realistic values (weight 22-1100 lbs, feet 2-9, inches 0-11).');
        return;
      }
      const totalMeters = (ft * 12 + ins) * 0.0254;
      bmi = (lbs * 0.45359237) / Math.pow(totalMeters, 2);
    }

    setResult({ bmi: Math.round(bmi * 10) / 10, category: categorize(bmi) });
  };

  const reset = () => {
    setWeight('');
    setHeightCm('');
    setFeet('');
    setInches('');
    setError('');
    setResult(null);
  };

  const style = result ? CATEGORY_STYLES[result.category] : null;

  const inputClasses =
    'w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 placeholder-gray-400 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/30 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-teal-400';

  return (
    <div className="min-h-screen bg-gradient-to-b from-teal-50 via-gray-50 to-gray-100 px-4 py-10 font-sans transition-colors duration-300 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800">
      <div className="mx-auto flex w-full max-w-md flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-teal-600 dark:text-teal-400">
            <Activity className="h-6 w-6" />
            <span className="text-lg font-bold tracking-tight">BMI Calculator</span>
          </div>
          <button
            type="button"
            onClick={() => setDark((d) => !d)}
            aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="rounded-full border border-gray-300 bg-white p-2 text-gray-600 shadow-sm transition hover:bg-gray-50 hover:text-gray-900 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white"
          >
            {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
        </div>

        <div className="rounded-3xl border border-gray-200 bg-white/90 p-6 shadow-xl shadow-gray-300/30 backdrop-blur sm:p-8 dark:border-slate-700 dark:bg-slate-800/80 dark:shadow-black/30">
          {/* Unit toggle */}
          <div className="mb-6 grid grid-cols-2 gap-1 rounded-2xl bg-gray-100 p-1 dark:bg-slate-700/70">
            {(['metric', 'imperial'] as const).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => switchUnits(u)}
                className={`rounded-xl px-4 py-2 text-sm font-semibold capitalize transition ${
                  units === u
                    ? 'bg-white text-teal-600 shadow dark:bg-slate-900 dark:text-teal-400'
                    : 'text-gray-500 hover:text-gray-800 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {u === 'metric' ? 'Metric (kg, cm)' : 'Imperial (lbs, ft/in)'}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              calculate();
            }}
            className="flex flex-col gap-4"
            noValidate
          >
            <label className="flex flex-col gap-1.5">
              <span className="flex items-center gap-1.5 text-sm font-medium text-gray-700 dark:text-slate-300">
                <Scale className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                Weight ({units === 'metric' ? 'kg' : 'lbs'})
              </span>
              <input
                type="number"
                inputMode="decimal"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder={units === 'metric' ? 'e.g. 70' : 'e.g. 155'}
                className={inputClasses}
              />
            </label>

            {units === 'metric' ? (
              <label className="flex flex-col gap-1.5">
                <span className="flex items-center gap-1.5 text-sm font-medium text-gray-700 dark:text-slate-300">
                  <Ruler className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                  Height (cm)
                </span>
                <input
                  type="number"
                  inputMode="decimal"
                  value={heightCm}
                  onChange={(e) => setHeightCm(e.target.value)}
                  placeholder="e.g. 175"
                  className={inputClasses}
                />
              </label>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1.5">
                  <span className="flex items-center gap-1.5 text-sm font-medium text-gray-700 dark:text-slate-300">
                    <Ruler className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                    Height (ft)
                  </span>
                  <input
                    type="number"
                    inputMode="numeric"
                    value={feet}
                    onChange={(e) => setFeet(e.target.value)}
                    placeholder="e.g. 5"
                    className={inputClasses}
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-sm font-medium text-gray-700 dark:text-slate-300">
                    Inches
                  </span>
                  <input
                    type="number"
                    inputMode="numeric"
                    value={inches}
                    onChange={(e) => setInches(e.target.value)}
                    placeholder="e.g. 9"
                    className={inputClasses}
                  />
                </label>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="mt-1 flex gap-3">
              <button
                type="submit"
                className="flex-1 rounded-xl bg-teal-600 px-4 py-3 text-sm font-semibold text-white shadow-md shadow-teal-600/25 transition hover:bg-teal-500 active:scale-[0.98] dark:bg-teal-500 dark:hover:bg-teal-400"
              >
                Calculate
              </button>
              <button
                type="button"
                onClick={reset}
                className="flex items-center justify-center gap-2 rounded-xl border border-gray-300 px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 active:scale-[0.98] dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
              >
                <RotateCcw className="h-4 w-4" />
                Reset
              </button>
            </div>
          </form>

          {result && style && (
            <div
              className={`mt-6 flex flex-col items-center gap-2 rounded-2xl bg-gray-50 p-6 text-center ring-1 transition-all dark:bg-slate-700/40 ${style.ring}`}
            >
              <span className="text-sm font-medium text-gray-500 dark:text-slate-400">
                Your BMI
              </span>
              <span className={`text-5xl font-extrabold tracking-tight ${style.text}`}>
                {result.bmi.toFixed(1)}
              </span>
              <span
                className={`mt-1 rounded-full px-4 py-1 text-sm font-semibold ${style.badge}`}
              >
                {result.category}
              </span>
            </div>
          )}
        </div>

        <p className="px-2 text-center text-xs leading-relaxed text-gray-500 dark:text-slate-400">
          This calculator is for informational purposes only and is not medical
          advice. BMI does not account for muscle mass, age, or body
          composition — consult a healthcare professional for personal guidance.
        </p>
      </div>
    </div>
  );
}
