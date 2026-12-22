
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

export default function CryptoList() {
  const [coins, setCoins] = useState<Coin[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("default");

  const [watchlist, setWatchlist] = useState<string[]>([]);
  const [showWatchlist, setShowWatchlist] = useState(false);

  // Load saved watchlist from browser storage
  useEffect(() => {
    const savedWatchlist = localStorage.getItem("crypto-watchlist");

    if (savedWatchlist) {
      try {
        const parsed = JSON.parse(savedWatchlist);

        if (Array.isArray(parsed)) {
          setWatchlist(parsed.filter(
            (id): id is string => typeof id === "string"
          ));
        }
      } catch {
        localStorage.removeItem("crypto-watchlist");
      }
    }
  }, []);

  // Save watchlist whenever it changes
  useEffect(() => {
    localStorage.setItem(
      "crypto-watchlist",
      JSON.stringify(watchlist)
    );
  }, [watchlist]);

  // Fetch cryptocurrency data
  useEffect(() => {
    async function getCoins() {
      try {
        const response = await fetch("/api/crypto");

        if (!response.ok) {
          throw new Error("Failed to fetch crypto prices");
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
          throw new Error("Invalid API response");
        }

        setCoins(data);
      } catch {
        setError("Unable to load cryptocurrency prices.");
      } finally {
        setLoading(false);
      }
    }

    getCoins();
  }, []);

  // Add or remove a coin from watchlist
  function toggleWatchlist(coinId: string) {
    setWatchlist((previous) =>
      previous.includes(coinId)
        ? previous.filter((id) => id !== coinId)
        : [...previous, coinId]
    );
  }

  // Search, filter and sort coins
  const filteredCoins = coins
    .filter((coin) =>
      coin.name.toLowerCase().includes(search.toLowerCase()) ||
      coin.symbol.toLowerCase().includes(search.toLowerCase())
    )
    .filter((coin) =>
      showWatchlist ? watchlist.includes(coin.id) : true
    )
    .sort((a, b) => {
      switch (sortBy) {
        case "low":
          return a.current_price - b.current_price;

        case "high":
          return b.current_price - a.current_price;

        case "gainers":
          return (
            b.price_change_percentage_24h -
            a.price_change_percentage_24h
          );

        case "losers":
          return (
            a.price_change_percentage_24h -
            b.price_change_percentage_24h
          );

        default:
          return 0;
      }
    });

  if (loading) {
    return (
      <p className="p-10 text-center text-white">
        Loading cryptocurrency prices...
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
    <section id="markets" className="mx-auto max-w-7xl px-6 py-8">

      <h2 className="text-2xl font-bold text-white">
        Live Cryptocurrency Prices
      </h2>

      <p className="mt-2 text-slate-400">
        Real market data powered by CoinGecko.
      </p>

      {/* Search and Sort */}
      <div className="mt-6 flex flex-col gap-4 sm:flex-row">

        <input
          type="text"
          placeholder="Search cryptocurrency..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none focus:border-cyan-400"
        />

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-white"
        >
          <option value="default">Default Order</option>
          <option value="low">Price: Low to High</option>
          <option value="high">Price: High to Low</option>
          <option value="gainers">Top Gainers</option>
          <option value="losers">Top Losers</option>
        </select>

      </div>

      {/* Watchlist Filter */}
      <div className="mt-6 flex gap-3">

        <button
          onClick={() => setShowWatchlist(false)}
          className={`rounded-lg px-5 py-2 font-semibold ${
            !showWatchlist
              ? "bg-cyan-500 text-white"
              : "bg-slate-800 text-slate-300"
          }`}
        >
          All Coins
        </button>

        <button
          onClick={() => setShowWatchlist(true)}
          className={`rounded-lg px-5 py-2 font-semibold ${
            showWatchlist
              ? "bg-cyan-500 text-white"
              : "bg-slate-800 text-slate-300"
          }`}
        >
          ⭐ Watchlist ({watchlist.length})
        </button>

      </div>

      {/* Cryptocurrency Cards */}
      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">

        {filteredCoins.map((coin) => (

          <div
            key={coin.id}
            className="rounded-xl border border-slate-800 bg-slate-900 p-6 transition hover:border-cyan-400 hover:scale-105"
          >

            <div className="flex items-center justify-between gap-2">

              <Link
                href={`/coin/${coin.id}`}
                className="flex min-w-0 items-center gap-3"
              >

                <img
                  src={coin.image}
                  alt={coin.name}
                  className="h-10 w-10 rounded-full"
                />

                <div>
                  <h3 className="font-semibold text-white">
                    {coin.name}
                  </h3>

                  <p className="text-sm uppercase text-slate-400">
                    {coin.symbol}
                  </p>
                </div>

              </Link>

              <button
                onClick={() => toggleWatchlist(coin.id)}
                aria-label={
                  watchlist.includes(coin.id)
                    ? `Remove ${coin.name} from watchlist`
                    : `Add ${coin.name} to watchlist`
                }
                title={
                  watchlist.includes(coin.id)
                    ? "Remove from Watchlist"
                    : "Add to Watchlist"
                }
                className="text-2xl text-yellow-400 hover:scale-125 transition"
              >
                {watchlist.includes(coin.id) ? "⭐" : "☆"}
              </button>

            </div>

            <Link href={`/coin/${coin.id}`}>

              <h3 className="mt-6 text-2xl font-bold text-white">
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

      {filteredCoins.length === 0 && (
        <p className="mt-10 text-center text-slate-400">
          {showWatchlist
            ? "Your watchlist is empty. Add coins using the ☆ button."
            : "No cryptocurrencies found."}
        </p>
      )}

      <p className="mt-6 text-sm text-slate-400">
        Showing {filteredCoins.length} of {coins.length} cryptocurrencies.
      </p>

    </section>
  );
}
