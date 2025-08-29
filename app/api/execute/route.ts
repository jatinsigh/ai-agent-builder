import { NextRequest } from "next/server";

type NodeT = {
  id: string;
  type: string;
  data: any;
  position?: { x: number; y: number };
};
type EdgeT = { source: string; target: string };

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const nodes: NodeT[] = body?.nodes ?? [];
    const edges: EdgeT[] = body?.edges ?? [];

    if (!Array.isArray(nodes) || !Array.isArray(edges)) {
      return new Response(JSON.stringify({ error: "Invalid payload." }), { status: 400 });
    }

    const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
    const outgoing: Record<string, string[]> = {};
    const incoming: Record<string, string[]> = {};
    edges.forEach((e) => {
      (outgoing[e.source] ||= []).push(e.target);
      (incoming[e.target] ||= []).push(e.source);
    });

    const agent = nodes.find((n) => n.type === "agentNode");
    const outputs = nodes.filter((n) => n.type === "outputNode");
    if (!agent || outputs.length === 0) {
      return new Response(JSON.stringify({ error: "Need at least one Agent and one Output node." }), { status: 400 });
    }

    const agentTargets = outgoing[agent.id] || [];
    const connectedOutputId = agentTargets.find((tid) => byId[tid]?.type === "outputNode");
    if (!connectedOutputId) {
      return new Response(JSON.stringify({ error: "Connect Agent → Output with an edge." }), { status: 400 });
    }

    // Upstream BFS from agent
    const visited = new Set<string>();
    const queue: string[] = [agent.id];
    const upstreamIds = new Set<string>();
    while (queue.length) {
      const current = queue.shift()!;
      const preds = incoming[current] || [];
      for (const p of preds) {
        if (!visited.has(p)) { visited.add(p); upstreamIds.add(p); queue.push(p); }
      }
    }
    const upstream = [...upstreamIds].map((id) => byId[id]).filter(Boolean);

    const inputNodes = upstream.filter((n) => n.type === "inputNode");
    const fileNodes  = upstream.filter((n) => n.type === "fileNode");
    const toolNodes  = upstream.filter((n) => n.type === "toolNode");

    if (inputNodes.length === 0 && fileNodes.length === 0 && toolNodes.length === 0) {
      return new Response(JSON.stringify({ error: "Connect at least one Input/File/Tool → Agent." }), { status: 400 });
    }

    // Sort for determinism
    const order = (a: NodeT, b: NodeT) => {
      const ay = a.position?.y ?? 0, by = b.position?.y ?? 0;
      if (ay !== by) return ay - by;
      const ax = a.position?.x ?? 0, bx = b.position?.x ?? 0;
      return ax - bx;
    };
    inputNodes.sort(order); fileNodes.sort(order); toolNodes.sort(order);

    // Execute tool nodes (GET fetch); build messages
    const system = (agent.data?.system || "You are a helpful assistant.") as string;
    const messages: Array<{ role: "system" | "user"; content: string }> = [{ role: "system", content: system }];

    for (const n of inputNodes) {
      const t = String(n.data?.value || "").trim();
      if (t) messages.push({ role: "user", content: t });
    }

    for (const n of fileNodes) {
      const name = n.data?.name ? ` (${n.data.name})` : "";
      const t = String(n.data?.text || "").trim();
      if (t) messages.push({ role: "user", content: `File${name}:\n${t.slice(0, 4000)}` });
    }

    // run tools server-side to avoid CORS
    const updatedTools: NodeT[] = [];
    for (const n of toolNodes) {
      const url = String(n.data?.url || "").trim();
      if (!url) {
        updatedTools.push({ ...n, data: { ...n.data, status: "No URL set", preview: "" } });
        continue;
      }
      try {
        const res = await fetch(url, { method: "GET" });
        const contentType = res.headers.get("content-type") || "";
        let raw = "";
        if (contentType.includes("application/json")) {
          const json = await res.json();
          raw = JSON.stringify(json);
        } else {
          raw = await res.text();
        }
        const preview = raw.slice(0, 400);
        messages.push({ role: "user", content: `Tool (${url}) result:\n${raw.slice(0, 4000)}` });
        updatedTools.push({ ...n, data: { ...n.data, status: res.ok ? "OK" : `HTTP ${res.status}`, preview } });
      } catch (e: any) {
        updatedTools.push({ ...n, data: { ...n.data, status: `Error: ${e.message}`, preview: "" } });
      }
    }

    if (messages.length === 1) {
      return new Response(JSON.stringify({ error: "Your inputs are empty. Provide text, file, or tool." }), { status: 400 });
    }

    // Call OpenAI or mock
    const apiKey = process.env.OPENAI_API_KEY as string | undefined;
    let resultText: string | null = null;
    if (apiKey) {
      try {
        const res = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
          body: JSON.stringify({ model: "gpt-4o-mini", messages, temperature: 0.2 }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error?.message || "OpenAI API error.");
        resultText = data?.choices?.[0]?.message?.content ?? null;
      } catch { resultText = null; }
    }

    if (!resultText) {
      const preview = messages.slice(1).map((m, i) => `#${i + 1} ${m.content.slice(0, 80).replace(/\n/g, " ")}`).join("\n");
      resultText = `🔧 Mock Response\nContext messages:\n${preview}\n\n(Echo summary) Inputs include text, files, and tool results.`;
    }

    // return output and patched tool nodes (so UI can show status/preview)
    return new Response(JSON.stringify({
      output: resultText,
      patch: updatedTools.map(t => ({ id: t.id, data: t.data })),
    }), { status: 200 });
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e.message || "Unexpected error" }), { status: 500 });
  }
}
