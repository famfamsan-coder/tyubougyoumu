-- ============================================
-- 店舗設定
-- ============================================
CREATE TABLE settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_name TEXT NOT NULL DEFAULT '',
  store_address TEXT DEFAULT '',
  manager_name TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 初期レコード
INSERT INTO settings (store_name) VALUES ('');

-- ============================================
-- ユーザー / スタッフ管理（Supabase Auth連携）
-- ============================================
CREATE TABLE staff (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'staff' CHECK (role IN ('admin', 'staff')),
  pin_code TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================
-- お知らせ・朝礼メモ
-- ============================================
CREATE TABLE notices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type TEXT NOT NULL CHECK (type IN ('preset', 'memo')),
  title TEXT,
  content TEXT NOT NULL,
  priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('normal', 'important', 'urgent')),
  display_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_by UUID REFERENCES staff(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_notices_display_date ON notices(display_date);
CREATE INDEX idx_notices_priority ON notices(priority);

-- ============================================
-- OODAループ タスク
-- ============================================
CREATE TABLE ooda_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  status TEXT NOT NULL DEFAULT 'observe' CHECK (status IN ('observe', 'orient', 'decide', 'act', 'completed', 'reloop')),
  category TEXT NOT NULL DEFAULT 'other' CHECK (category IN ('hygiene', 'quality', 'safety', 'efficiency', 'other')),

  observe_content TEXT NOT NULL,
  observe_date TIMESTAMPTZ DEFAULT now(),

  orient_content TEXT,
  orient_impact TEXT,
  orient_urgency TEXT CHECK (orient_urgency IN ('high', 'medium', 'low')),

  decide_content TEXT,
  decide_assignee TEXT,
  decide_deadline DATE,

  act_content TEXT,
  act_result TEXT,
  act_completed_date DATE,
  act_evaluation TEXT CHECK (act_evaluation IN ('excellent', 'good', 'fair', 'poor')),

  parent_task_id UUID REFERENCES ooda_tasks(id),
  created_by UUID REFERENCES staff(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_ooda_status ON ooda_tasks(status);
CREATE INDEX idx_ooda_category ON ooda_tasks(category);

-- ============================================
-- チェックリスト: 自己チェック
-- ============================================
CREATE TABLE self_checks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  check_date DATE NOT NULL DEFAULT CURRENT_DATE,
  staff_id UUID REFERENCES staff(id),
  temperature NUMERIC(3,1),
  no_health_issues BOOLEAN DEFAULT FALSE,
  no_symptoms BOOLEAN DEFAULT FALSE,
  no_hand_injuries BOOLEAN DEFAULT FALSE,
  nails_trimmed BOOLEAN DEFAULT FALSE,
  clean_uniform BOOLEAN DEFAULT FALSE,
  hair_covered BOOLEAN DEFAULT FALSE,
  no_accessories BOOLEAN DEFAULT FALSE,
  hands_washed BOOLEAN DEFAULT FALSE,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_self_checks_date ON self_checks(check_date);

-- ============================================
-- チェックリスト: 洗浄消毒
-- ============================================
CREATE TABLE sanitation_checks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  check_date DATE NOT NULL DEFAULT CURRENT_DATE,
  staff_id UUID REFERENCES staff(id),
  cooking_surface BOOLEAN DEFAULT FALSE,
  cutting_boards BOOLEAN DEFAULT FALSE,
  knives BOOLEAN DEFAULT FALSE,
  sinks BOOLEAN DEFAULT FALSE,
  fridge_handles BOOLEAN DEFAULT FALSE,
  dishes BOOLEAN DEFAULT FALSE,
  floors BOOLEAN DEFAULT FALSE,
  trash_bins BOOLEAN DEFAULT FALSE,
  hand_wash_supplies BOOLEAN DEFAULT FALSE,
  sanitizer_used TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_sanitation_checks_date ON sanitation_checks(check_date);

-- ============================================
-- チェックリスト: 温度チェック
-- ============================================
CREATE TABLE temperature_checks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  check_date DATE NOT NULL DEFAULT CURRENT_DATE,
  staff_id UUID REFERENCES staff(id),
  fridge_1_temp NUMERIC(4,1),
  fridge_2_temp NUMERIC(4,1),
  freezer_1_temp NUMERIC(4,1),
  freezer_2_temp NUMERIC(4,1),
  has_abnormality BOOLEAN DEFAULT FALSE,
  abnormality_action TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_temperature_checks_date ON temperature_checks(check_date);

-- ============================================
-- 清掃リスト
-- ============================================
CREATE TABLE cleaning_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  location_name TEXT NOT NULL,
  description TEXT,
  scheduled_date DATE NOT NULL,
  assignee TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'incomplete', 'carried_over')),
  carried_over_to DATE,
  completed_by UUID REFERENCES staff(id),
  completed_at TIMESTAMPTZ,
  notes TEXT,
  recurrence_type TEXT CHECK (recurrence_type IN ('none', 'weekly', 'monthly', 'custom')),
  recurrence_day_of_week INT,
  recurrence_day_of_month INT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_cleaning_scheduled ON cleaning_tasks(scheduled_date);
CREATE INDEX idx_cleaning_status ON cleaning_tasks(status);

-- ============================================
-- RLS（Row Level Security）
-- ============================================
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE notices ENABLE ROW LEVEL SECURITY;
ALTER TABLE ooda_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE self_checks ENABLE ROW LEVEL SECURITY;
ALTER TABLE sanitation_checks ENABLE ROW LEVEL SECURITY;
ALTER TABLE temperature_checks ENABLE ROW LEVEL SECURITY;
ALTER TABLE cleaning_tasks ENABLE ROW LEVEL SECURITY;

-- 認証済みユーザーは全テーブルの読み書きを許可
CREATE POLICY "Authenticated users can do everything" ON settings FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can do everything" ON staff FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can do everything" ON notices FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can do everything" ON ooda_tasks FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can do everything" ON self_checks FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can do everything" ON sanitation_checks FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can do everything" ON temperature_checks FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can do everything" ON cleaning_tasks FOR ALL USING (auth.role() = 'authenticated');
