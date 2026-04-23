import type { TreeNode } from "@/types/tree";
import { getAncestryChain } from "@/lib/utils";

const PROJECT_KEY = "PEN";

export async function POST(request: Request) {
  try {
    const { nodeId, nodes } = (await request.json()) as {
      nodeId: string;
      nodes: Record<string, TreeNode>;
    };

    const node = nodes[nodeId];
    if (!node) {
      return Response.json({ error: "Node not found" }, { status: 404 });
    }

    const baseUrl = process.env.JIRA_BASE_URL;
    const email = process.env.JIRA_EMAIL;
    const apiToken = process.env.JIRA_API_TOKEN;

    if (!baseUrl || !email || !apiToken) {
      return Response.json(
        { error: "Jira not configured. Set JIRA_BASE_URL, JIRA_EMAIL, and JIRA_API_TOKEN." },
        { status: 500 },
      );
    }

    const ancestry = getAncestryChain(nodes, nodeId);
    const contextLines = ancestry.map((n) => `${n.level}: ${n.label}`);

    const descriptionAdf = {
      version: 1,
      type: "doc",
      content: [
        {
          type: "heading",
          attrs: { level: 3 },
          content: [{ type: "text", text: "Context" }],
        },
        ...contextLines.map((line) => ({
          type: "paragraph",
          content: [{ type: "text", text: line }],
        })),
        ...(node.description
          ? [
              {
                type: "heading",
                attrs: { level: 3 },
                content: [{ type: "text", text: "Description" }],
              },
              {
                type: "paragraph",
                content: [{ type: "text", text: node.description }],
              },
            ]
          : []),
      ],
    };

    const auth = Buffer.from(`${email}:${apiToken}`).toString("base64");

    const res = await fetch(`${baseUrl}/rest/api/3/issue`, {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        fields: {
          project: { key: PROJECT_KEY },
          summary: node.label,
          description: descriptionAdf,
          issuetype: { name: "Story" },
        },
      }),
    });

    if (!res.ok) {
      const err = await res.text();
      console.error("Jira API error:", err);
      return Response.json(
        { error: "Failed to create Jira ticket" },
        { status: res.status },
      );
    }

    const data = await res.json();
    const key = data.key as string;
    const url = `${baseUrl}/browse/${key}`;

    return Response.json({ key, url });
  } catch (error) {
    console.error("Jira ticket creation error:", error);
    return Response.json(
      { error: "Failed to create Jira ticket" },
      { status: 500 },
    );
  }
}
