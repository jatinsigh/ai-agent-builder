import React, { useCallback } from 'react';
import { Handle, Position, useReactFlow } from 'reactflow';
import type { FileData } from '@/types/flow';

const allowed = ['text/plain', 'text/markdown', 'application/json'];
const readFileAsText = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(reader.error);
    reader.readAsText(file);
  });

export default function FileNode({ data, id }: { data: FileData; id: string }) {
  const { setNodes, setEdges } = useReactFlow();

  const removeSelf = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEdges((eds) => eds.filter((e) => e.source !== id && e.target !== id));
    setNodes((nds) => nds.filter((n) => n.id !== id));
  };

  const onFile = useCallback(async (file: File) => {
    const type = file.type || 'text/plain';
    if (!allowed.includes(type)) {
      setNodes((nds) => nds.map((n) => n.id === id ? { ...n, data: { ...(n.data as any), status: `Unsupported type: ${type}` } } : n));
      return;
    }
    setNodes((nds) => nds.map((n) => n.id === id ? { ...n, data: { ...(n.data as any), status: 'Reading...', name: file.name } } : n));
    try {
      const text = await readFileAsText(file);
      setNodes((nds) => nds.map((n) => n.id === id ? { ...n, data: { ...(n.data as any), text, status: `Loaded (${file.name}, ${text.length} chars)` } } : n));
    } catch (e: any) {
      setNodes((nds) => nds.map((n) => n.id === id ? { ...n, data: { ...(n.data as any), status: `Error: ${e.message}` } } : n));
    }
  }, [id, setNodes]);

  return (
    <div style={{
      position: 'relative', padding: 12, background: '#fffaf5',
      border: '1px solid #ffdfc3', borderRadius: 12, width: 300
    }}>
      <button className="node-x" onClick={removeSelf} title="Delete">×</button>

      <strong>File Input</strong>
      <input type="file" accept=".txt,.md,.json" onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} style={{ display: 'block', marginTop: 8 }} />
      <div style={{ marginTop: 8, fontSize: 12, color: '#8a5a2a' }}>{data.status || 'No file'}</div>
      {data.text && (
        <pre style={{ whiteSpace: 'pre-wrap', maxHeight: 120, overflow: 'auto', background: '#fff5ea', padding: 8, borderRadius: 8, border: '1px solid #ffe4cc' }}>
          {data.text.slice(0, 600)}{data.text.length > 600 ? '…' : ''}
        </pre>
      )}
      <Handle type="source" position={Position.Right} />
    </div>
  );
}
