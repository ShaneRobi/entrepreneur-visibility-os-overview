export type ResourceState = "loading" | "ready" | "error";

export type AgentStatus =
  | "not_connected"
  | "awaiting_configuration"
  | "connected"
  | "disabled";

export interface AgentTemplate {
  id: string;
  name: string;
  type: string;
  responsibilities: string[];
}

export interface AgentInstance {
  id: string;
  templateId: string;
  name: string;
  type: string;
  status: AgentStatus;
  provider: "Chatchat";
  connectedTools: string[];
  lastActivity: string | null;
  currentTask: string | null;
  dependencies: string[];
}

export interface Workflow {
  id: string;
  name: string;
  agentIds: string[];
  approvalStages: number;
  triggers: string[];
  escalationPath: string[];
}

export interface PlatformData {
  workspaceConnected: boolean;
  telegramConnected: boolean;
  agentTemplates: AgentTemplate[];
  agents: AgentInstance[];
  workflows: Workflow[];
  thoughts: unknown[];
  knowledgeEntries: unknown[];
  opportunities: unknown[];
  drafts: unknown[];
  reviews: unknown[];
  mediaAssets: unknown[];
  goals: unknown[];
  tasks: unknown[];
  accountabilityRecords: unknown[];
  publishingJobs: unknown[];
  publishedPosts: unknown[];
  analytics: unknown[];
  agentLogs: unknown[];
}

export const defaultAgentTemplates: AgentTemplate[] = [
  { id: "chief-of-staff", name: "Chief of Staff Agent", type: "Coordinator", responsibilities: ["Workflow orchestration", "Task delegation", "Progress tracking", "Agent coordination"] },
  { id: "journal", name: "Journal Agent", type: "Reflection", responsibilities: ["Process notes", "Extract wins", "Extract challenges", "Extract opportunities"] },
  { id: "research", name: "Research Agent", type: "Discovery", responsibilities: ["Industry research", "Market research", "Trend discovery", "Event discovery"] },
  { id: "content-strategy", name: "Content Strategy Agent", type: "Strategy", responsibilities: ["Content opportunities", "Content angles", "Audience targeting", "Content planning"] },
  { id: "writer", name: "Writer Agent", type: "Creation", responsibilities: ["LinkedIn drafts", "Instagram drafts", "X drafts"] },
  { id: "reviewer", name: "Reviewer Agent", type: "Quality", responsibilities: ["Authenticity scoring", "Clarity scoring", "Voice consistency", "Credibility checks"] },
  { id: "media", name: "Media Agent", type: "Assets", responsibilities: ["Request assets", "Organize media", "Match media to content"] },
  { id: "publishing", name: "Publishing Agent", type: "Distribution", responsibilities: ["Schedule content", "Publish content", "Track status"] },
  { id: "accountability", name: "Accountability Agent", type: "Execution", responsibilities: ["Track goals", "Track overdue tasks", "Monitor consistency", "Escalate reminders"] },
];
