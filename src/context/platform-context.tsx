import { createContext, useContext, useEffect, useMemo, useState, type PropsWithChildren } from "react";
import { defaultAgentTemplates, type AgentInstance, type PlatformData, type ResourceState } from "../models/domain";

const STORAGE_KEY = "visibility-os-v1";

const defaultData: PlatformData = {
  workspaceConnected: false,
  telegramConnected: false,
  agentTemplates: defaultAgentTemplates,
  agents: [],
  workflows: [],
  thoughts: [],
  knowledgeEntries: [],
  opportunities: [],
  drafts: [],
  reviews: [],
  mediaAssets: [],
  goals: [],
  tasks: [],
  accountabilityRecords: [],
  publishingJobs: [],
  publishedPosts: [],
  analytics: [],
  agentLogs: [],
};

interface PlatformContextValue {
  state: ResourceState;
  data: PlatformData;
  connectWorkspace: () => void;
  disconnectWorkspace: () => void;
  retryBootstrap: () => void;
  toggleTelegramConnection: () => void;
  addAgent: (templateId: string) => void;
  removeAgent: (agentId: string) => void;
  toggleAgentConnection: (agentId: string) => void;
  replaceAgent: (agentId: string, templateId: string) => void;
  createWorkflow: (name: string, agentIds: string[]) => void;
}

const PlatformContext = createContext<PlatformContextValue | null>(null);

function makeId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : Math.random().toString(36).slice(2);
}

export function PlatformProvider({ children }: PropsWithChildren) {
  const [state, setState] = useState<ResourceState>("loading");
  const [data, setData] = useState<PlatformData>(defaultData);

  const bootstrap = () => {
    setState("loading");
    setTimeout(() => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) {
          setData(defaultData);
          setState("ready");
          return;
        }
        const parsed = JSON.parse(raw) as PlatformData;
        setData({ ...defaultData, ...parsed, agentTemplates: defaultAgentTemplates });
        setState("ready");
      } catch {
        setState("error");
      }
    }, 500);
  };

  useEffect(() => {
    bootstrap();
  }, []);

  useEffect(() => {
    if (state === "ready") {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }
  }, [data, state]);

  const value = useMemo<PlatformContextValue>(() => ({
    state,
    data,
    connectWorkspace: () => setData((prev) => ({ ...prev, workspaceConnected: true })),
    disconnectWorkspace: () => setData((prev) => ({ ...prev, workspaceConnected: false, agents: [], workflows: [] })),
    retryBootstrap: bootstrap,
    toggleTelegramConnection: () => setData((prev) => ({ ...prev, telegramConnected: !prev.telegramConnected })),
    addAgent: (templateId) => {
      const template = data.agentTemplates.find((item) => item.id === templateId);
      if (!template) return;
      const agent: AgentInstance = {
        id: makeId(),
        templateId: template.id,
        name: template.name,
        type: template.type,
        status: "awaiting_configuration",
        provider: "Chatchat",
        connectedTools: [],
        lastActivity: null,
        currentTask: null,
        dependencies: template.id === "chief-of-staff" ? [] : ["Chief of Staff Agent"],
      };
      setData((prev) => ({ ...prev, agents: [...prev.agents, agent] }));
    },
    removeAgent: (agentId) => setData((prev) => ({ ...prev, agents: prev.agents.filter((item) => item.id !== agentId) })),
    toggleAgentConnection: (agentId) => {
      setData((prev) => ({
        ...prev,
        agents: prev.agents.map((agent) => {
          if (agent.id !== agentId) return agent;
          const next = agent.status === "connected" ? "awaiting_configuration" : "connected";
          return { ...agent, status: next };
        }),
      }));
    },
    replaceAgent: (agentId, templateId) => {
      const template = data.agentTemplates.find((item) => item.id === templateId);
      if (!template) return;
      setData((prev) => ({
        ...prev,
        agents: prev.agents.map((agent) =>
          agent.id === agentId
            ? {
                ...agent,
                templateId: template.id,
                name: template.name,
                type: template.type,
                status: "awaiting_configuration",
                dependencies: template.id === "chief-of-staff" ? [] : ["Chief of Staff Agent"],
                currentTask: null,
                lastActivity: null,
              }
            : agent
        ),
      }));
    },
    createWorkflow: (name, agentIds) => {
      if (!name.trim()) return;
      setData((prev) => ({
        ...prev,
        workflows: [
          ...prev.workflows,
          {
            id: makeId(),
            name: name.trim(),
            agentIds,
            approvalStages: 1,
            triggers: ["Manual"],
            escalationPath: ["Friendly reminder", "Persistent follow-up", "Accountability warning", "Public accountability draft (approval required)"],
          },
        ],
      }));
    },
  }), [state, data]);

  return <PlatformContext.Provider value={value}>{children}</PlatformContext.Provider>;
}

export function usePlatform() {
  const context = useContext(PlatformContext);
  if (!context) {
    throw new Error("usePlatform must be used within PlatformProvider");
  }
  return context;
}
