// @ts-ignore Node filesystem types are not installed in this project.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { parseCsv } from "../src/trainer/parseCsv";
import { resample } from "../src/trainer/resample";
import { cleanSessions, groupSessions } from "../src/trainer/sessions";
import type { Candle } from "../src/trainer/types";

const IN = "raw-data";
const OUT = "public/data";
const FROM = "2019-01-01"; // keep files small: only this date onwards

const pad = (n: number) => String(n).padStart(2, "0");

// Same format as the raw files, so the app can reuse parseCsv
function toCsv(candles: Candle[]): string {
    const rows = candles.map((c) => {
        const time = `${pad(Math.floor(c.minutes / 60))}:${pad(c.minutes % 60)}:00+05:30`;
        return `${c.date} ${time},${c.open},${c.high},${c.low},${c.close},${c.volume}`;
    });
    return ["timestamp,open,high,low,close,volume", ...rows].join("\n");
}

mkdirSync(OUT, { recursive: true });
const symbols: string[] = [];

for (const file of readdirSync(IN).sort()) {
    if (!file.endsWith(".csv")) continue;
    const symbol = file.split("__")[0]!;

    const candles = parseCsv(readFileSync(`${IN}/${file}`, "utf8")).filter(
        (c) => c.date >= FROM,
    );
    const all = groupSessions(resample(candles, 5));
    const clean = cleanSessions(all);
    if (clean.length === 0) {
        console.log(`${symbol}: no usable sessions, skipped`);
        continue;
    }

    writeFileSync(
        `${OUT}/${symbol}.csv`,
        toCsv(clean.flatMap((s) => s.candles)),
    );
    symbols.push(symbol);
    console.log(
        `${symbol}: ${clean[0]!.date} to ${clean[clean.length - 1]!.date}, ` +
            `${clean.length} sessions kept, ${all.length - clean.length} dropped`,
    );
}

writeFileSync(`${OUT}/index.json`, JSON.stringify(symbols));
