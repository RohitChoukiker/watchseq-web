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
