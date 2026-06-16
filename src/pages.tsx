import { useMemo, useState } from "react";
import { ActionButton, PageHeader, StatePanel, StatusChip } from "./components/ui";
import { usePlatform } from "./context/platform-context";

function LoadingState() {
  return <StatePanel title="Loading workspace" description="Reading your real orchestration state and connection details." />;
}

function ErrorState({ onRetry }: { onRetry: () => void }) {
  return <StatePanel title="Workspace load failed" description="The local workspace state could not be read. Retry to recover." cta={<ActionButton onClick={onRetry}>Retry</ActionButton>} />;
}

function RequireWorkspace({ onConnect }: { onConnect: () => void }) {
  return (
    <StatePanel
      title="Connect your workspace"
      description="Entrepreneur Visibility OS only shows live data from connected agents and integrations. Connect your workspace to start orchestration."
      cta={<ActionButton onClick={onConnect}>Connect Workspace</ActionButton>}
    />
  );
}

export function AgentWorkspacePage() {
  const { state, data, connectWorkspace, retryBootstrap, addAgent, removeAgent, toggleAgentConnection, replaceAgent } = usePlatform();
  const [selectedTemplate, setSelectedTemplate] = useState(data.agentTemplates[0]?.id ?? "");

  if (state === "loading") return <LoadingState />;
  if (state === "error") return <ErrorState onRetry={retryBootstrap} />;

  return (
    <div>
      <PageHeader
        title="Agent Workspace"
        description="Manage Chatchat agents, orchestrate dependencies, and coordinate execution through your Chief of Staff layer."
        action={
          <ActionButton onClick={() => addAgent(selectedTemplate)} disabled={!data.workspaceConnected || !selectedTemplate}>
            Add Agent
          </ActionButton>
        }
      />

      {!data.workspaceConnected ? (
        <RequireWorkspace onConnect={connectWorkspace} />
      ) : (
        <>
          <div className="panel mb-6 grid gap-3 p-4 md:grid-cols-[1fr_auto] md:items-center">
            <div>
              <p className="text-sm text-slate-300">Agent registry is dynamic. Add, remove, disable, or replace agents without changing architecture.</p>
            </div>
            <select className="rounded-xl border border-white/20 bg-slate-950 px-3 py-2 text-sm text-white" value={selectedTemplate} onChange={(event) => setSelectedTemplate(event.target.value)}>
              {data.agentTemplates.map((template) => (
                <option key={template.id} value={template.id}>{template.name}</option>
              ))}
            </select>
          </div>

          {data.agents.length === 0 ? (
            <StatePanel title="No agents connected" description="Add your first Chatchat agent. Activity, logs, and task status appear only after a real connection exists." />
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {data.agents.map((agent) => (
                <article key={agent.id} className="panel animate-fade-in p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-semibold text-white">{agent.name}</h3>
                      <p className="text-sm text-slate-300">{agent.type} · {agent.provider}</p>
                    </div>
                    <StatusChip label={agent.status} />
                  </div>
                  <dl className="mt-4 grid gap-2 text-sm text-slate-300">
                    <div><dt className="inline text-slate-400">Connected Tools:</dt> <dd className="inline">{agent.connectedTools.length ? agent.connectedTools.join(", ") : "None connected"}</dd></div>
                    <div><dt className="inline text-slate-400">Last Activity:</dt> <dd className="inline">{agent.lastActivity ?? "No activity yet"}</dd></div>
                    <div><dt className="inline text-slate-400">Current Task:</dt> <dd className="inline">{agent.currentTask ?? "No task assigned"}</dd></div>
                    <div><dt className="inline text-slate-400">Dependencies:</dt> <dd className="inline">{agent.dependencies.length ? agent.dependencies.join(", ") : "None"}</dd></div>
                  </dl>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <ActionButton onClick={() => toggleAgentConnection(agent.id)}>{agent.status === "connected" ? "Disconnect" : "Connect"}</ActionButton>
                    <ActionButton onClick={() => removeAgent(agent.id)}>Remove</ActionButton>
                    <ActionButton onClick={() => replaceAgent(agent.id, selectedTemplate)}>Replace</ActionButton>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export function HomeDashboardPage() {
  const { state, data, retryBootstrap, connectWorkspace } = usePlatform();
  if (state === "loading") return <LoadingState />;
  if (state === "error") return <ErrorState onRetry={retryBootstrap} />;
  if (!data.workspaceConnected) return <RequireWorkspace onConnect={connectWorkspace} />;

  const cards = [
    ["Connected Agents", data.agents.filter((agent) => agent.status === "connected").length],
    ["Active Workflows", data.workflows.length],
    ["Pending Reviews", data.reviews.length],
    ["Notifications", data.agentLogs.length],
  ] as const;

  return (
    <div>
      <PageHeader title="Home Dashboard" description="Operational snapshot across agents, workflows, pending decisions, and execution accountability." />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {cards.map(([label, value]) => (
          <section key={label} className="panel p-4">
            <p className="text-sm text-slate-400">{label}</p>
            <p className="mt-2 text-3xl font-bold text-white">{value}</p>
          </section>
        ))}
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section className="panel p-5">
          <p className="kicker">Accountability Agent</p>
          <h3 className="mt-1 text-lg font-semibold text-white">Execution Status</h3>
          {data.accountabilityRecords.length === 0 ? (
            <p className="mt-3 text-slate-300">No active commitments yet. Add goals and deadlines to start tracking On Track / At Risk / Behind Schedule / Overdue status.</p>
          ) : null}
        </section>
        <section className="panel p-5">
          <h3 className="text-lg font-semibold text-white">Recent Activity</h3>
          {data.agentLogs.length === 0 ? <p className="mt-3 text-slate-300">No activity yet. Logs appear only after connected agents execute real tasks.</p> : null}
        </section>
      </div>
    </div>
  );
}

export function WorkflowBuilderPage() {
  const { state, data, retryBootstrap, connectWorkspace, createWorkflow } = usePlatform();
  const [name, setName] = useState("");
  const [selected, setSelected] = useState<string[]>([]);

  if (state === "loading") return <LoadingState />;
  if (state === "error") return <ErrorState onRetry={retryBootstrap} />;
  if (!data.workspaceConnected) return <RequireWorkspace onConnect={connectWorkspace} />;

  const toggle = (id: string) => setSelected((prev) => (prev.includes(id) ? prev.filter((value) => value !== id) : [...prev, id]));

  return (
    <div>
      <PageHeader title="Workflow Builder" description="Node-based orchestration with approvals, triggers, and escalation paths." />
      <div className="panel mb-4 p-4">
        <div className="grid gap-3 md:grid-cols-[1fr_auto]">
          <input className="rounded-xl border border-white/20 bg-slate-950 px-3 py-2 text-sm text-white" value={name} onChange={(event) => setName(event.target.value)} placeholder="Workflow name" />
          <ActionButton onClick={() => createWorkflow(name, selected)} disabled={!name.trim()}>Create Workflow</ActionButton>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {data.agents.length === 0 ? <p className="text-sm text-slate-300">Add agents first to build a workflow graph.</p> : data.agents.map((agent) => (
            <button key={agent.id} onClick={() => toggle(agent.id)} className={`rounded-full border px-3 py-1 text-xs ${selected.includes(agent.id) ? "border-sky-300 bg-sky-500/20 text-sky-100" : "border-white/20 text-slate-200"}`}>
              {agent.name}
            </button>
          ))}
        </div>
      </div>
      {data.workflows.length === 0 ? (
        <StatePanel title="No workflows yet" description="Design your first orchestration. Every flow should include explicit approval stages before publishing." />
      ) : (
        <div className="grid gap-4">
          {data.workflows.map((workflow) => (
            <section key={workflow.id} className="panel p-4">
              <h3 className="text-lg font-semibold text-white">{workflow.name}</h3>
              <p className="mt-1 text-sm text-slate-300">Agents: {workflow.agentIds.length} · Approval stages: {workflow.approvalStages}</p>
              <p className="mt-2