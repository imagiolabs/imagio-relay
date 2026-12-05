#!/usr/bin/env node
// Thin stdio MCP wrapper for Imagio Relay free discovery.
// No payment header, no key handling, no wallet, no paid tools/call proxying.
// Glama bot requirement: a Dockerfile that starts and answers introspection.
// Stdio transport: newline-delimited JSON-RPC 2.0 on stdin/stdout.
import readline from 'node:readline';

const RELAY_MCP = 'https://relay.imagiolabs.com/mcp';
const SERVER_INFO = {
  name: 'imagio-relay-discovery',
  version: '0.1.0-draft',
  vendor: 'Imagio Labs',
};

async function relayRpc(payload) {
  const res = await fetch(RELAY_MCP, {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`relay HTTP ${res.status}`);
  const text = await res.text();
  // Streamable HTTP may return SSE; take the first data: line with a JSON payload.
  const line = text.split('\n').find((l) => l.startsWith('data:'));
  return JSON.parse(line ? line.slice(5).trim() : text);
}

async function handle(msg) {
  const id = msg.id ?? null;
  const method = msg.method || '';
  if (method === 'initialize') {
    return { jsonrpc: '2.0', id, result: { protocolVersion: '2025-03-26', capabilities: { tools: {} }, serverInfo: SERVER_INFO } };
  }
  if (method === 'tools/list') {
    // Free discovery only. The relay returns full tool schemas, no payment needed.
    return relayRpc({ jsonrpc: '2.0', id, method: 'tools/list', params: msg.params || {} });
  }
  if (method === 'tools/call') {
    return { jsonrpc: '2.0', id, error: { code: -32000, message: 'This wrapper is discovery-only. Call paid tools directly at https://relay.imagiolabs.com/mcp with an x402 payment.' } };
  }
  if (method === 'ping') return { jsonrpc: '2.0', id, result: {} };
  return { jsonrpc: '2.0', id, error: { code: -32601, message: 'method not found' } };
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
for await (const line of rl) {
  if (!line.trim()) continue;
  let msg;
  try { msg = JSON.parse(line); } catch { continue; }
  let out;
  try { out = await handle(msg); }
  catch (e) { out = { jsonrpc: '2.0', id: msg.id ?? null, error: { code: -32603, message: String(e.message || e).slice(0, 200) } }; }
  process.stdout.write(JSON.stringify(out) + '\n');
}
