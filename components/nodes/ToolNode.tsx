import React from "react";
import { Handle, Position, useReactFlow } from "reactflow";
import type { ToolData } from "@/types/flow";

export default function ToolNode({ data, id }: { data: ToolData; id: string }) {
  const { setNodes, setEdges } = useReactFlow();

  const update = (patch: Partial<ToolData>) => {
    setNodes((nds) => nds.map((n) => n.id === id ? { ...n, data: { ...(n.data as any), ...patch } } : n));
  };

  const removeSelf = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEdges((eds) => eds.filter((e) => e.source !== id && e.target !== id));
    setNodes((nds) => nds.filter((n) => n.id !== id));
  };

  return (
    <div style={{ position: 'relative', padding: 12, background: "#f5fbff", border: "1px solid #cfeeff", borderRadius: 12, width: 360 }}>
      <button className="node-x" onClick={removeSelf} title="Delete">×</button>

      <strong>Tool / API</strong>
      <div style={{ display: 'grid', gridTemplateColumns: '100px 1fr', gap: 8, marginTop: 8 }}>
        <label style={{ alignSelf: 'center' }}>Method</label>
        <select
          className="input"
          value={data.method || 'GET'}
          onChange={(e) => update({ method: e.target.value as ToolData['method'] })}
        >
          <option>GET</option>
          <option>POST</option>
        </select>

        <label style={{ alignSelf: 'center' }}>URL</label>
        <input
          className="input"
          value={data.url || ""}
          onChange={(e) => update({ url: e.target.value })}
          placeholder="https://api.example.com/data"
        />

        <label style={{ alignSelf: 'start', marginTop: 6 }}>Headers (JSON)</label>
        <textarea
          className="input"
          style={{ minHeight: 60 }}
          value={data.headers || ""}
          onChange={(e) => update({ headers: e.target.value })}
          placeholder='{"Authorization":"Bearer ..."}'
        />

        <label style={{ alignSelf: 'start', marginTop: 6, opacity: (data.method || 'GET') === 'GET' ? 0.5 : 1 }}>
          Body (JSON)
        </label>
        <textarea
          className="input"
          style={{ minHeight: 80 }}
          value={data.body || ""}
          onChange={(e) => update({ body: e.target.value })}
          placeholder='{"query":"hello"}'
          disabled={(data.method || 'GET') === 'GET'}
        />
      </div>

      <div style={{ marginTop: 8, fontSize: 12, color: "#0a5565" }}>
        {data.status || "Connect to Agent; executed on Run"}
      </div>
      {data.preview && (
        <pre style={{ whiteSpace: "pre-wrap", maxHeight: 140, overflow: "auto", background: "#eef9ff", padding: 8, borderRadius: 8, border: "1px solid #d7f0ff", marginTop: 8 }}>
          {data.preview}
        </pre>
      )}

      <Handle type="target" position={Position.Left} />
      <Handle type="source" position={Position.Right} />
    </div>
  );
}
