import React from 'react';
import { Handle, Position, useReactFlow } from 'reactflow';
import type { OutputData } from '@/types/flow';

export default function OutputNode({ data, id }: { data: OutputData; id: string }) {
  const { setNodes, setEdges } = useReactFlow();

  const removeSelf = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEdges((eds) => eds.filter((e) => e.source !== id && e.target !== id));
    setNodes((nds) => nds.filter((n) => n.id !== id));
  };

  return (
    <div style={{
      position: 'relative', padding: 12, background: '#f8fff9',
      border: '1px solid #cfeccd', borderRadius: 12, width: 300
    }}>
      <button className="node-x" onClick={removeSelf} title="Delete">×</button>

      <strong>Output</strong>
      <div style={{ whiteSpace: 'pre-wrap', marginTop: 8, minHeight: 80, border: '1px solid #e6f7e5', padding: 8, borderRadius: 8 }}>
        {data.value || 'Run the flow to see output...'}
      </div>
      <Handle type="target" position={Position.Left} />
    </div>
  );
}
