
"use client";

import { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

type PricePoint = {
  time: number;
  price: number;
};

export default function PriceChart({ coinId = "bitcoin" }: { coinId?: string }) {
  const [days, setDays] = useState("7");
  const [prices, setPrices] = useState<PricePoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function getPrices() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `/api/history?id=${encodeURIComponent(coinId)}&days=${days}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Unable to fetch price history");
        }

        const data = await response.json();

        if (!Array.isArray(data.prices)) {
          throw new Error("Invalid price history");
        }

        setPrices(
          data.prices.map((item: [number, number]) => ({
            time: item[0],
            price: item[1],
          }))
        );
      } catch (err) {
        if (err instanceof Error && err.name !== "AbortError") {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    getPrices();

    return () => controller.abort();
  }, [coinId, days]);

  return (
    <section className="mt-8 rounded-xl border border-slate-800 bg-slate-900 p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-bold text-white">
          Price History
        </h2>

        <div className="flex gap-2">
          {["1", "7", "30"].map((value) => (
            <button
              key={value}
              onClick={() => setDays(value)}
              className={`rounded-lg px-4 py-2 text-sm font-semibold ${
                days === value
                  ? "bg-cyan-500 text-white"
                  : "bg-slate-800 text-slate-300"
              }`}
            >
              {value === "1" ? "24H" : `${value}D`}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p className="py-16 text-center text-slate-400">
          Loading price chart...
        </p>
      ) : error ? (
        <p className="py-16 text-center text-red-400">{error}</p>
      ) : prices.length === 0 ? (
        <p className="py-16 text-center text-slate-400">
          No historical price data available.
        </p>
      ) : (
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={prices}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />

              <XAxis
                dataKey="time"
                tickFormatter={(value) =>
                  new Date(value).toLocaleDateString()
                }
                stroke="#94a3b8"
              />

              <YAxis
                domain={["auto", "auto"]}
                stroke="#94a3b8"
                tickFormatter={(value) => `$${value.toLocaleString()}`}
              />

              <Tooltip
                labelFormatter={(value) =>
                  new Date(Number(value)).toLocaleString()
                }
                formatter={(value) => [
                  `$${Number(value).toLocaleString("en-US", {
                    maximumFractionDigits: 2,
                  })}`,
                  "Price",
                ]}
              />

              <Line
                type="monotone"
                dataKey="price"
                stroke="#06b6d4"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
