/**
 * Blueprint Engine — Agentic App Builder V2
 * Analyzes user app prompts and produces structured architecture specifications
 * compatible with floorplan schemas (nodes: frontend, backend, database, auth; edges: calls, queries).
 */

export type FloorplanNodeType =
  | "frontend"
  | "service"
  | "backend"
  | "database"
  | "auth"
  | "cache"
  | "storage";

export type FloorplanEdgeType =
  | "calls"
  | "queries"
  | "authenticates"
  | "streams"
  | "manages";

export interface FloorplanNode {
  id: string;
  type: FloorplanNodeType;
  label: string;
  tech: string;
  port?: number;
  role?: string;
  endpoints?: string[];
  metadata?: Record<string, unknown>;
}

export interface FloorplanEdge {
  id: string;
  source: string;
  target: string;
  type: FloorplanEdgeType;
  label?: string;
  protocol?: "http" | "https" | "sql" | "ws" | "grpc";
}

export interface Floorplan {
  nodes: FloorplanNode[];
  edges: FloorplanEdge[];
  metadata?: Record<string, unknown>;
}

export interface AppEntityField {
  name: string;
  type: "string" | "number" | "boolean" | "datetime" | "json";
  required?: boolean;
  unique?: boolean;
  defaultVal?: unknown;
}

export interface AppEntity {
  name: string;
  plural: string;
  fields: AppEntityField[];
}

export interface AppEndpoint {
  method: "GET" | "POST" | "PUT" | "DELETE" | "PATCH";
  path: string;
  description: string;
  authRequired?: boolean;
  entity?: string;
}

export interface AppEnvVar {
  key: string;
  description: string;
  defaultVal?: string;
  required: boolean;
}

export interface AppContract {
  name: string;
  slug: string;
  description: string;
  version: string;
  framework: "node-react" | "fastapi-react";
  entities: AppEntity[];
  endpoints: AppEndpoint[];
  envVars: AppEnvVar[];
}

export interface BlueprintResult {
  id: string;
  prompt: string;
  appName: string;
  description: string;
  framework: "node-react" | "fastapi-react";
  floorplan: Floorplan;
  contract: AppContract;
  createdAt: string;
}

export interface GenerateBlueprintOptions {
  targetFramework?: "node-react" | "fastapi-react";
  appName?: string;
  includeAuth?: boolean;
  database?: "sqlite" | "postgresql";
}

/**
 * Sanitize text into slug
 */
function toSlug(text: string): string {
  return (text || "app")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "app";
}

/**
 * Clean & Title-case app name
 */
function formatAppName(raw: string): string {
  const cleaned = raw.replace(/[^\w\s-]/g, "").trim();
  if (!cleaned) return "Agentic App";
  return cleaned
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
}

/**
 * Heuristically detect app name from prompt text
 */
function extractAppName(prompt: string): string {
  let cleaned = prompt.trim();
  // Strip leading action words
  cleaned = cleaned.replace(
    /^(?:please\s+)?(?:build|create|make|design|generate|develop|scaffold)\s+(?:an?|the)?\s*/i,
    ""
  );

  // Cut off at prepositions/connectors like "with", "using", "featuring", etc.
  const cutMatch = cleaned.match(/^([a-zA-Z0-9\s-]{2,40}?)(?:\s+(?:with|using|that|powered by|based on|featuring)\s+.*|$)/i);
  if (cutMatch && cutMatch[1]?.trim()) {
    return formatAppName(cutMatch[1].trim());
  }

  // Fallback to first few words
  const words = cleaned.split(/\s+/).slice(0, 4).join(" ");
  return formatAppName(words || "Agentic App");
}

/**
 * Detect framework from prompt or default
 */
function detectFramework(
  prompt: string,
  preferred?: "node-react" | "fastapi-react"
): "node-react" | "fastapi-react" {
  if (preferred) return preferred;
  const lower = prompt.toLowerCase();
  if (lower.includes("fastapi") || lower.includes("python") || lower.includes("uvicorn") || lower.includes("pydantic")) {
    return "fastapi-react";
  }
  return "node-react";
}

/**
 * Extract entities from domain keywords in prompt
 */
