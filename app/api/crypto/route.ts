
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const apiKey = process.env.COINGECKO_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "CoinGecko API key is missing" },
        { status: 500 }
      );
    }

    const response = await fetch(
      "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=bitcoin,ethereum,solana,dogecoin&price_change_percentage=24h",
      {
        headers: {
          "x-cg-demo-api-key": apiKey,
        },
        next: {
          revalidate: 60,
        },
      }
    );

    if (!response.ok) {
      return NextResponse.json(
        { error: "Failed to fetch cryptocurrency data" },
        { status: response.status }
      );
    }

    const data = await response.json();

    return NextResponse.json(data);

  } catch {
    return NextResponse.json(
      { error: "Something went wrong while fetching data" },
      { status: 500 }
    );
  }
}
