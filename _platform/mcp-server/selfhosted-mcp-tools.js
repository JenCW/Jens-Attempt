/**
 * Self-Hosted ContextStream-Compatible MCP Server
 * 
 * Provides same MCP tool interface as ContextStream but stores data
 * in self-hosted PostgreSQL database.
 * 
 * Compatible with Cursor, VS Code, and any MCP client.
 * 
 * Tools match ContextStream naming and behavior:
 * - init, context
 * - memory (nodes, events, tasks, todos, docs)
 * - session (capture, lessons, plans)
 * - search
 * - workspace, project
 */

const axios = require('axios');

// Configuration
const API_URL = process.env.SELFHOSTED_MEMORY_API_URL || 'http://localhost:4002';
const API_KEY = process.env.SELFHOSTED_MEMORY_API_KEY || process.env.MEMORY_API_KEY;
const WORKSPACE_ID = process.env.CONTEXTSTREAM_WORKSPACE_ID || '0d16948a-223f-48cc-9eaf-73c8c5a26f42';
const PROJECT_ID = process.env.CONTEXTSTREAM_PROJECT_ID || 'bb2cc23e-93db-481e-b8d1-99314e4f4a08';

// Helper to call self-hosted API
async function callAPI(method, path, data = null) {
  try {
    const response = await axios({
      method,
      url: `${API_URL}${path}`,
      data,
      headers: {
        'X-API-Key': API_KEY,
        'Content-Type': 'application/json'
      }
    });
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(`API error: ${error.response.status} ${error.response.data.error || error.response.statusText}`);
    }
    throw new Error(`Network error: ${error.message}`);
  }
}

// ==================== MCP Tools ====================

