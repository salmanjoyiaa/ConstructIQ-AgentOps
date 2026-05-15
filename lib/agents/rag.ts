import { generateStructuredObject } from "@/lib/ai/provider";
import { demoDocuments, emptyRagResult } from "@/lib/data/demo";
import {
  ragSearchInputSchema,
  ragSearchOutputSchema,
  type RagSearchInput,
  type RagSearchOutput,
} from "@/lib/validators/agents";

type DocumentChunkMatch = {
  id: string;
  document_title: string;
  section: string;
  content: string;
  similarity: number;
};

function tokenize(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((token) => token.length > 2);
}

function keywordScore(query: string, content: string) {
  const queryTokens = tokenize(query);
  const contentTokens = new Set(tokenize(content));
  const hits = queryTokens.filter((token) => contentTokens.has(token)).length;

  if (queryTokens.length === 0) {
    return 0;
  }

  return hits / queryTokens.length;
}

export function searchDemoDocuments(input: RagSearchInput): RagSearchOutput {
  const citations = demoDocuments
    .map((document) => ({
      documentTitle: document.title,
      section: document.section,
      snippet: document.content,
      score: Math.min(
        0.98,
        keywordScore(input.query, `${document.title} ${document.type} ${document.content}`),
      ),
    }))
    .filter((citation) => citation.score > 0)
    .sort((left, right) => right.score - left.score)
    .slice(0, input.limit);

  if (citations.length === 0) {
    return emptyRagResult;
  }

  return {
    answer: `Based on ${citations[0].documentTitle}, ${citations[0].snippet}`,
    citations,
    followUpQuestions: [
      "Do you want a client-safe summary of this document answer?",
      "Should I convert this into a task or approval item?",
      "Do you want to search related contract clauses?",
    ],
    confidence: Math.max(0.62, citations[0].score),
  };
}

async function searchSupabaseDocumentChunks(
  input: RagSearchInput,
): Promise<RagSearchOutput | null> {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.SUPABASE_SERVICE_ROLE_KEY ||
    !process.env.OPENAI_API_KEY
  ) {
    return null;
  }

  const [{ embed }, { openai }, { createSupabaseAdminClient }] = await Promise.all([
    import("ai"),
    import("@ai-sdk/openai"),
    import("@/lib/supabase/server"),
  ]);
  const supabase = createSupabaseAdminClient();

  if (!supabase) {
    return null;
  }

  const embeddingModel = openai.embedding(
    process.env.OPENAI_EMBEDDING_MODEL ?? "text-embedding-3-small",
  );
  const { embedding } = await embed({
    model: embeddingModel,
    value: input.query,
  });
  const matchChunks = supabase.rpc as unknown as (
    fn: "match_document_chunks",
    args: {
      query_embedding: number[];
      match_count: number;
      filter_project_id: string | null;
    },
  ) => Promise<{ data: DocumentChunkMatch[] | null; error: Error | null }>;
  const { data, error } = await matchChunks("match_document_chunks", {
    query_embedding: embedding as number[],
    match_count: input.limit,
    filter_project_id: null,
  });

  if (error || !data || data.length === 0) {
    return null;
  }

  const citations = data.map((chunk) => ({
    documentTitle: chunk.document_title,
    section: chunk.section,
    snippet: chunk.content,
    score: Math.max(0, Math.min(1, chunk.similarity)),
  }));

  return {
    answer: `Based on ${citations[0].documentTitle}, ${citations[0].snippet}`,
    citations,
    followUpQuestions: [
      "Should this answer be turned into a client-safe update?",
      "Do you want to create an action item from this document finding?",
      "Should I search related project documents?",
    ],
    confidence: Math.max(0.62, citations[0].score),
  };
}

export async function runRagSearchAgent(rawInput: RagSearchInput) {
  const input = ragSearchInputSchema.parse(rawInput);
  const retrieval =
    (await searchSupabaseDocumentChunks(input)) ?? searchDemoDocuments(input);

  return generateStructuredObject({
    workflow: "rag-search",
    schema: ragSearchOutputSchema,
    system:
      "You answer construction document questions using only the supplied citations. If evidence is weak, say so. Return structured RAG output.",
    prompt: `Question: ${input.query}\nProject: ${input.project}\nRetrieved citations:\n${JSON.stringify(
      retrieval.citations,
      null,
      2,
    )}`,
    mock: () => retrieval,
  });
}
