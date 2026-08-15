import { GoogleGenAI } from "@google/genai";
import type { Config } from "@netlify/functions";
import { parseSignsModelText, signsPrompt } from "../../src/lib/signs";

const MAX_IMAGE_CHARS = 4_800_000;
const MODEL = "gemini-2.5-flash";

function jsonError(message: string, status: number) {
  return Response.json({ error: message, sales: [] }, { status });
}

export default async (req: Request) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  let body: {
    image?: unknown;
    mimeType?: unknown;
    city?: unknown;
    zip?: unknown;
    windowStart?: unknown;
    windowEnd?: unknown;
  };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return jsonError("photo required", 400);
  }

  const image = typeof body.image === "string" ? body.image.replace(/\s+/g, "") : "";
  if (!image) return jsonError("photo required", 400);
  if (image.length > MAX_IMAGE_CHARS) {
    return jsonError("photo too large", 413);
  }

  const mimeType =
    typeof body.mimeType === "string" && /^image\/(jpeg|jpg|png|webp|gif|heic)$/i.test(body.mimeType)
      ? body.mimeType.toLowerCase() === "image/jpg"
        ? "image/jpeg"
        : body.mimeType.toLowerCase()
      : "image/jpeg";

  const prompt = signsPrompt({
    city: typeof body.city === "string" ? body.city : "",
    zip: typeof body.zip === "string" ? body.zip : "",
    windowStart: typeof body.windowStart === "string" ? body.windowStart : "",
    windowEnd: typeof body.windowEnd === "string" ? body.windowEnd : "",
  });

  try {
    const ai = new GoogleGenAI({});
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: [
        { inlineData: { mimeType, data: image } },
        { text: prompt },
      ],
      config: {
        temperature: 0.1,
        maxOutputTokens: 2048,
        responseMimeType: "application/json",
      },
    });

    const sales = parseSignsModelText(response.text ?? "");
    return Response.json({
      sales,
      source: "ai",
      note:
        sales.length > 0
          ? `AI read ${sales.length} sale${sales.length === 1 ? "" : "s"} from the signs. Fix any address before routing.`
          : "AI did not find a street on those signs.",
    });
  } catch {
    return jsonError("sign reader unavailable", 503);
  }
};

export const config: Config = {
  path: "/api/signs",
};