function extractEntities(prompt: string, appName: string): AppEntity[] {
  const lower = prompt.toLowerCase();
  const entities: AppEntity[] = [];

  // Check for Enterprise Project Tracker & CPM Domain (Multi-Entity Schema)
  const isCPMProject =
    lower.includes("cpm") ||
    lower.includes("gantt") ||
    lower.includes("wbs") ||
    lower.includes("predecessor") ||
    lower.includes("critical path") ||
    lower.includes("velocity") ||
    lower.includes("pert") ||
    (lower.includes("project") && (lower.includes("tracker") || lower.includes("timeline") || lower.includes("2-person") || lower.includes("velocity")));

  if (isCPMProject) {
    return [
      {
        name: "Project",
        plural: "projects",
        fields: [
          { name: "id", type: "string", required: true, unique: true },
          { name: "name", type: "string", required: true },
          { name: "description", type: "string", required: false },
          { name: "status", type: "string", required: true, defaultVal: "active" },
          { name: "targetVelocity", type: "number", required: false, defaultVal: 14 },
          { name: "createdAt", type: "datetime", required: true },
          { name: "updatedAt", type: "datetime", required: true },
        ],
      },
      {
        name: "Task",
        plural: "tasks",
        fields: [
          { name: "id", type: "string", required: true, unique: true },
          { name: "projectId", type: "string", required: true },
          { name: "wbsCode", type: "string", required: true },
          { name: "title", type: "string", required: true },
          { name: "durationDays", type: "number", required: true, defaultVal: 1 },
          { name: "predecessors", type: "string", required: false, defaultVal: "None" },
          { name: "earlyStart", type: "number", required: false, defaultVal: 0 },
          { name: "earlyFinish", type: "number", required: false, defaultVal: 1 },
          { name: "lateStart", type: "number", required: false, defaultVal: 0 },
          { name: "lateFinish", type: "number", required: false, defaultVal: 1 },
          { name: "totalFloat", type: "number", required: false, defaultVal: 0 },
          { name: "isCritical", type: "boolean", required: true, defaultVal: false },
          { name: "status", type: "string", required: true, defaultVal: "pending" },
          { name: "assigneeId", type: "string", required: false },
          { name: "createdAt", type: "datetime", required: true },
        ],
      },
      {
        name: "Member",
        plural: "members",
        fields: [
          { name: "id", type: "string", required: true, unique: true },
          { name: "name", type: "string", required: true },
          { name: "role", type: "string", required: true },
          { name: "p50Velocity", type: "number", required: true, defaultVal: 15.0 },
          { name: "p85Velocity", type: "number", required: true, defaultVal: 20.0 },
          { name: "capacityHours", type: "number", required: true, defaultVal: 40 },
          { name: "createdAt", type: "datetime", required: true },
        ],
      },
      {
        name: "AlertLog",
        plural: "alertlogs",
        fields: [
          { name: "id", type: "string", required: true, unique: true },
          { name: "projectId", type: "string", required: true },
          { name: "taskId", type: "string", required: true },
          { name: "severity", type: "string", required: true, defaultVal: "warning" },
          { name: "message", type: "string", required: true },
          { name: "channel", type: "string", required: true, defaultVal: "resend_email" },
          { name: "sentAt", type: "datetime", required: true },
        ],
      },
    ];
  }

  // Common domain entities
  const domainPatterns: Array<{
    keywords: string[];
    entity: AppEntity;
  }> = [
    {
      keywords: ["task", "todo", "kanban", "checklist"],
      entity: {
        name: "Task",
        plural: "tasks",
        fields: [
          { name: "id", type: "string", required: true, unique: true },
          { name: "title", type: "string", required: true },
          { name: "description", type: "string", required: false },
          { name: "completed", type: "boolean", required: true, defaultVal: false },
          { name: "priority", type: "string", required: false, defaultVal: "medium" },
          { name: "createdAt", type: "datetime", required: true },
          { name: "updatedAt", type: "datetime", required: true },
        ],
      },
    },
    {
      keywords: ["note", "memo", "document", "knowledge", "wiki"],
      entity: {
        name: "Note",
        plural: "notes",
        fields: [
          { name: "id", type: "string", required: true, unique: true },
          { name: "title", type: "string", required: true },
          { name: "content", type: "string", required: true },
          { name: "tags", type: "string", required: false },
          { name: "pinned", type: "boolean", required: true, defaultVal: false },
          { name: "createdAt", type: "datetime", required: true },
          { name: "updatedAt", type: "datetime", required: true },
        ],
      },
    },
    {
      keywords: ["chat", "message", "conversation", "ai assistant", "bot"],
      entity: {
        name: "Message",
        plural: "messages",
        fields: [
          { name: "id", type: "string", required: true, unique: true },
          { name: "role", type: "string", required: true },
          { name: "content", type: "string", required: true },
          { name: "sender", type: "string", required: false },
          { name: "conversationId", type: "string", required: true },
          { name: "createdAt", type: "datetime", required: true },
        ],
      },
    },
    {
      keywords: ["product", "item", "inventory", "shop", "ecommerce", "store"],
      entity: {
        name: "Product",
        plural: "products",
        fields: [
          { name: "id", type: "string", required: true, unique: true },
          { name: "name", type: "string", required: true },
          { name: "description", type: "string", required: false },
          { name: "price", type: "number", required: true, defaultVal: 0 },
          { name: "stock", type: "number", required: true, defaultVal: 10 },
          { name: "category", type: "string", required: false },
          { name: "createdAt", type: "datetime", required: true },
        ],
      },
    },
    {
      keywords: ["project", "workspace", "board"],
      entity: {
        name: "Project",
        plural: "projects",
        fields: [
          { name: "id", type: "string", required: true, unique: true },
          { name: "name", type: "string", required: true },
          { name: "description", type: "string", required: false },
          { name: "status", type: "string", required: true, defaultVal: "active" },
          { name: "createdAt", type: "datetime", required: true },
        ],
      },
    },
  ];

  for (const item of domainPatterns) {
    if (item.keywords.some((k) => lower.includes(k))) {
      entities.push(item.entity);
    }
  }

  // Always include primary Item entity if nothing matched
  if (entities.length === 0) {
    const singular = appName.replace(/s$/i, "") || "Item";
    const plural = singular.toLowerCase() + "s";
    entities.push({
      name: singular,
      plural,
      fields: [
        { name: "id", type: "string", required: true, unique: true },
        { name: "title", type: "string", required: true },
        { name: "description", type: "string", required: false },
        { name: "status", type: "string", required: true, defaultVal: "active" },
        { name: "createdAt", type: "datetime", required: true },
        { name: "updatedAt", type: "datetime", required: true },
      ],
    });
  }

  return entities;
}

