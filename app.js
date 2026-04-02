import OpenAI from "openai";
import dotenv from "dotenv";

dotenv.config();

if (!process.env.OPENAI_API_KEY) {
  console.error("Missing OPENAI_API_KEY in environment or .env file.");
  process.exit(1);
}

const { Memory } = await import("mem0ai/oss");

const memory = new Memory({
  version: "v1.1",
  embedder: {
    provider: "openai",
    config: {
      apiKey: process.env.OPENAI_API_KEY,
      model: "text-embedding-3-small",
    },
  },
  vectorStore: {
    provider: "qdrant",
    config: {
      host: "localhost",
      port: 6333,
      collectionName: "memories",
      dimension: 1536,
    },
  },
  llm: {
    provider: "openai",
    config: {
      apiKey: process.env.OPENAI_API_KEY,
      baseURL: "https://api.openai.com/v1",
      model: "gpt-5-mini",
    },
  },
});

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

async function chat(query = "") {
  const trimmedQuery = query.trim();

  if (!trimmedQuery) {
    console.error('Usage: node app.js "your question"');
    process.exit(1);
  }

  try {
    const relevantMemories = await memory.search(trimmedQuery, {
      userId: "raghav",
    });
    const memStr = (relevantMemories?.results ?? [])
      .map((mem) => mem.memory ?? mem.data?.content ?? "")
      .filter(Boolean)
      .join("\n");
    const systemPrompt = `You are a helpful assistant. Here are some of your past memories:\n${memStr}`;

    const response = await client.chat.completions.create({
      model: "gpt-5-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: trimmedQuery },
      ],
    });
    const assistantMessage = response.choices[0]?.message?.content ?? "";

    await memory.add(
      [
        { role: "user", content: trimmedQuery },
        { role: "assistant", content: assistantMessage },
      ],
      { userId: "raghav" },
    );
    console.log(`Bot: ${assistantMessage}`);
    return;
  } catch (error) {
    console.error("Error during chat:", error);
    process.exitCode = 1;
    return;
  }
}

await chat(process.argv.slice(2).join(" "));
