
import Navbar from "./components/Navbar";
import MarketOverview from "./components/MarketOverview";
import CryptoList from "./components/CryptoList"; 

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950">
      <Navbar />
      <MarketOverview />
      <CryptoList />
    </main>
  );
}
