import React from 'react';
import { Handle, Position, useReactFlow } from 'reactflow';
import type { AgentData } from '@/types/flow';

export default function AgentNode({ data, id }: { data: AgentData; id: string }) {
  const { setNodes, setEdges } = useReactFlow();

  const removeSelf = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEdges((eds) => eds.filter((e) => e.source !== id && e.target !== id));
    setNodes((nds) => nds.filter((n) => n.id !== id));
  };

  return (
    <div style={{
      position: 'relative', padding: 12, background: '#f9fbff',
      border: '1px solid #cfe0ff', borderRadius: 12, width: 260
    }}>
      <button className="node-x" onClick={removeSelf} title="Delete">×</button>

      <strong>Agent</strong>
      <textarea
        style={{ width: '100%', marginTop: 8, minHeight: 80, borderRadius: 8, border: '1px solid #e5edff', padding: 8 }}
        value={data.system || ''}
        onChange={(e) => {
          const system = e.target.value;
          setNodes((nds) => nds.map((n) => (n.id === id ? { ...n, data: { ...(n.data as any), system } } : n)));
        }}
        placeholder="System prompt..."
      />
      <Handle type="target" position={Position.Left} />
      <Handle type="source" position={Position.Right} />
    </div>
  );
}
