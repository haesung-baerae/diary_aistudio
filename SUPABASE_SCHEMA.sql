-- ==========================================
-- 1. 자존감 다이어리 테이블 생성 SQL
-- ==========================================

-- 기존 테이블 삭제 (필요한 경우만 사용)
-- DROP TABLE IF EXISTS diary_entries;

CREATE TABLE diary_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    thing1 TEXT NOT NULL,
    thing2 TEXT NOT NULL,
    thing3 TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- 각 회원이 하루에 한 번만 기록할 수 있도록 복합 유니크 제약 설정
    CONSTRAINT unique_user_date UNIQUE (user_id, date)
);

-- 인덱스 추가 (조회 속도 최적화)
CREATE INDEX idx_diary_entries_user_date ON diary_entries(user_id, date);

-- ==========================================
-- 2. 행 레벨 보안 (Row Level Security, RLS) 설정
-- ==========================================

-- RLS 활성화
ALTER TABLE diary_entries ENABLE ROW LEVEL SECURITY;

-- 2-1. 내 기록만 조회할 수 있는 정책
CREATE POLICY "사용자는 본인의 자존감 다이어리 기록만 조회할 수 있습니다."
ON diary_entries
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- 2-2. 내 기록만 삽입할 수 있는 정책
CREATE POLICY "사용자는 본인의 이름으로 다이어리 기록을 추가할 수 있습니다."
ON diary_entries
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- 2-3. 내 기록만 수정할 수 있는 정책
CREATE POLICY "사용자는 본인의 다이어리 기록만 수정할 수 있습니다."
ON diary_entries
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- 2-4. 내 기록만 삭제할 수 있는 정책 (옵션)
CREATE POLICY "사용자는 본인의 다이어리 기록만 삭제할 수 있습니다."
ON diary_entries
FOR DELETE
TO authenticated
USING (auth.uid() = user_id);
