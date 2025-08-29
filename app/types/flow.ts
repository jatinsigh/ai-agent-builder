import { Node } from 'reactflow';

export type InputData  = { label: string; value?: string };
export type AgentData  = { label: string; system?: string };
export type OutputData = { label: string; value?: string };
export type FileData   = { label: string; name?: string; text?: string; status?: string };

// Tool v2: supports method, headers, body
export type ToolData = {
  label: string;
  url?: string;
  method?: 'GET' | 'POST';
  headers?: string;   // JSON string
  body?: string;      // JSON string (POST only)
  status?: string;
  preview?: string;
};

export type NodeData = InputData | AgentData | OutputData | FileData | ToolData;
export type RFNode = Node<NodeData>;
