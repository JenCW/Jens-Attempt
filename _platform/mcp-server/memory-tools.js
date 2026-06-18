/**
 * BrandedFlow Memory Tools
 *
 * Shared tool definitions and executor used by both:
 * - memory-mcp-stdio.js  (desktop apps: Cursor, Claude Desktop, Codex, Gemini CLI, ChatGPT Desktop)
 * - memory-mcp-sse.js    (cloud apps: Claude.ai web, ChatGPT web, Manus, Creao)
 */

const axios = require('axios');

const API_URL = process.env.BF_MEMORY_API_URL || 'https://bf-context-stream.onrender.com';
const API_KEY = process.env.BF_MEMORY_API_KEY;
const WORKSPACE_ID = process.env.CONTEXTSTREAM_WORKSPACE_ID || '0d16948a-223f-48cc-9eaf-73c8c5a26f42';
const PROJECT_ID = process.env.CONTEXTSTREAM_PROJECT_ID || 'bb2cc23e-93db-481e-b8d1-99314e4f4a08';

// ==================== API Client ====================

async function api(method, path, data = null) {
  const response = await axios({
    method,
    url: `${API_URL}${path}`,
    data,
    headers: { 'X-API-Key': API_KEY, 'Content-Type': 'application/json' },
    timeout: 15000
  });
  return response.data;
}

const qs = (o) =>
  Object.entries(o)
    .filter(([, v]) => v !== undefined && v !== '' && v !== null)
    .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
    .join('&');

// ==================== Tool Definitions ====================

const TOOLS = [
  {
    name: 'init',
    description: 'Initialize memory session. Call at the start of every conversation.',
    inputSchema: {
      type: 'object',
      properties: {
        context_hint: { type: 'string' }
      }
    }
  },
  {
    name: 'context',
    description: 'Retrieve relevant context for the current message. Returns recent events, active tasks, and search results.',
    inputSchema: {
      type: 'object',
      properties: {
        user_message: { type: 'string' },
        mode: { type: 'string', enum: ['fast', 'default'] }
      },
      required: ['user_message']
    }
  },
  {
    name: 'memory',
    description: 'Manage persistent memory: nodes (facts/decisions/lessons), events, tasks, todos, and docs.',
    inputSchema: {
      type: 'object',
      properties: {
        action: {
          type: 'string',
          enum: [
            'list_nodes', 'create_node', 'supersede_node',
            'decisions',
            'list_events', 'create_event',
            'list_tasks', 'create_task', 'update_task',
            'list_todos', 'create_todo', 'complete_todo',
            'list_docs', 'create_doc'
          ]
        },
        node_type: { type: 'string', enum: ['fact', 'decision', 'preference', 'constraint', 'habit', 'lesson'] },
        title: { type: 'string' },
        content: { type: 'string' },
        tags: { type: 'array', items: { type: 'string' } },
        node_id: { type: 'string' },
        new_content: { type: 'string' },
        reason: { type: 'string' },
        event_type: { type: 'string' },
        importance: { type: 'string', enum: ['low', 'medium', 'high', 'critical'] },
        metadata: { type: 'object' },
        task_id: { type: 'string' },
        task_status: { type: 'string', enum: ['pending', 'in_progress', 'completed', 'blocked', 'cancelled'] },
        description: { type: 'string' },
        priority: { type: 'string', enum: ['low', 'medium', 'high', 'urgent'] },
        plan_id: { type: 'string' },
        plan_step_id: { type: 'string' },
        todo_id: { type: 'string' },
        doc_type: { type: 'string', enum: ['roadmap', 'spec', 'general'] },
        limit: { type: 'number' }
      },
      required: ['action']
    }
  },
  {
    name: 'session',
    description: 'Session operations: capture notes/decisions/snapshots, manage lessons and plans.',
    inputSchema: {
      type: 'object',
      properties: {
        action: {
          type: 'string',
          enum: ['capture', 'capture_lesson', 'get_lessons', 'capture_plan', 'list_plans', 'get_plan', 'recall']
        },
        event_type: { type: 'string' },
        title: { type: 'string' },
        content: { type: 'string' },
        tags: { type: 'array', items: { type: 'string' } },
        importance: { type: 'string' },
        trigger: { type: 'string' },
        impact: { type: 'string' },
        prevention: { type: 'string' },
        severity: { type: 'string', enum: ['low', 'medium', 'high', 'critical'] },
        category: { type: 'string', enum: ['workflow', 'code_quality', 'verification', 'communication', 'project_specific'] },
        keywords: { type: 'array', items: { type: 'string' } },
        steps: { type: 'array' },
        plan_id: { type: 'string' },
        status: { type: 'string' },
        query: { type: 'string' }
      },
      required: ['action']
    }
  },
  {
    name: 'search',
    description: 'Full-text search across memory nodes, events, and docs.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string' },
        mode: { type: 'string' },
        limit: { type: 'number' }
      },
      required: ['query']
    }
  },
  {
    name: 'workspace',
    description: 'Get workspace information.',
    inputSchema: {
      type: 'object',
      properties: { action: { type: 'string', enum: ['get', 'list'] } },
      required: ['action']
    }
  },
  {
    name: 'project',
    description: 'Get project information.',
    inputSchema: {
      type: 'object',
      properties: { action: { type: 'string', enum: ['get', 'list'] } },
      required: ['action']
    }
  },
  {
    name: 'help',
    description: 'Get version and tool information.',
    inputSchema: {
      type: 'object',
      properties: { action: { type: 'string', enum: ['version', 'tools', 'auth'] } }
    }
  },
  {
    name: 'reminder',
    description: 'List reminders.',
    inputSchema: {
      type: 'object',
      properties: { action: { type: 'string', enum: ['list', 'active'] } },
      required: ['action']
    }
  }
];

