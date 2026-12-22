
"use client";

import { useEffect, useState } from "react";

type MarketData = {
  total_market_cap: {
    usd: number;
  };
  total_volume: {
    usd: number;
  };
  active_cryptocurrencies: number;
};

export default function MarketOverview() {
  const [market, setMarket] = useState<MarketData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState("");

  async function getMarketData() {
    try {
      setError("");

      const response = await fetch("/api/global");

      if (!response.ok) {
        throw new Error("Unable to fetch market data");
      }

      const data: MarketData = await response.json();

      setMarket(data);
      setLastUpdated(new Date().toLocaleTimeString());
    } catch {
      setError("Unable to load market statistics.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    getMarketData();

    const interval = setInterval(() => {
      getMarketData();
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  const formatMoney = (value: number) => {
    return (
      "$" +
      value.toLocaleString("en-US", {
        notation: "compact",
        maximumFractionDigits: 2,
      })
    );
  };

  if (loading) {
    return (
      <p className="p-10 text-center text-white">
        Loading market statistics...
      </p>
    );
  }

  if (error && !market) {
    return (
      <p className="p-10 text-center text-red-400">
        {error}
        <button
          onClick={() => {
            setLoading(true);
            getMarketData();
          }}
          className="ml-4 rounded bg-cyan-500 px-3 py-2 text-white"
        >
          Retry
        </button>
      </p>
    );
  }

  if (!market) return null;

  return (
    <section className="mx-auto max-w-7xl px-6 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white">
            Market Overview
          </h2>
          <p className="mt-2 text-slate-400">
            Track cryptocurrency prices and market movements.
          </p>
        </div>

        <button
          onClick={getMarketData}
          className="rounded-lg bg-cyan-500 px-4 py-2 font-semibold text-white hover:bg-cyan-600"
        >
          ↻ Refresh
        </button>
      </div>

      <p className="mt-3 text-xs text-slate-400">
        Last updated: {lastUpdated}
      </p>

      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
          <p className="text-sm text-slate-400">
            Total Market Cap
          </p>
          <h3 className="mt-3 text-2xl font-bold text-white">
            {formatMoney(market.total_market_cap.usd)}
          </h3>
          <p className="mt-2 text-cyan-400">
            Global cryptocurrency market
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
          <p className="text-sm text-slate-400">
            24h Trading Volume
          </p>
          <h3 className="mt-3 text-2xl font-bold text-white">
            {formatMoney(market.total_volume.usd)}
          </h3>
          <p className="mt-2 text-cyan-400">
            Global trading activity
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
          <p className="text-sm text-slate-400">
            Active Cryptocurrencies
          </p>
          <h3 className="mt-3 text-2xl font-bold text-white">
            {market.active_cryptocurrencies.toLocaleString("en-US")}
          </h3>
          <p className="mt-2 text-cyan-400">
            Active coins tracked
          </p>
        </div>
      </div>

      {error && (
        <p className="mt-4 text-sm text-red-400">
          Latest refresh failed. Showing previously loaded data.
        </p>
      )}
    </section>
  );
}
