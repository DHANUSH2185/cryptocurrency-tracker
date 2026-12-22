
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Coin = {
  id: string;
  name: string;
  symbol: string;
  image: string;
  current_price: number;
};

type Holding = {
  id: string;
  quantity: number;
  buyPrice: number;
};

export default function PortfolioPage() {
  const [coins, setCoins] = useState<Coin[]>([]);
  const [holdings, setHoldings] = useState<Holding[]>([]);
  const [coinId, setCoinId] = useState("bitcoin");
  const [quantity, setQuantity] = useState("");
  const [buyPrice, setBuyPrice] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("crypto-portfolio");

    if (saved) {
      try {
        const parsed = JSON.parse(saved);

        if (Array.isArray(parsed)) {
          setHoldings(parsed);
        }
      } catch {
        localStorage.removeItem("crypto-portfolio");
      }
    }

    async function getCoins() {
      try {
        const response = await fetch("/api/crypto");

        if (!response.ok) {
          throw new Error("Failed to fetch cryptocurrency data");
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
          throw new Error("Invalid API response");
        }

        setCoins(data);
      } catch {
        setError("Unable to load cryptocurrency data.");
      } finally {
        setLoading(false);
      }
    }

    getCoins();
  }, []);

  function saveHoldings(updated: Holding[]) {
    setHoldings(updated);
    localStorage.setItem(
      "crypto-portfolio",
      JSON.stringify(updated)
    );
  }

  function addHolding() {
    const quantityValue = Number(quantity);
    const priceValue = Number(buyPrice);

    if (
      !coinId ||
      !Number.isFinite(quantityValue) ||
      !Number.isFinite(priceValue) ||
      quantityValue <= 0 ||
      priceValue <= 0
    ) {
      alert("Please enter a valid quantity and purchase price.");
      return;
    }

    const newHolding: Holding = {
      id: coinId,
      quantity: quantityValue,
      buyPrice: priceValue,
    };

    saveHoldings([...holdings, newHolding]);

    setQuantity("");
    setBuyPrice("");
  }

  function removeHolding(index: number) {
    const updated = holdings.filter((_, i) => i !== index);
    saveHoldings(updated);
  }

  const totalInvestment = holdings.reduce(
    (total, holding) =>
      total + holding.quantity * holding.buyPrice,
    0
  );

  const currentValue = holdings.reduce((total, holding) => {
    const coin = coins.find((item) => item.id === holding.id);

    return total + holding.quantity * (coin?.current_price || 0);
  }, 0);

  const profitLoss = currentValue - totalInvestment;

  if (loading) {
    return (
      <p className="p-10 text-center text-white">
        Loading portfolio...
      </p>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-10 text-white">
      <div className="mx-auto max-w-7xl">

        <Link href="/" className="text-cyan-400 hover:underline">
          ← Back to Dashboard
        </Link>

        <h1 className="mt-8 text-3xl font-bold">
          My Crypto Portfolio
        </h1>

        <p className="mt-2 text-slate-400">
          Track your cryptocurrency investments.
        </p>

        {error && (
          <p className="mt-4 text-red-400">{error}</p>
        )}

        {/* Portfolio Summary */}
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-3">

          <div className="rounded-xl bg-slate-900 p-6">
            <p className="text-slate-400">Total Investment</p>
            <h2 className="mt-3 text-2xl font-bold">
              ${totalInvestment.toLocaleString("en-US", {
                maximumFractionDigits: 2,
              })}
            </h2>
          </div>

          <div className="rounded-xl bg-slate-900 p-6">
            <p className="text-slate-400">Current Value</p>
            <h2 className="mt-3 text-2xl font-bold">
              ${currentValue.toLocaleString("en-US", {
                maximumFractionDigits: 2,
              })}
            </h2>
          </div>

          <div className="rounded-xl bg-slate-900 p-6">
            <p className="text-slate-400">Profit / Loss</p>
            <h2 className={`mt-3 text-2xl font-bold ${
              profitLoss >= 0 ? "text-emerald-400" : "text-red-400"
            }`}>
              {profitLoss >= 0 ? "+" : "-"}$
              {Math.abs(profitLoss).toLocaleString("en-US", {
                maximumFractionDigits: 2,
              })}
            </h2>
          </div>

        </div>

        {/* Add Investment */}
        <div className="mt-8 rounded-xl border border-slate-800 bg-slate-900 p-6">

          <h2 className="text-xl font-bold">
            Add Investment
          </h2>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">

            <select
              value={coinId}
              onChange={(e) => setCoinId(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-3"
            >
              {coins.map((coin) => (
                <option key={coin.id} value={coin.id}>
                  {coin.name}
                </option>
              ))}
            </select>

            <input
              type="number"
              min="0"
              step="any"
              placeholder="Quantity purchased"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-3"
            />

            <input
              type="number"
              min="0"
              step="any"
              placeholder="Purchase price (USD)"
              value={buyPrice}
              onChange={(e) => setBuyPrice(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-3"
            />

          </div>

          <button
            onClick={addHolding}
            className="mt-5 rounded-lg bg-cyan-500 px-6 py-3 font-semibold hover:bg-cyan-600"
          >
            + Add Investment
          </button>

        </div>

        {/* Holdings */}
        <div className="mt-8 rounded-xl border border-slate-800 bg-slate-900 p-6">

          <h2 className="text-xl font-bold">
            My Holdings
          </h2>

          {holdings.length === 0 ? (
            <p className="mt-5 text-slate-400">
              No investments added yet.
            </p>
          ) : (

            <div className="mt-5 space-y-4">

              {holdings.map((holding, index) => {
                const coin = coins.find(
                  (item) => item.id === holding.id
                );

                if (!coin) return null;

                const value = holding.quantity * coin.current_price;
                const investment = holding.quantity * holding.buyPrice;
                const profit = value - investment;

                return (
                  <div
                    key={`${holding.id}-${index}`}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-lg bg-slate-800 p-4"
                  >

                    <div className="flex items-center gap-3">
                      <img
                        src={coin.image}
                        alt={coin.name}
                        className="h-10 w-10 rounded-full"
                      />

                      <div>
                        <h3 className="font-semibold">
                          {coin.name}
                        </h3>
                        <p className="text-sm text-slate-400">
                          Quantity: {holding.quantity}
                        </p>
                      </div>
                    </div>

                    <div>
                      <p className="text-sm text-slate-400">
                        Current Value
                      </p>
                      <p className="font-semibold">
                        ${value.toLocaleString("en-US", {
                          maximumFractionDigits: 2,
                        })}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-slate-400">
                        Profit / Loss
                      </p>
                      <p className={`font-semibold ${
                        profit >= 0 ? "text-emerald-400" : "text-red-400"
                      }`}>
                        {profit >= 0 ? "+" : "-"}$
                        {Math.abs(profit).toLocaleString("en-US", {
                          maximumFractionDigits: 2,
                        })}
                      </p>
                    </div>

                    <button
                      onClick={() => removeHolding(index)}
                      className="rounded-lg bg-red-500/10 px-4 py-2 text-red-400 hover:bg-red-500/20"
                    >
                      Remove
                    </button>

                  </div>
                );
              })}

            </div>
          )}

        </div>

      </div>
    </main>
  );
}
