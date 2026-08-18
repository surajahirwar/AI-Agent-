import { NextResponse } from "next/server";
import { runTodoAgent } from "@/lib/agent";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const message = String(body.message ?? "").trim();

    if (!message) {
      return NextResponse.json(
        { error: "message is required" },
        { status: 400 }
      );
    }

    const result = await runTodoAgent(message);
    return NextResponse.json(result);
  } catch (error) {
    console.error("POST /api/agent", error);
    return NextResponse.json(
      { error: "Agent failed to process message" },
      { status: 500 }
    );
  }
}
