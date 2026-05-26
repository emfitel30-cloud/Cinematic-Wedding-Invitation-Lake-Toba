import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

// Initialize Gemini SDK with recommended user agent for AI Studio
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

export async function POST(req: NextRequest) {
  try {
    const { relation, guestName, tone } = await req.json();

    if (!relation || !guestName) {
      return NextResponse.json(
        { error: "Relation and guest name are required properties." },
        { status: 400 }
      );
    }

    const prompt = `Write a beautiful, deeply touching, and spiritually majestic wedding blessing message for a young Batak Christian Protestant couple, Samuel Tambunan and Agnes Simanjuntak.
    The couple is getting married in HKBP Balige church, Lake Toba.
    
    The message is written on behalf of:
    - Guest Name: "${guestName}"
    - Relationship to the Couple: "${relation}"
    - Tone: "${tone || 'Warm & Deeply Spiritual'}"
    
    Requirements:
    1. Include an authentic Batak blessing proverb (Umpasa) translated or explained elegantly, or integrate highly traditional respectful terms like "Horas", "Gabe", "Pasupasu", "Denggan" appropriately.
    2. Maintain a sacred, Protestant spiritual undertone, reflecting God's eternal covenant, mutual love, and patience.
    3. Max target length: 140 words.
    4. Format the output with clear line-breaks making it look like an elegant cinematic poem or a letter fragment, starting directly with the greeting/heading. Do not use markdown bullet lists, just simple emotional paragraphs with elegant spacing.
    5. Do not write any introducion or explanation like "Here is your blessing:". Start directly with the blessing card content.`;

    // Query Gemini 3.5 Flash model
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        temperature: 0.82,
        systemInstruction: "You are a master of fine-art literature, specializing in Protestant Christian theology and traditional Batak cultural ceremonies (Umpasa, Adat) with a modern, elegant, poetic cinematic writing style.",
      }
    });

    const blessingText = response.text || "Kiranya Tuhan Yesus memberkati pernikahan Samuel dan Agnes menjadi keluarga yang harmonis dan dipenuhi suka cita surgawi di sepanjang hidup kalian. Horas!";

    return NextResponse.json({ text: blessingText });

  } catch (error: any) {
    console.error("Gemini API Error:", error);
    return NextResponse.json(
      { error: "Failed to generate wedding blessing. " + (error?.message || "") },
      { status: 500 }
    );
  }
}
