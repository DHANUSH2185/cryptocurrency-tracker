
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    const apiKey = process.env.COINGECKO_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "CoinGecko API key is missing" },
        { status: 500 }
      );
    }

    const { searchParams } = new URL(request.url);

    const id = searchParams.get("id") || "bitcoin";
    const days = searchParams.get("days") || "7";

    const allowedDays = ["1", "7", "30"];

    if (!allowedDays.includes(days)) {
      return NextResponse.json(
        { error: "Invalid days parameter" },
        { status: 400 }
      );
    }

    const response = await fetch(
      `https://api.coingecko.com/api/v3/coins/${encodeURIComponent(id)}/market_chart?vs_currency=usd&days=${days}`,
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
        { error: "Failed to fetch historical prices" },
        { status: response.status }
      );
    }

    const data = await response.json();

    return NextResponse.json(data);

  } catch {
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}
