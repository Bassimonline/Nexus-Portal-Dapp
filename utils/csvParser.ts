
import { Reading, ReadingUnit } from '../types';

export function parseCSV(text: string): Reading[] {
  const lines = text.trim().split(/\r?\n/);
  const headerLine = lines.shift()?.toLowerCase() ?? "";
  const headers = headerLine.split(",");

  const idxDate = headers.findIndex(h => h.includes("date"));
  const idxVol  = headers.findIndex(h => h.includes("volume") || h.includes("usage") || h.includes("consumption"));
  const idxUnit = headers.findIndex(h => h.includes("unit"));

  if (idxDate === -1 || idxVol === -1) {
    throw new Error("CSV must include at least 'date' and 'volume' columns.");
  }

  const readings: Reading[] = [];
  for (const line of lines) {
    const cols = line.split(",");
    if (cols.length < Math.max(idxDate, idxVol) + 1) continue;

    const rawDate = cols[idxDate]?.trim();
    const rawVol  = cols[idxVol]?.trim();
    const rawUnit = idxUnit >= 0 ? (cols[idxUnit]?.trim().toLowerCase() || "") : "";
    
    const date = new Date(rawDate);
    const volume = Number(rawVol);
    
    if (!isFinite(date.getTime()) || !isFinite(volume) || volume <= 0) {
      continue;
    }

    const unit: ReadingUnit = rawUnit === "m3" || rawUnit === "m³" ? "m3" : rawUnit === "l" ? "L" : "gal";

    readings.push({ date, volume, unit });
  }

  if (readings.length === 0) {
    throw new Error("No valid data rows found in the CSV file.");
  }
  
  return readings.sort((a, b) => a.date.getTime() - b.date.getTime());
}
