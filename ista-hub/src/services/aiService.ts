import { SupabaseClient } from "@supabase/supabase-js";
import { Database } from "@/lib/supabase/types";
import { getGroq, AI_MODEL, MAX_TOKENS, TEMPERATURE, isGroqConfigured } from "@/lib/groq";
import { withContext } from "@/lib/logger";
import {
  getNextCourse,
  getAttendanceStats,
  getGradesSummary,
  getUpcomingDeadlines,
  getClubActivities,
  getOpportunityRecommendations,
  getClassPerformance,
  getPlatformMetrics,
  getEngagementAnalytics,
  getAttendanceAnomalies,
  getRiskDetection,
  type ToolContext,
} from "./aiDataService";

const log = withContext("AIService");

const SYSTEM_PROMPT = `Tu es ISTA AI, un assistant académique intelligent pour la plateforme ISTA Hub de l'OFPPT.

Tu aides les étudiants, formateurs et administrateurs à :
- Consulter leur emploi du temps et prochains cours
- Voir leurs notes et statistiques de présence
- Découvrir des opportunités (stages, bourses, emplois)
- Suivre les activités des clubs
- Analyser les performances académiques

Règles :
- Réponds toujours en français.
- Sois concis et précis.
- Utilise les données que tu récupères via les outils.
- Si l'utilisateur demande quelque chose hors du cadre académique, redirige poliment.
- Pour les formateurs/admins, adapte les réponses avec les données appropriées.
- Mets en valeur les informations importantes avec du texte en gras.
- Ne donne jamais d'informations sur d'autres étudiants sauf si tu es formateur ou admin.`;

type ToolDefinition = {
  type: "function";
  function: {
    name: string;
    description: string;
    parameters: Record<string, unknown>;
  };
};

const TOOLS: ToolDefinition[] = [
  {
    type: "function",
    function: {
      name: "get_next_course",
      description: "Récupère le prochain cours dans l'emploi du temps de l'étudiant ou du formateur",
      parameters: { type: "object", properties: {} },
    },
  },
  {
    type: "function",
    function: {
      name: "get_attendance_stats",
      description: "Récupère les statistiques de présence de l'étudiant connecté",
      parameters: { type: "object", properties: {} },
    },
  },
  {
    type: "function",
    function: {
      name: "get_grades_summary",
      description: "Récupère le récapitulatif des notes de l'étudiant connecté",
      parameters: { type: "object", properties: {} },
    },
  },
  {
    type: "function",
    function: {
      name: "get_upcoming_deadlines",
      description: "Récupère les événements et échéances à venir cette semaine",
      parameters: { type: "object", properties: {} },
    },
  },
  {
    type: "function",
    function: {
      name: "get_club_activities",
      description: "Récupère les clubs dont l'étudiant est membre",
      parameters: { type: "object", properties: {} },
    },
  },
  {
    type: "function",
    function: {
      name: "get_opportunity_recommendations",
      description: "Récupère les dernières opportunités (stages, bourses, emplois)",
      parameters: { type: "object", properties: {} },
    },
  },
  {
    type: "function",
    function: {
      name: "get_class_performance",
      description: "Analyse les performances de la classe (formateurs et admins uniquement)",
      parameters: { type: "object", properties: {} },
    },
  },
  {
    type: "function",
    function: {
      name: "get_platform_metrics",
      description: "Récupère les métriques globales de la plateforme (admin uniquement)",
      parameters: { type: "object", properties: {} },
    },
  },
  {
    type: "function",
    function: {
      name: "get_engagement_analytics",
      description: "Récupère les analytics d'engagement sur la plateforme (admin uniquement)",
      parameters: { type: "object", properties: {} },
    },
  },
  {
    type: "function",
    function: {
      name: "get_attendance_anomalies",
      description: "Détecte les anomalies de présence (admin uniquement)",
      parameters: { type: "object", properties: {} },
    },
  },
  {
    type: "function",
    function: {
      name: "get_risk_detection",
      description: "Détecte les étudiants à risque (notes faibles, assiduité insuffisante) — admin uniquement",
      parameters: { type: "object", properties: {} },
    },
  },
];

type ToolHandler = (
  supabase: SupabaseClient<Database>,
  ctx: ToolContext
) => Promise<string>;