/**
 * Generate REST Endpoints from entities
 */
function buildEndpoints(entities: AppEntity[], prompt: string = ""): AppEndpoint[] {
  const endpoints: AppEndpoint[] = [
    {
      method: "GET",
      path: "/api/health",
      description: "Service health probe and readiness check",
      authRequired: false,
    },
  ];

  const lower = prompt.toLowerCase();
  const isCPM =
    lower.includes("cpm") ||
    lower.includes("gantt") ||
    lower.includes("wbs") ||
    lower.includes("predecessor") ||
    lower.includes("critical path") ||
    lower.includes("velocity") ||
    lower.includes("pert") ||
    entities.some((e) => e.name === "AlertLog" || (e.name === "Task" && e.fields.some((f) => f.name === "wbsCode")));

  if (isCPM) {
    endpoints.push(
      {
        method: "POST",
        path: "/api/cpm/calculate",
        description: "Calculate forward/backward CPM passes, Early/Late dates, and critical path nodes",
        authRequired: false,
      },
      {
        method: "POST",
        path: "/api/alerts/simulate",
        description: "Simulate Resend email & webhook notifications on float erosion",
        authRequired: false,
      }
    );
  }

  for (const entity of entities) {
    endpoints.push(
      {
        method: "GET",
        path: `/api/${entity.plural}`,
        description: `List all ${entity.plural}`,
        authRequired: false,
        entity: entity.name,
      },
      {
        method: "POST",
        path: `/api/${entity.plural}`,
        description: `Create new ${entity.name}`,
        authRequired: false,
        entity: entity.name,
      },
      {
        method: "GET",
        path: `/api/${entity.plural}/:id`,
        description: `Get ${entity.name} by ID`,
        authRequired: false,
        entity: entity.name,
      },
      {
        method: "PUT",
        path: `/api/${entity.plural}/:id`,
        description: `Update ${entity.name} by ID`,
        authRequired: false,
        entity: entity.name,
      },
      {
        method: "DELETE",
        path: `/api/${entity.plural}/:id`,
        description: `Delete ${entity.name} by ID`,
        authRequired: false,
        entity: entity.name,
      }
    );
  }

  // Auth endpoints
  endpoints.push(
    {
      method: "POST",
      path: "/api/auth/sign-in",
      description: "Authenticate user and issue session token",
      authRequired: false,
    },
    {
      method: "POST",
      path: "/api/auth/sign-out",
      description: "Revoke active session token",
      authRequired: true,
    },
    {
      method: "GET",
      path: "/api/auth/me",
      description: "Return authenticated session profile",
      authRequired: true,
    }
  );

  return endpoints;
}

