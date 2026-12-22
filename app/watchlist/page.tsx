
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Coin = {
  id: string;
  name: string;
  symbol: string;
  image: string;
  current_price: number;
  price_change_percentage_24h: number;
};

export default function WatchlistPage() {
  const [coins, setCoins] = useState<Coin[]>([]);
  const [watchlist, setWatchlist] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadWatchlist() {
      try {
        const saved = localStorage.getItem("crypto-watchlist");
        const savedIds: string[] = saved ? JSON.parse(saved) : [];

        setWatchlist(
          Array.isArray(savedIds)
            ? savedIds.filter((id) => typeof id === "string")
            : []
        );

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
        setError("Unable to load your watchlist.");
      } finally {
        setLoading(false);
      }
    }

    loadWatchlist();
  }, []);

  function removeCoin(coinId: string) {
    const updatedWatchlist = watchlist.filter(
      (id) => id !== coinId
    );

    setWatchlist(updatedWatchlist);

    localStorage.setItem(
      "crypto-watchlist",
      JSON.stringify(updatedWatchlist)
    );
  }

  const savedCoins = coins.filter((coin) =>
    watchlist.includes(coin.id)
  );

  if (loading) {
    return (
      <p className="p-10 text-center text-white">
        Loading your watchlist...
      </p>
    );
  }

  if (error) {
    return (
      <p className="p-10 text-center text-red-400">
        {error}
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
          ⭐ My Watchlist
        </h1>

        <p className="mt-2 text-slate-400">
          Your favourite cryptocurrencies in one place.
        </p>

        {savedCoins.length === 0 ? (

          <div className="mt-10 rounded-xl border border-slate-800 bg-slate-900 p-10 text-center">

            <h2 className="text-xl font-semibold">
              Your watchlist is empty
            </h2>

            <p className="mt-3 text-slate-400">
              Add your favourite cryptocurrencies from the dashboard.
            </p>

            <Link
              href="/"
              className="mt-6 inline-block rounded-lg bg-cyan-500 px-6 py-3 font-semibold text-white hover:bg-cyan-600"
            >
              Explore Cryptocurrencies
            </Link>

          </div>

        ) : (

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">

            {savedCoins.map((coin) => (

              <div
                key={coin.id}
                className="rounded-xl border border-slate-800 bg-slate-900 p-6"
              >

                <div className="flex items-center justify-between gap-3">

                  <Link
                    href={`/coin/${coin.id}`}
                    className="flex items-center gap-3"
                  >
                    <img
                      src={coin.image}
                      alt={coin.name}
                      className="h-10 w-10 rounded-full"
                    />

                    <div>
                      <h2 className="font-semibold">
                        {coin.name}
                      </h2>

                      <p className="text-sm uppercase text-slate-400">
                        {coin.symbol}
                      </p>
                    </div>
                  </Link>

                  <button
                    onClick={() => removeCoin(coin.id)}
                    className="text-xl text-red-400 hover:scale-110"
                    title="Remove from watchlist"
                    aria-label={`Remove ${coin.name} from watchlist`}
                  >
                    ✕
                  </button>

                </div>

                <Link href={`/coin/${coin.id}`}>

                  <h3 className="mt-6 text-2xl font-bold">
                    ${coin.current_price.toLocaleString("en-US", {
                      maximumFractionDigits: 6,
                    })}
                  </h3>

                  <p
                    className={`mt-2 text-sm font-semibold ${
                      coin.price_change_percentage_24h >= 0
                        ? "text-emerald-400"
                        : "text-red-400"
                    }`}
                  >
                    {coin.price_change_percentage_24h >= 0 ? "+" : ""}
                    {coin.price_change_percentage_24h.toFixed(2)}% (24h)
                  </p>

                </Link>

              </div>

            ))}

          </div>

        )}

        <p className="mt-8 text-sm text-slate-400">
          Saved cryptocurrencies: {savedCoins.length}
        </p>

      </div>

    </main>
  );
}
