import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { applyRateLimit, RATE_LIMITS, logRateLimitEvent } from "@/lib/rate-limit";
import { logger } from "@/lib/logger";
import { logAuditEvent } from "@/lib/audit";
import {
  processChatStream,
  getConversationHistory,
  saveMessage,
  createConversation,
  updateConversationTitle,
} from "@/services/aiService";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

    const { data: profile } = await supabase
      .from("profiles")
      .select("role, full_name, email")
      .eq("id", user.id)
      .single() as unknown as { data: { role: string; full_name: string; email: string } | null };

    if (!profile) return NextResponse.json({ error: "Profil introuvable" }, { status: 404 });

    const rateCheck = await applyRateLimit(request, user.id, profile.role, RATE_LIMITS.ai);
    if (!rateCheck.passed) {
      await logRateLimitEvent(rateCheck.identifier, "/api/ai/chat", "blocked", user.id);
      return rateCheck.response!;
    }

    const payload = await request.json();
    const { message, conversation_id } = payload;

    if (!message?.trim()) {
      return NextResponse.json({ error: "Message requis" }, { status: 400 });
    }

    let convId = conversation_id;
    if (!convId) {
      const id = await createConversation(supabase, user.id, message.slice(0, 60));
      if (!id) return NextResponse.json({ error: "Erreur de création" }, { status: 500 });
      convId = id;
    }

    await saveMessage(supabase, convId, "user", message);

    const history = await getConversationHistory(supabase, convId);

    const ctx = {
      userId: user.id,
      role: profile.role,
      fullName: profile.full_name,
      email: profile.email,
    };

    const stream = await processChatStream(history, ctx, supabase);

    const reader = stream.getReader();
    const decoder = new TextDecoder();

    let fullResponse = "";

    const responseStream = new ReadableStream({
      async start(controller) {
        const encoder = new TextEncoder();
        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const text = decoder.decode(value, { stream: true });
            const lines = text.split("\n").filter(Boolean);

            for (const line of lines) {
              try {
                const parsed = JSON.parse(line);
                if (parsed.type === "text") {
                  fullResponse += parsed.content;
                } else if (parsed.type === "tool_result") {
                  fullResponse += parsed.content;
                } else if (parsed.type === "error") {
                  controller.enqueue(encoder.encode(JSON.stringify({ type: "error", content: parsed.content }) + "\n"));
                }
              } catch {
                controller.enqueue(encoder.encode(JSON.stringify({ type: "text", content: text }) + "\n"));
                fullResponse += text;
              }
            }

            controller.enqueue(value);
          }

          if (fullResponse) {
            await updateConversationTitle(supabase, convId, message.slice(0, 60));
            await saveMessage(supabase, convId, "assistant", fullResponse);

            controller.enqueue(encoder.encode(JSON.stringify({ type: "conv_id", content: convId }) + "\n"));
          }

          controller.enqueue(new TextEncoder().encode(JSON.stringify({ type: "done" }) + "\n"));
        } catch (err) {
          logger.error("[AI Chat] Stream error:", err);
          controller.enqueue(encoder.encode(JSON.stringify({ type: "error", content: "Erreur de streaming" }) + "\n"));
        } finally {
          controller.close();
        }
      },
    });

    return new Response(responseStream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (err: unknown) {
    logger.error("[AI Chat] Error:", err);
    return NextResponse.json(
      { error: "Une erreur interne est survenue." },
      { status: 500 }
    );
  }
}
