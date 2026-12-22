
import Link from "next/link";

export default function Navbar() {
  return (
    <nav className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 bg-slate-950 px-6 py-5 text-white">

      <Link href="/" className="text-2xl font-bold">
        Crypto<span className="text-cyan-400">Tracker</span>
      </Link>

      <div className="flex flex-wrap items-center gap-4 text-sm font-semibold sm:gap-6">

        <Link href="/" className="transition hover:text-cyan-400">
          Dashboard
        </Link>

        <Link href="/#markets" className="transition hover:text-cyan-400">
          Markets
        </Link>

        <Link href="/watchlist" className="transition hover:text-cyan-400">
          ⭐ Watchlist
        </Link>

        <Link href="/portfolio" className="transition hover:text-cyan-400">
          Portfolio
        </Link>

      </div>

    </nav>
  );
}