// ==================== Tool Executor ====================

async function executeTool(name, args = {}) {
  switch (name) {
    case 'init':
      return {
        status: 'ready',
        workspace: WORKSPACE_ID,
        project: PROJECT_ID,
        backend: 'self-hosted',
        message: 'Session ready — BrandedFlow self-hosted memory'
      };

    case 'context': {
      const [search, events, tasks] = await Promise.allSettled([
        api('POST', '/api/memory/search', {
          workspace_id: WORKSPACE_ID, project_id: PROJECT_ID,
          query: args.user_message,
          limit: args.mode === 'fast' ? 5 : 10
        }),
        api('GET', `/api/memory/events?${qs({ workspace_id: WORKSPACE_ID, project_id: PROJECT_ID, limit: 5 })}`),
        api('GET', `/api/memory/tasks?${qs({ workspace_id: WORKSPACE_ID, project_id: PROJECT_ID, status: 'in_progress' })}`)
      ]);
      return {
        context: {
          search_results: search.status === 'fulfilled' ? search.value.results : [],
          recent_events: events.status === 'fulfilled' ? events.value.events : [],
          active_tasks: tasks.status === 'fulfilled' ? tasks.value.tasks : []
        },
        workspace: WORKSPACE_ID,
        project: PROJECT_ID
      };
    }

    case 'memory': {
      const { action, ...p } = args;
      switch (action) {
        case 'list_nodes':
          return api('GET', `/api/memory/nodes?${qs({ workspace_id: WORKSPACE_ID, project_id: PROJECT_ID, node_type: p.node_type })}`);
        case 'create_node':
          return api('POST', '/api/memory/nodes', { workspace_id: WORKSPACE_ID, project_id: PROJECT_ID, ...p });
        case 'supersede_node':
          return api('POST', `/api/memory/nodes/${p.node_id}/supersede`, { new_content: p.new_content, reason: p.reason });
        case 'decisions':
          return api('GET', `/api/memory/decisions?${qs({ workspace_id: WORKSPACE_ID, project_id: PROJECT_ID })}`);
        case 'list_events':
          return api('GET', `/api/memory/events?${qs({ workspace_id: WORKSPACE_ID, project_id: PROJECT_ID, event_type: p.event_type, limit: p.limit || 100 })}`);
        case 'create_event':
          return api('POST', '/api/memory/events', { workspace_id: WORKSPACE_ID, project_id: PROJECT_ID, ...p });
        case 'list_tasks':
          return api('GET', `/api/memory/tasks?${qs({ workspace_id: WORKSPACE_ID, project_id: PROJECT_ID, status: p.task_status, plan_id: p.plan_id })}`);
        case 'create_task':
          return api('POST', '/api/memory/tasks', { workspace_id: WORKSPACE_ID, project_id: PROJECT_ID, ...p });
        case 'update_task':
          return api('PATCH', `/api/memory/tasks/${p.task_id}`, p);
        case 'list_todos':
          return api('GET', `/api/memory/todos?${qs({ workspace_id: WORKSPACE_ID, project_id: PROJECT_ID, status: p.todo_status })}`);
        case 'create_todo':
          return api('POST', '/api/memory/todos', { workspace_id: WORKSPACE_ID, project_id: PROJECT_ID, ...p });
        case 'complete_todo':
          return api('POST', `/api/memory/todos/${p.todo_id}/complete`, {});
        case 'list_docs':
          return api('GET', `/api/memory/docs?${qs({ workspace_id: WORKSPACE_ID, project_id: PROJECT_ID, doc_type: p.doc_type })}`);
        case 'create_doc':
          return api('POST', '/api/memory/docs', { workspace_id: WORKSPACE_ID, project_id: PROJECT_ID, ...p });
        default:
          throw new Error(`Unknown memory action: ${action}`);
      }
    }

    case 'session': {
      const { action, ...p } = args;
      switch (action) {
        case 'capture':
          return api('POST', '/api/memory/events', { workspace_id: WORKSPACE_ID, project_id: PROJECT_ID, event_type: p.event_type || 'note', ...p });
        case 'capture_lesson':
          return api('POST', '/api/memory/lessons', { workspace_id: WORKSPACE_ID, project_id: PROJECT_ID, ...p });
        case 'get_lessons':
          return api('GET', `/api/memory/lessons?${qs({ workspace_id: WORKSPACE_ID, project_id: PROJECT_ID, category: p.category, severity: p.severity })}`);
        case 'capture_plan':
          return api('POST', '/api/memory/plans', { workspace_id: WORKSPACE_ID, project_id: PROJECT_ID, ...p });
        case 'list_plans':
          return api('GET', `/api/memory/plans?${qs({ workspace_id: WORKSPACE_ID, project_id: PROJECT_ID, status: p.status })}`);
        case 'get_plan':
          return api('GET', `/api/memory/plans/${p.plan_id}`);
        case 'recall':
          return api('POST', '/api/memory/search', { workspace_id: WORKSPACE_ID, project_id: PROJECT_ID, query: p.query || '', limit: 20 });
        default:
          throw new Error(`Unknown session action: ${action}`);
      }
    }

    case 'search':
      return api('POST', '/api/memory/search', {
        workspace_id: WORKSPACE_ID, project_id: PROJECT_ID,
        query: args.query, limit: args.limit || 10
      });

    case 'workspace':
      return { workspace: { id: WORKSPACE_ID, name: 'BrandedFlow', description: 'BrandedFlow main workspace' } };

    case 'project':
      return { project: { id: PROJECT_ID, workspace_id: WORKSPACE_ID, name: 'brandedflow' } };

    case 'help':
      return { version: '1.0.0-selfhosted', backend: 'self-hosted', api_url: API_URL };

    case 'reminder':
      return { reminders: [] };

    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}

module.exports = { TOOLS, executeTool };