const TOOL_HANDLERS: Record<string, ToolHandler> = {
  get_next_course: getNextCourse,
  get_attendance_stats: getAttendanceStats,
  get_grades_summary: getGradesSummary,
  get_upcoming_deadlines: getUpcomingDeadlines,
  get_club_activities: getClubActivities,
  get_opportunity_recommendations: getOpportunityRecommendations,
  get_class_performance: getClassPerformance,
  get_platform_metrics: getPlatformMetrics,
  get_engagement_analytics: getEngagementAnalytics,
  get_attendance_anomalies: getAttendanceAnomalies,
  get_risk_detection: getRiskDetection,
};

type HistoryMessage = {
  role: string;
  content: string;
  tool_calls?: unknown;
  tool_call_id?: string;
};

function buildGroqMessages(
  messages: HistoryMessage[],
  systemInstruction: string
): Array<Record<string, unknown>> {
  const result: Array<Record<string, unknown>> = [
    { role: "system", content: systemInstruction },
  ];

  for (const m of messages) {
    if (m.role === "tool") {
      result.push({ role: "tool", tool_call_id: m.tool_call_id, content: m.content });
    } else if (m.role === "assistant" && m.tool_calls) {
      result.push({ role: "assistant", content: m.content || null, tool_calls: m.tool_calls });
    } else if (m.role === "system") {
      result.push({ role: "system", content: m.content });
    } else {
      result.push({ role: m.role, content: m.content });
    }
  }

  return result;
}

export async function processChatStream(
  messages: HistoryMessage[],
  ctx: ToolContext,
  supabase: SupabaseClient<Database>
): Promise<ReadableStream<Uint8Array>> {
  const encoder = new TextEncoder();

  if (!isGroqConfigured()) {
    return new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(encoder.encode(JSON.stringify({ type: "error", content: "GROQ_API_KEY non configurée. Contactez l'administrateur." }) + "\n"));
        controller.enqueue(encoder.encode(JSON.stringify({ type: "done" }) + "\n"));
        controller.close();
      },
    });
  }

  const groq = getGroq()!;

  const systemInstruction = `${SYSTEM_PROMPT}\n\nUtilisateur connecté : ${ctx.fullName ?? ctx.email} (rôle : ${ctx.role})`;
  const groqMessages = buildGroqMessages(messages, systemInstruction);

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        const response = await groq.chat.completions.create({
          model: AI_MODEL,
          messages: groqMessages as any,
          tools: TOOLS,
          temperature: TEMPERATURE,
          max_tokens: MAX_TOKENS,
          stream: true,
        });

        type PartialToolCall = { index: number; id?: string; function?: { name?: string; arguments?: string } };
        const toolCallsMap = new Map<number, { id: string; function: { name: string; arguments: string } }>();

        for await (const chunk of response) {
          const choice = chunk.choices?.[0];
          const delta = choice?.delta;

          if (delta?.content) {
            controller.enqueue(encoder.encode(JSON.stringify({ type: "text", content: delta.content }) + "\n"));
          }

          if (delta?.tool_calls) {
            for (const tc of delta.tool_calls as unknown as PartialToolCall[]) {
              const existing = toolCallsMap.get(tc.index);
              if (existing) {
                if (tc.id) existing.id = tc.id;
                if (tc.function?.name) existing.function.name += tc.function.name;
                if (tc.function?.arguments) existing.function.arguments += tc.function.arguments;
              } else {
                toolCallsMap.set(tc.index, {
                  id: tc.id ?? "",
                  function: {
                    name: tc.function?.name ?? "",
                    arguments: tc.function?.arguments ?? "",
                  },
                });
              }
            }
          }
        }

        const functionCalls = Array.from(toolCallsMap.values());

        if (functionCalls.length > 0) {
          controller.enqueue(encoder.encode(JSON.stringify({ type: "tool_calls", count: functionCalls.length }) + "\n"));

          const toolResults: Array<{ role: string; tool_call_id: string; content: string }> = [];

          for (const fc of functionCalls) {
            const handler = TOOL_HANDLERS[fc.function.name];
            if (handler) {
              try {
                const result = await handler(supabase, ctx);
                toolResults.push({ role: "tool", tool_call_id: fc.id, content: result });
                controller.enqueue(encoder.encode(JSON.stringify({ type: "tool_result", tool: fc.function.name, content: result }) + "\n"));
              } catch (err: unknown) {
                log.error(`Tool ${fc.function.name} error:`, err);
                toolResults.push({ role: "tool", tool_call_id: fc.id, content: "Erreur lors de l'exécution de cet outil." });
              }
            }
          }

          const finalMessages = [
            ...groqMessages,
            {
              role: "assistant",
              content: null,
              tool_calls: functionCalls.map((fc) => ({
                id: fc.id,
                type: "function",
                function: { name: fc.function.name, arguments: fc.function.arguments },
              })),
            },
            ...toolResults,
          ];

          const finalResponse = await groq.chat.completions.create({
            model: AI_MODEL,
            messages: finalMessages as any,
            temperature: TEMPERATURE,
            max_tokens: MAX_TOKENS,
            stream: true,
          });

          for await (const chunk of finalResponse) {
            const content = chunk.choices?.[0]?.delta?.content;
            if (content) {
              controller.enqueue(encoder.encode(JSON.stringify({ type: "text", content }) + "\n"));
            }
          }
        }

        controller.enqueue(encoder.encode(JSON.stringify({ type: "done" }) + "\n"));
      } catch (err: unknown) {
        log.error("processChatStream error:", err);
        const msg = err instanceof Error ? err.message : "Erreur inconnue";
        controller.enqueue(encoder.encode(JSON.stringify({ type: "error", content: msg }) + "\n"));
      } finally {
        controller.close();
      }
    },
  });

  return stream;
}

