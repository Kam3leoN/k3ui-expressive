#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import readline from 'node:readline';

const here = path.dirname(fileURLToPath(import.meta.url));
const indexPath = path.resolve(here, '../../k3ui/ide/components-index.json');

function loadIndex() {
  if (!fs.existsSync(indexPath)) {
    return { components: [], count: 0, _warning: 'Run npm run gen:ide -w k3ui' };
  }
  return JSON.parse(fs.readFileSync(indexPath, 'utf8'));
}

const TOOLS = [
  {
    name: 'list_components',
    description: 'List all k3-* custom element tags from the k3ui catalog',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  },
  {
    name: 'get_component',
    description: 'Get metadata for one k3-* tag',
    inputSchema: {
      type: 'object',
      properties: {
        tag: { type: 'string', description: 'Custom element tag, e.g. k3-button' },
      },
      required: ['tag'],
      additionalProperties: false,
    },
  },
];

function send(msg) {
  process.stdout.write(`${JSON.stringify(msg)}\n`);
}

function handleToolCall(name, args) {
  const index = loadIndex();
  const list = index.components ?? [];
  if (name === 'list_components') {
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            list.map((c) => ({ tag: c.tag, className: c.className, description: c.description })),
            null,
            2,
          ),
        },
      ],
    };
  }
  if (name === 'get_component') {
    const tag = String(args?.tag ?? '');
    const hit = list.find((c) => c.tag === tag);
    if (!hit) {
      return {
        content: [{ type: 'text', text: `Unknown tag: ${tag}` }],
        isError: true,
      };
    }
    return { content: [{ type: 'text', text: JSON.stringify(hit, null, 2) }] };
  }
  return {
    content: [{ type: 'text', text: `Unknown tool: ${name}` }],
    isError: true,
  };
}

function onRequest(req) {
  const { id, method, params } = req;
  if (method === 'initialize') {
    send({
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: '2024-11-05',
        capabilities: { tools: {} },
        serverInfo: { name: 'k3ui-mcp', version: '0.1.0' },
      },
    });
    return;
  }
  if (method === 'notifications/initialized') {
    return;
  }
  if (method === 'tools/list') {
    send({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
    return;
  }
  if (method === 'tools/call') {
    const result = handleToolCall(params?.name, params?.arguments ?? {});
    send({ jsonrpc: '2.0', id, result });
    return;
  }
  if (id !== undefined) {
    send({
      jsonrpc: '2.0',
      id,
      error: { code: -32601, message: `Method not found: ${method}` },
    });
  }
}

const rl = readline.createInterface({ input: process.stdin, terminal: false });
rl.on('line', (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  try {
    const req = JSON.parse(trimmed);
    onRequest(req);
  } catch (e) {
    send({
      jsonrpc: '2.0',
      id: null,
      error: { code: -32700, message: String(e) },
    });
  }
});