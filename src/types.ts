export interface DiaryEntry {
  id?: string;
  user_id?: string;
  date: string; // YYYY-MM-DD format
  thing1: string;
  thing2: string;
  thing3: string;
  created_at?: string;
}

export type ViewType = 'LOGIN' | 'CALENDAR' | 'RECORD';
