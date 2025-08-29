'use client';

import React, { useCallback, useMemo, useState } from 'react';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
  Node,
  Edge,
  Connection,
} from 'reactflow';
import 'reactflow/dist/style.css';
import './globals.css';

import InputNode from '../components/nodes/InputNode';
import AgentNode from '../components/nodes/AgentNode';
import OutputNode from '../components/nodes/OutputNode';
import FileNode from '../components/nodes/FileNode';
import ToolNode from '../components/nodes/ToolNode';

import type {
  RFNode,
  NodeData,
  InputData,
  AgentData,
  OutputData,
  FileData,
  ToolData
} from '@/types/flow';

const initialNodes: RFNode[] = [
  {
    id: 'input-1',
    type: 'inputNode',
    position: { x: 50, y: 100 },
    data: { label: 'User Input', value: '' } as InputData,
  },
  {
    id: 'file-1',
    type: 'fileNode',
    position: { x: 50, y: 260 },
    data: { label: 'File Input', status: 'No file' } as FileData,
  },
  {
    id: 'agent-1',
    type: 'agentNode',
    position: { x: 380, y: 180 },
    data: { label: 'AI Agent', system: 'You are a helpful assistant.' } as AgentData,
  },
  {
    id: 'output-1',
    type: 'outputNode',
    position: { x: 720, y: 180 },
    data: { label: 'Output', value: '' } as OutputData,
  },
];

const initialEdges: Edge[] = [];

export default function Page() {
  const nodeTypes = useMemo(
    () => ({
      inputNode: InputNode,
      agentNode: AgentNode,
      outputNode: OutputNode,
      fileNode: FileNode,
      toolNode: ToolNode,
    }),
    []
  );

  // Store nodes as a single RFNode shape
  const [nodes, setNodes, onNodesChange] = useNodesState<RFNode>(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [running, setRunning] = useState(false);
  const [runError, setRunError] = useState<string>('');

  const onConnect = useCallback(
    (params: Edge | Connection) =>
      setEdges((eds) => addEdge({ ...params, animated: true }, eds)),
    [setEdges]
  );

  const addNode = (type: 'inputNode' | 'agentNode' | 'outputNode' | 'fileNode' | 'toolNode') => {
    const id = `${type}-${Math.random().toString(36).slice(2, 7)}`;
    const base = { position: { x: 180, y: 380 } };

    const defaults: Record<string, Partial<RFNode>> = {
      inputNode: { data: { label: 'User Input', value: '' } as InputData },
      agentNode: { data: { label: 'AI Agent', system: 'You are a helpful assistant.' } as AgentData },
      outputNode: { data: { label: 'Output', value: '' } as OutputData },
      fileNode: { data: { label: 'File Input', status: 'No file' } as FileData },
      toolNode:  { data: { label: 'Tool', status: 'Idle', preview: '' } as ToolData }, 
    };

    setNodes((nds) =>
      nds.concat({
        id,
        type,
        ...base,
        ...(defaults[type] || {}),
      } as RFNode)
    );
  };

const runFlow = async () => {
  setRunError('');
  setRunning(true);
  try {
    const res = await fetch('/api/execute', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nodes, edges }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to execute');

    // Update Output text
    setNodes((nds) =>
      nds.map((n) =>
        n.type === 'outputNode'
          ? { ...n, data: { ...(n.data as OutputData), value: data.output } }
          : n
      )
    );

    // Apply Tool node patches
    if (Array.isArray(data.patch)) {
      setNodes((nds) =>
        nds.map((n) => {
          const p = data.patch.find((x: any) => x.id === n.id);
          return p ? { ...n, data: { ...n.data, ...p.data } } : n;
        })
      );
    }
  } catch (e: any) {
    setRunError(e.message);
  } finally {
    setRunning(false);
  }
};

  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      <div className="sidebar">
        <h2 style={{ marginTop: 0 }}>AI Agent Builder (MVP • TS)</h2>
        <div className="toolbar">
          <button type="button" className="btn" onClick={() => addNode('inputNode')}>+ Input</button>
          <button type="button" className="btn" onClick={() => addNode('fileNode')}>+ File</button>
          <button type="button" className="btn" onClick={() => addNode('agentNode')}>+ Agent</button>
          <button type="button" className="btn" onClick={() => addNode('outputNode')}>+ Output</button>
          <button type="button" className="btn" onClick={() => addNode('toolNode')}>+ Tool</button>
    </div>
        <div style={{ marginTop: 12 }}>
          <button className="btn" onClick={runFlow} disabled={running}>
            {running ? 'Running...' : '▶ Run Flow'}
          </button>
          <span className="badge" style={{ marginLeft: 8 }}>Connect Inputs → Agent → Output</span>
        </div>
        {runError && <p style={{ color: 'crimson' }}>Error: {runError}</p>}
        <p style={{ fontSize: 12, color: '#666', marginTop: 8 }}>
          Tip: File node supports <b>.txt</b>, <b>.md</b>, and <b>.json</b> for now.
        </p>
      </div>

      <div style={{ flex: 1 }}>
        <ReactFlow
          nodes={nodes as unknown as Node<NodeData>[]}   // helps ReactFlow type inference
          edges={edges}
          nodeTypes={nodeTypes}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          fitView
        >
          <MiniMap pannable zoomable />
          <Controls />
          <Background />
        </ReactFlow>
      </div>
    </div>
  );
}
