// ============================================
// 店舗設定
// ============================================
export type Settings = {
  id: string;
  store_name: string;
  store_address: string | null;
  manager_name: string | null;
  created_at: string;
  updated_at: string;
};

// ============================================
// スタッフ
// ============================================
export type Staff = {
  id: string;
  auth_id: string | null;
  name: string;
  role: "admin" | "staff";
  pin_code: string | null;
  created_at: string;
};

// ============================================
// お知らせ・メモ
// ============================================
export type Notice = {
  id: string;
  type: "preset" | "memo";
  title: string | null;
  content: string;
  priority: "normal" | "important" | "urgent";
  display_date: string;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

// ============================================
// OODAタスク
// ============================================
export type OodaStatus =
  | "observe"
  | "orient"
  | "decide"
  | "act"
  | "completed"
  | "reloop";

export type OodaCategory =
  | "hygiene"
  | "quality"
  | "safety"
  | "efficiency"
  | "other";

export type OodaUrgency = "high" | "medium" | "low";
export type OodaEvaluation = "excellent" | "good" | "fair" | "poor";

export type OodaTask = {
  id: string;
  status: OodaStatus;
  category: OodaCategory;
  observe_content: string;
  observe_date: string;
  orient_content: string | null;
  orient_impact: string | null;
  orient_urgency: OodaUrgency | null;
  decide_content: string | null;
  decide_assignee: string | null;
  decide_deadline: string | null;
  act_content: string | null;
  act_result: string | null;
  act_completed_date: string | null;
  act_evaluation: OodaEvaluation | null;
  parent_task_id: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

// ============================================
// チェックリスト: 自己チェック
// ============================================
export type SelfCheck = {
  id: string;
  check_date: string;
  staff_id: string | null;
  temperature: number | null;
  no_health_issues: boolean;
  no_symptoms: boolean;
  no_hand_injuries: boolean;
  nails_trimmed: boolean;
  clean_uniform: boolean;
  hair_covered: boolean;
  no_accessories: boolean;
  hands_washed: boolean;
  notes: string | null;
  created_at: string;
};

// ============================================
// チェックリスト: 洗浄消毒
// ============================================
export type SanitationCheck = {
  id: string;
  check_date: string;
  staff_id: string | null;
  cooking_surface: boolean;
  cutting_boards: boolean;
  knives: boolean;
  sinks: boolean;
  fridge_handles: boolean;
  dishes: boolean;
  floors: boolean;
  trash_bins: boolean;
  hand_wash_supplies: boolean;
  sanitizer_used: string | null;
  notes: string | null;
  created_at: string;
};

// ============================================
// チェックリスト: 温度チェック
// ============================================
export type TemperatureCheck = {
  id: string;
  check_date: string;
  staff_id: string | null;
  fridge_1_temp: number | null;
  fridge_2_temp: number | null;
  freezer_1_temp: number | null;
  freezer_2_temp: number | null;
  has_abnormality: boolean;
  abnormality_action: string | null;
  notes: string | null;
  created_at: string;
};

// ============================================
// 清掃タスク
// ============================================
export type CleaningStatus =
  | "pending"
  | "completed"
  | "incomplete"
  | "carried_over";

export type RecurrenceType = "none" | "weekly" | "monthly" | "custom";

export type CleaningTask = {
  id: string;
  location_name: string;
  description: string | null;
  scheduled_date: string;
  assignee: string | null;
  status: CleaningStatus;
  carried_over_to: string | null;
  completed_by: string | null;
  completed_at: string | null;
  notes: string | null;
  recurrence_type: RecurrenceType | null;
  recurrence_day_of_week: number | null;
  recurrence_day_of_month: number | null;
  created_at: string;
  updated_at: string;
};