const tools = {
  // Init (session start)
  async init({ context_hint }) {
    // Initialize session (no-op for self-hosted, but ContextStream expects this)
    return {
      status: 'ready',
      workspace: WORKSPACE_ID,
      project: PROJECT_ID,
      backend: 'self-hosted',
      message: 'Session ready for workspace: BrandedFlow'
    };
  },

  // Context (get relevant context for current message)
  async context({ user_message, mode = 'default' }) {
    // Search for relevant context based on user message
    const searchResults = await callAPI('POST', '/api/memory/search', {
      workspace_id: WORKSPACE_ID,
      project_id: PROJECT_ID,
      query: user_message,
      limit: mode === 'fast' ? 5 : 10
    });

    // Get recent events
    const events = await callAPI('GET', `/api/memory/events?workspace_id=${WORKSPACE_ID}&project_id=${PROJECT_ID}&limit=10`);

    // Get active tasks
    const tasks = await callAPI('GET', `/api/memory/tasks?workspace_id=${WORKSPACE_ID}&project_id=${PROJECT_ID}&status=in_progress`);

    return {
      context: {
        search_results: searchResults.results,
        recent_events: events.events.slice(0, 5),
        active_tasks: tasks.tasks
      },
      workspace: WORKSPACE_ID,
      project: PROJECT_ID
    };
  },

  // Memory operations
  async memory({ action, ...params }) {
    switch (action) {
      // Nodes
      case 'list_nodes':
        return await callAPI('GET', `/api/memory/nodes?workspace_id=${WORKSPACE_ID}&project_id=${PROJECT_ID}&node_type=${params.node_type || ''}`);
      
      case 'create_node':
        return await callAPI('POST', '/api/memory/nodes', {
          workspace_id: WORKSPACE_ID,
          project_id: PROJECT_ID,
          ...params
        });
      
      case 'supersede_node':
        return await callAPI('POST', `/api/memory/nodes/${params.node_id}/supersede`, {
          new_content: params.new_content,
          reason: params.reason
        });
      
      // Decisions
      case 'decisions':
        return await callAPI('GET', `/api/memory/decisions?workspace_id=${WORKSPACE_ID}&project_id=${PROJECT_ID}`);
      
      // Events
      case 'list_events':
        return await callAPI('GET', `/api/memory/events?workspace_id=${WORKSPACE_ID}&project_id=${PROJECT_ID}&event_type=${params.event_type || ''}&limit=${params.limit || 100}`);
      
      case 'create_event':
        return await callAPI('POST', '/api/memory/events', {
          workspace_id: WORKSPACE_ID,
          project_id: PROJECT_ID,
          ...params
        });
      
      // Tasks
      case 'list_tasks':
        return await callAPI('GET', `/api/memory/tasks?workspace_id=${WORKSPACE_ID}&project_id=${PROJECT_ID}&status=${params.task_status || ''}&plan_id=${params.plan_id || ''}`);
      
      case 'create_task':
        return await callAPI('POST', '/api/memory/tasks', {
          workspace_id: WORKSPACE_ID,
          project_id: PROJECT_ID,
          ...params
        });
      
      case 'update_task':
        return await callAPI('PATCH', `/api/memory/tasks/${params.task_id}`, params);
      
      // Todos
      case 'list_todos':
        return await callAPI('GET', `/api/memory/todos?workspace_id=${WORKSPACE_ID}&project_id=${PROJECT_ID}&status=${params.todo_status || ''}`);
      
      case 'create_todo':
        return await callAPI('POST', '/api/memory/todos', {
          workspace_id: WORKSPACE_ID,
          project_id: PROJECT_ID,
          ...params
        });
      
      case 'complete_todo':
        return await callAPI('POST', `/api/memory/todos/${params.todo_id}/complete`, {});
      
      // Docs
      case 'list_docs':
        return await callAPI('GET', `/api/memory/docs?workspace_id=${WORKSPACE_ID}&project_id=${PROJECT_ID}&doc_type=${params.doc_type || ''}`);
      
      case 'create_doc':
        return await callAPI('POST', '/api/memory/docs', {
          workspace_id: WORKSPACE_ID,
          project_id: PROJECT_ID,
          ...params
        });
      
      default:
        throw new Error(`Unknown memory action: ${action}`);
    }
  },

  // Session operations
  async session({ action, ...params }) {
    switch (action) {
      // Capture event/note
      case 'capture':
        return await callAPI('POST', '/api/memory/events', {
          workspace_id: WORKSPACE_ID,
          project_id: PROJECT_ID,
          event_type: params.event_type || 'note',
          ...params
        });
      
      // Capture lesson
      case 'capture_lesson':
        return await callAPI('POST', '/api/memory/lessons', {
          workspace_id: WORKSPACE_ID,
          project_id: PROJECT_ID,
          ...params
        });
      
      // Get lessons
      case 'get_lessons':
        return await callAPI('GET', `/api/memory/lessons?workspace_id=${WORKSPACE_ID}&project_id=${PROJECT_ID}&category=${params.category || ''}&severity=${params.severity || ''}`);
      
      // Plans
      case 'capture_plan':
        return await callAPI('POST', '/api/memory/plans', {
          workspace_id: WORKSPACE_ID,
          project_id: PROJECT_ID,
          ...params
        });
      
      case 'list_plans':
        return await callAPI('GET', `/api/memory/plans?workspace_id=${WORKSPACE_ID}&project_id=${PROJECT_ID}&status=${params.status || ''}`);
      
      default:
        throw new Error(`Unknown session action: ${action}`);
    }
  },

  // Search
  async search({ mode = 'auto', query, include_content = false, limit = 10 }) {
    const results = await callAPI('POST', '/api/memory/search', {
      workspace_id: WORKSPACE_ID,
      project_id: PROJECT_ID,
      query,
      limit
    });
    
    return {
      results: results.results,
      query,
      mode,
      backend: 'self-hosted'
    };
  },

  // Workspace operations
  async workspace({ action, ...params }) {
    // For self-hosted, workspace operations are simplified
    // In production, implement full workspace management
    switch (action) {
      case 'get':
        return {
          workspace: {
            id: WORKSPACE_ID,
            name: 'BrandedFlow',
            description: 'BrandedFlow main workspace'
          }
        };
      
      default:
        throw new Error(`Unknown workspace action: ${action}`);
    }
  },

  // Project operations
  async project({ action, ...params }) {
    // For self-hosted, project operations are simplified
    // In production, implement full project management
    switch (action) {
      case 'get':
        return {
          project: {
            id: PROJECT_ID,
            workspace_id: WORKSPACE_ID,
            name: 'brandedflow',
            description: 'Main BrandedFlow project'
          }
        };
      
      default:
        throw new Error(`Unknown project action: ${action}`);
    }
  },

  // Help/version
  async help({ action = 'tools' }) {
    return {
      version: '1.0.0-selfhosted',
      backend: 'self-hosted',
      api_url: API_URL,
      workspace: WORKSPACE_ID,
      project: PROJECT_ID,
      tools: [
        'init',
        'context',
        'memory (with actions: list_nodes, create_node, decisions, list_tasks, create_task, etc.)',
        'session (with actions: capture, capture_lesson, get_lessons, capture_plan, list_plans)',
        'search',
        'workspace',
        'project',
        'help'
      ]
    };
  }
};

// Export for MCP server integration
module.exports = {
  name: 'selfhosted-contextstream',
  description: 'Self-hosted ContextStream-compatible memory backend',
  version: '1.0.0',
  tools,
  
  // MCP server handler
  async handleToolCall(toolName, params) {
    if (!tools[toolName]) {
      throw new Error(`Unknown tool: ${toolName}`);
    }
    
    return await tools[toolName](params);
  }
};

// CLI usage
if (require.main === module) {
  const [,, toolName, ...args] = process.argv;
  
  if (!toolName || toolName === 'help') {
    console.log('Self-Hosted ContextStream MCP Tools');
    console.log('');
    console.log('Usage: node selfhosted-mcp-tools.js <tool> [params...]');
    console.log('');
    console.log('Available tools:');
    Object.keys(tools).forEach(t => console.log(`  - ${t}`));
    console.log('');
    console.log('Example:');
    console.log('  node selfhosted-mcp-tools.js memory \'{"action":"list_tasks"}\'');
    process.exit(0);
  }
  
  const params = args[0] ? JSON.parse(args[0]) : {};
  
  tools[toolName](params)
    .then(result => {
      console.log(JSON.stringify(result, null, 2));
    })
    .catch(error => {
      console.error('Error:', error.message);
      process.exit(1);
    });
}