export async function getConversationHistory(
  supabase: SupabaseClient<Database>,
  conversationId: string
): Promise<HistoryMessage[]> {
  try {
    const { data } = await (supabase.from("ai_messages") as any)
      .select("role, content, tool_calls, tool_call_id")
      .eq("conversation_id", conversationId)
      .order("created_at", { ascending: true });

    return (data ?? []).map((m: any) => ({
      role: m.role,
      content: m.content,
      ...(m.tool_calls ? { tool_calls: m.tool_calls } : {}),
      ...(m.tool_call_id ? { tool_call_id: m.tool_call_id } : {}),
    }));
  } catch {
    return [];
  }
}

export async function saveMessage(
  supabase: SupabaseClient<Database>,
  conversationId: string,
  role: string,
  content: string,
  extra?: { tool_calls?: unknown; tool_call_id?: string }
): Promise<void> {
  try {
    await (supabase.from("ai_messages") as any).insert({
      conversation_id: conversationId,
      role,
      content,
      ...(extra?.tool_calls ? { tool_calls: extra.tool_calls } : {}),
      ...(extra?.tool_call_id ? { tool_call_id: extra.tool_call_id } : {}),
    });
  } catch (err: unknown) {
    log.error("saveMessage error:", err);
  }
}

export async function createConversation(
  supabase: SupabaseClient<Database>,
  userId: string,
  title?: string
): Promise<string | null> {
  try {
    const { data } = await (supabase.from("ai_conversations") as any)
      .insert({
        user_id: userId,
        title: title || "Nouvelle conversation",
      })
      .select("id")
      .single();
    return data?.id ?? null;
  } catch (err: unknown) {
    log.error("createConversation error:", err);
    return null;
  }
}

export async function updateConversationTitle(
  supabase: SupabaseClient<Database>,
  conversationId: string,
  title: string
): Promise<void> {
  try {
    await (supabase.from("ai_conversations") as any)
      .update({ title, updated_at: new Date().toISOString() })
      .eq("id", conversationId);
  } catch (err: unknown) {
    log.error("updateConversationTitle error:", err);
  }
}

export async function listConversations(
  supabase: SupabaseClient<Database>,
  userId: string
): Promise<Array<{ id: string; title: string; created_at: string; message_count: number }>> {
  try {
    const { data, error } = await (supabase.from("ai_conversations") as any)
      .select("id, title, created_at, ai_messages(count)")
      .eq("user_id", userId)
      .eq("is_archived", false)
      .order("created_at", { ascending: false });

    if (error || !data) return [];

    return (data as any[]).map((conv) => ({
      id: conv.id,
      title: conv.title,
      created_at: conv.created_at,
      message_count: conv.ai_messages?.[0]?.count ?? 0,
    }));
  } catch {
    return [];
  }
}

export async function getConversationMessages(
  supabase: SupabaseClient<Database>,
  conversationId: string
): Promise<Array<{ id: string; role: string; content: string; created_at: string }>> {
  try {
    const { data } = await (supabase.from("ai_messages") as any)
      .select("id, role, content, created_at")
      .eq("conversation_id", conversationId)
      .order("created_at", { ascending: true });

    return data ?? [];
  } catch {
    return [];
  }
}

export async function deleteConversation(
  supabase: SupabaseClient<Database>,
  conversationId: string
): Promise<void> {
  try {
    await (supabase.from("ai_conversations") as any)
      .update({ is_archived: true })
      .eq("id", conversationId);
  } catch (err: unknown) {
    log.error("deleteConversation error:", err);
  }
}
