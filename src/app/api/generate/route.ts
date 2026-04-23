import { generateObject } from "ai";
import { anthropic } from "@ai-sdk/anthropic";
import { z } from "zod";
import type { TreeNode } from "@/types/tree";
import { CHILD_LEVEL } from "@/types/tree";
import { buildPrompt } from "@/lib/prompts";
import { getAncestryChain } from "@/lib/utils";

const responseSchema = z.object({
  children: z
    .array(
      z.object({
        label: z.string().describe("Concise label under 60 characters"),
        description: z
          .string()
          .describe("1-2 sentence description with rationale"),
      }),
    )
    .min(2)
    .max(3),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { nodeId, nodes } = body as {
      nodeId: string;
      nodes: Record<string, TreeNode>;
    };

    const node = nodes[nodeId];
    if (!node) {
      return Response.json({ error: "Node not found" }, { status: 404 });
    }

    const childLevel = CHILD_LEVEL[node.level];
    if (!childLevel) {
      return Response.json(
        { error: "Cannot explore leaf nodes" },
        { status: 400 },
      );
    }

    const ancestryChain = getAncestryChain(nodes, nodeId);
    const prompt = buildPrompt(ancestryChain, childLevel);

    const result = await generateObject({
      model: anthropic("claude-sonnet-4-20250514"),
      schema: responseSchema,
      prompt,
      temperature: 0.8,
    });

    return Response.json({
      children: result.object.children,
      level: childLevel,
    });
  } catch (error) {
    console.error("Generation error:", error);
    return Response.json(
      { error: "Failed to generate suggestions" },
      { status: 500 },
    );
  }
}
