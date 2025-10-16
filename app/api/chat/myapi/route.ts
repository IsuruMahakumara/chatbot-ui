import type { ServerRuntime } from "next"

export const runtime: ServerRuntime = "nodejs"

function extractText(content: any): string {
  if (typeof content === "string") return content
  if (Array.isArray(content)) {
    try {
      return content
        .map((part: any) => {
          if (typeof part === "string") return part
          if (part?.type === "text" && typeof part?.text === "string")
            return part.text
          if (part?.image_url?.url) return "[image]"
          return ""
        })
        .filter(Boolean)
        .join("\n")
    } catch {
      return ""
    }
  }
  return ""
}

export async function POST(request: Request) {
  try {
    const json = await request.json()
    const { chatSettings, messages } = json as {
      chatSettings: { prompt: string }
      messages: Array<{ role: string; content: any }>
    }

    // system_instruction: take first system message if present, else use prompt
    const firstMessage = messages?.[0]
    const systemInstruction =
      firstMessage?.role === "system"
        ? extractText(firstMessage?.content)
        : chatSettings?.prompt || ""

    // text: take the latest user message
    let userText = ""
    for (let i = messages.length - 1; i >= 0; i--) {
      const m = messages[i]
      if (m.role === "user") {
        userText = extractText(m.content)
        break
      }
    }

    const upstream = await fetch("http://localhost:8000/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: userText,
        system_instruction: systemInstruction
      })
    })

    if (!upstream.ok) {
      const errorText = await upstream.text()
      return new Response(
        JSON.stringify({
          message: `MyAPI error: ${errorText || upstream.statusText}`
        }),
        { status: upstream.status || 500 }
      )
    }

    let answerText = ""
    try {
      const data = await upstream.json()
      answerText =
        (data && (data.answer || data.output || data.text)) ||
        JSON.stringify(data)
    } catch {
      answerText = await upstream.text()
    }

    return new Response(answerText, {
      headers: { "Content-Type": "text/plain; charset=utf-8" }
    })
  } catch (error: any) {
    return new Response(
      JSON.stringify({
        message: error?.message || "Unexpected error in MyAPI route"
      }),
      { status: 500 }
    )
  }
}
