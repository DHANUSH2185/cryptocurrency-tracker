
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const apiKey = process.env.COINGECKO_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "API key is missing" },
        { status: 500 }
      );
    }

    const response = await fetch(
      "https://api.coingecko.com/api/v3/global",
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
        { error: "Unable to fetch global market data" },
        { status: response.status }
      );
    }

    const result = await response.json();

    return NextResponse.json(result.data);

  } catch {
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}