/**
 * Generate standard Floorplan schema
 */
function buildFloorplan(
  appName: string,
  framework: "node-react" | "fastapi-react",
  endpoints: AppEndpoint[]
): Floorplan {
  const isFastAPI = framework === "fastapi-react";
  const backendTech = isFastAPI ? "Python FastAPI + Uvicorn" : "Node.js + Hono (TypeScript)";
  const backendPort = isFastAPI ? 8000 : 3000;

  const nodes: FloorplanNode[] = [
    {
      id: "frontend",
      type: "frontend",
      label: `${appName} Web Client`,
      tech: "React 19 + Vite + Tailwind CSS",
      port: 5173,
      role: "Client SPA interface with reactive UI and interactive data forms",
    },
    {
      id: "backend",
      type: "backend",
      label: `${appName} Core API Service`,
      tech: backendTech,
      port: backendPort,
      role: "Primary application logic controller, data validation, and REST API routing",
      endpoints: endpoints.map((e) => `${e.method} ${e.path}`),
    },
    {
      id: "database",
      type: "database",
      label: "Relational Persistence",
      tech: "SQLite (WAL Mode) + Schema Migration",
      port: 5432,
      role: "Persistent multi-tenant records storage and relational consistency",
    },
    {
      id: "auth",
      type: "auth",
      label: "Auth & Session Guard",
      tech: "Better-Auth (HMAC-SHA256 Signed Sessions)",
      role: "User authentication, signed cookie verification, and role-based access control",
    },
  ];

  const edges: FloorplanEdge[] = [
    {
      id: "edge-fe-be",
      source: "frontend",
      target: "backend",
      type: "calls",
      label: "HTTP REST / JSON",
      protocol: "http",
    },
    {
      id: "edge-be-db",
      source: "backend",
      target: "database",
      type: "queries",
      label: "SQL ORM Queries",
      protocol: "sql",
    },
    {
      id: "edge-be-auth",
      source: "backend",
      target: "auth",
      type: "authenticates",
      label: "Session Token Verification",
    },
    {
      id: "edge-fe-auth",
      source: "frontend",
      target: "auth",
      type: "authenticates",
      label: "Session Cookie Exchange",
      protocol: "http",
    },
  ];

  return { nodes, edges, metadata: { generatedBy: "blueprintEngine", version: "2.0" } };
}

/**
 * Analyze user app prompt and generate structured architecture blueprint
 */
export async function generateBlueprint(
  prompt: string,
  options: GenerateBlueprintOptions = {}
): Promise<BlueprintResult> {
  const p = (prompt || "").trim();
  if (!p) {
    throw new Error("Prompt is required to generate blueprint");
  }

  const appName = options.appName || extractAppName(p);
  const slug = toSlug(appName);
  const framework = detectFramework(p, options.targetFramework);
  const entities = extractEntities(p, appName);
  const endpoints = buildEndpoints(entities, p);
  const floorplan = buildFloorplan(appName, framework, endpoints);

  const envVars: AppEnvVar[] = [
    {
      key: "PORT",
      description: "Port for the HTTP server to listen on",
      defaultVal: framework === "fastapi-react" ? "8000" : "3000",
      required: false,
    },
    {
      key: "NODE_ENV",
      description: "Execution environment (development/production)",
      defaultVal: "development",
      required: false,
    },
    {
      key: "DATABASE_URL",
      description: "Database connection string",
      defaultVal: "file:./dev.db",
      required: true,
    },
    {
      key: "SESSION_SECRET",
      description: "Secret key used for HMAC session signing",
      defaultVal: "mantra-forge-agentic-dev-secret-key-2026",
      required: true,
    },
  ];

  const contract: AppContract = {
    name: appName,
    slug,
    description: `Autonomous agentic fullstack application generated from prompt: "${p}"`,
    version: "0.1.0",
    framework,
    entities,
    endpoints,
    envVars,
  };

  const id = `bp_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  return {
    id,
    prompt: p,
    appName,
    description: contract.description,
    framework,
    floorplan,
    contract,
    createdAt: new Date().toISOString(),
  };
}
