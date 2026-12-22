
import Link from "next/link";
import PriceChart from "@/app/components/PriceChart";
export const instant = false;

type Props = {
  params: Promise<{
    id: string;
  }>;
};

export default async function CoinDetails({ params }: Props) {
  const { id } = await params;

  const response = await fetch(
    `https://api.coingecko.com/api/v3/coins/${id}`,
    { next: { revalidate: 60 } }
  );

  if (!response.ok) {
    return (
      <main className="min-h-screen bg-slate-950 p-10 text-white">
        <h1 className="text-2xl font-bold">
          Unable to load coin details.
        </h1>
        <Link href="/" className="mt-5 inline-block text-cyan-400">
          Back to Dashboard
        </Link>
      </main>
    );
  }

  const coin = await response.json();

  const price = coin.market_data.current_price.usd;
  const change = coin.market_data.price_change_percentage_24h;

  return (
    <main className="min-h-screen bg-slate-950 p-8 text-white">
      <div className="mx-auto max-w-5xl">

        <Link href="/" className="text-cyan-400">
          ← Back to Dashboard
        </Link>

        <div className="mt-8 rounded-xl border border-slate-800 bg-slate-900 p-8">

          <div className="flex items-center gap-4">
            <img
              src={coin.image.large}
              alt={coin.name}
              className="h-16 w-16"
            />

            <div>
              <h1 className="text-3xl font-bold">
                {coin.name}
              </h1>
              <p className="uppercase text-slate-400">
                {coin.symbol}
              </p>
            </div>
          </div>

          <h2 className="mt-8 text-4xl font-bold">
            ${price.toLocaleString("en-US")}
          </h2>

          <p className={change >= 0 ? "mt-3 text-emerald-400" : "mt-3 text-red-400"}>
            {change >= 0 ? "+" : ""}
            {change.toFixed(2)}% (24h)
          </p>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">

            <div className="rounded-lg bg-slate-800 p-5">
              <p className="text-slate-400">Market Cap</p>
              <h3 className="mt-2 text-xl font-bold">
                ${coin.market_data.market_cap.usd.toLocaleString("en-US")}
              </h3>
            </div>

            <div className="rounded-lg bg-slate-800 p-5">
              <p className="text-slate-400">24h Trading Volume</p>
              <h3 className="mt-2 text-xl font-bold">
                ${coin.market_data.total_volume.usd.toLocaleString("en-US")}
              </h3>
            </div>

            <div className="rounded-lg bg-slate-800 p-5">
              <p className="text-slate-400">24h High</p>
              <h3 className="mt-2 text-xl font-bold">
                ${coin.market_data.high_24h.usd.toLocaleString("en-US")}
              </h3>
            </div>

            <div className="rounded-lg bg-slate-800 p-5">
              <p className="text-slate-400">24h Low</p>
              <h3 className="mt-2 text-xl font-bold">
                ${coin.market_data.low_24h.usd.toLocaleString("en-US")}
              </h3>
            </div>

          </div>

        </div>
        <PriceChart coinId={id} />
      </div>
    </main>
  );
}
