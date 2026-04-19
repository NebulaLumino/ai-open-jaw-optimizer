import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

function getClient() {
  return new OpenAI({
    baseURL: "https://api.deepseek.com/v1",
    apiKey: process.env.OPENAI_API_KEY ?? "sk-dummy",
  });
}

export async function POST(req: NextRequest) {
  try {
    const { departureCity, destinations, dates, cabinClass } = await req.json();

    const prompt = `You are an AI multi-city and open-jaw flight optimizer. Find the most efficient and cheapest routing.

Trip Details:
- Departure City: ${departureCity}
- Multiple Destinations: ${destinations}
- Travel Dates: ${dates}
- Cabin Class: ${cabinClass}

Provide a comprehensive flight routing plan:
1. Best open-jaw/multi-city combinations with estimated total cost in USD
2. Breakdown of each leg: airline, route, estimated price, layover duration
3. Cheapest routing vs. fastest routing comparison
4. Layover optimization: cities that are worth extending a stopover in (48-72 hour breaks)
5. Carry-on friendly alternatives that avoid checked bag fees across all segments
6. Alliance partner airlines that service ${departureCity} to all ${destinations} efficiently
7. Best booking windows and days to fly for ${cabinClass} savings
8. Luggage logistics: checking bags at intermediate stops vs. carrying on

Format with markdown, include estimated prices, and bold the recommended routing.`;

    const client = getClient();
    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      max_tokens: 1200,
    });

    return NextResponse.json({ result: completion.choices[0].message.content });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
