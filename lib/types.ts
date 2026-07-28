export type User = {
  id?: string;
  email: string;
  plan?: "free" | "pro" | string;
  name?: string;
  email_verified?: boolean;
};

export type Monitor = {
  id: string | number;
  url: string;
  instruction?: string;
  target_description?: string;
  name?: string;
  title?: string;
  status?: string;
  enabled?: boolean;
  is_active?: boolean;
  last_checked_at?: string | null;
  last_change_summary?: string | null;
  created_at?: string;
};

export type BillingStatus = {
  plan: string;
  subscription_status?: string;
  current_period_end?: string | null;
};

export type Usage = {
  plan: string;
  monitor_count: number;
  monitor_limit: number;
  unread_alerts: number;
  extractions_used_this_month: number;
  extraction_limit: number | null;
};

export type AgentProposal = {
  url: string;
  target_description: string;
  condition: string | null;
  reasoning: string;
  confidence: number;
};

export type AgentRun = {
  id: string;
  goal: string;
  status: string;
  search_queries_used: string[];
  proposals: AgentProposal[];
  confirmed_monitor_ids: string[];
  error_message: string | null;
  created_at: string;
  completed_at: string | null;
};

export type AgentConfirmRejected = {
  proposal_index: number;
  url?: string | null;
  status_code: number;
  reason: string;
};

export type AgentConfirmResponse = {
  run_id: string;
  status: string;
  created: Array<{ proposal_index: number; monitor: Monitor }>;
  rejected: AgentConfirmRejected[];
};
