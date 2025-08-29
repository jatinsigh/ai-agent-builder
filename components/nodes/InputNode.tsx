import React from 'react';
import { Handle, Position, useReactFlow } from 'reactflow';
import type { InputData } from '@/types/flow';

export default function InputNode({ data, id }: { data: InputData; id: string }) {
  const { setNodes, setEdges } = useReactFlow();

  const removeSelf = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEdges((eds) => eds.filter((e) => e.source !== id && e.target !== id));
    setNodes((nds) => nds.filter((n) => n.id !== id));
  };

  return (
    <div style={{
      position: 'relative', padding: 12, background: 'white',
      border: '1px solid #ddd', borderRadius: 12, width: 240
    }}>
      <button className="node-x" onClick={removeSelf} title="Delete">×</button>

      <strong>Input</strong>
      <textarea
        style={{ width: '100%', marginTop: 8, minHeight: 80, borderRadius: 8, border: '1px solid #eee', padding: 8 }}
        value={data.value || ''}
        onChange={(e) => {
          const value = e.target.value;
          setNodes((nds) => nds.map((n) => (n.id === id ? { ...n, data: { ...(n.data as any), value } } : n)));
        }}
        placeholder="Type your message..."
      />
      <Handle type="source" position={Position.Right} />
    </div>
  );
}
