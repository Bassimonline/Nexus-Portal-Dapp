
import { Reading, ReadingUnit, BaselineResult } from '../types';
import { MONTH_LABELS } from '../constants';

export function computeBaselines(readings: Reading[], preferredUnit: ReadingUnit, minMonths = 24, maxMonths = 36): BaselineResult {
  if (!readings.length) {
    throw new Error("Cannot compute baseline with no readings.");
  }

  const convertReading = (r: Reading): Reading => {
    let volume = r.volume;
    if (r.unit === preferredUnit) {
      return { ...r, unit: preferredUnit };
    }
    if (r.unit === "gal") {
      if (preferredUnit === "L") volume *= 3.78541;
      else if (preferredUnit === "m3") volume *= 0.00378541;
    } else if (r.unit === "L") {
      if (preferredUnit === "gal") volume /= 3.78541;
      else if (preferredUnit === "m3") volume /= 1000;
    } else if (r.unit === "m3") {
      if (preferredUnit === "L") volume *= 1000;
      else if (preferredUnit === "gal") volume *= 264.172;
    }
    return { ...r, volume, unit: preferredUnit };
  };

  const data = readings.map(convertReading);

  const lastDate = data[data.length - 1].date;
  const uniqueMonths = Array.from(new Set(data.map(r => `${r.date.getFullYear()}-${r.date.getMonth()}`)));
  const availableMonths = uniqueMonths.length;
  
  const N = Math.min(availableMonths, Math.max(minMonths, Math.min(availableMonths, maxMonths)));

  const cutoff = new Date(lastDate);
  cutoff.setMonth(lastDate.getMonth() - N + 1);
  cutoff.setDate(1);
  cutoff.setHours(0, 0, 0, 0);

  const filtered = data.filter(r => r.date >= cutoff);

  const buckets = new Map<number, number[]>();
  for (const r of filtered) {
    const month = r.date.getMonth();
    if (!buckets.has(month)) buckets.set(month, []);
    buckets.get(month)!.push(r.volume);
  }

  const byMonth = MONTH_LABELS.map((label, month) => {
    const arr = buckets.get(month) || [];
    const avg = arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;
    return { month, label, avg: Number(avg.toFixed(2)) };
  });

  const validMonths = byMonth.filter(x => x.avg > 0);
  const overallAvgMonthly = validMonths.length
    ? Number((validMonths.reduce((a, b) => a + b.avg, 0) / validMonths.length).toFixed(2))
    : 0;

  return { byMonth, overallAvgMonthly, coverageMonths: N, unit: preferredUnit, readings: filtered };
}
