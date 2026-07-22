export type UserRole = 'admin' | 'moderator';

export interface User {
  id: string;
  userId: string;
  name: string;
  role: UserRole;
  subrole: string;
  phone: string;
  joiningDate: string;
  endDate: string;
  lastActive: string;
  payment: boolean;
}

export interface AuthResponse {
  status: 'success' | 'error';
  message: string;
  data: {
    token: string;
    user: User;
  };
}

export interface ApiResponse<T> {
  status: 'success' | 'error';
  message: string;
  data: T;
  errors?: unknown;
}

export type TestStatus = 'draft' | 'live' | 'unpublished' | 'scheduled' | 'expired' | '';
export type TestType = 'chapterwise' | 'pyq' | 'mock';
export type Difficulty = 'easy' | 'medium' | 'hard';
export type CorrectOption = 'option1' | 'option2' | 'option3' | 'option4';

export interface Subject {
  id: string;
  name: string;
  created_at: string;
  updated_at: string;
}

export interface Topic {
  id: string;
  subject_id: string;
  name: string;
  created_at: string;
  updated_at: string;
}

export interface SubTopic {
  id: string;
  topic_id: string;
  name: string;
  created_at: string;
  updated_at: string;
}

export interface Test {
  id: string;
  name: string;
  type: TestType;
  subject: string;
  topics: string[];
  sub_topics: string[];
  questions: string[] | null;
  correct_marks: number;
  unattempt_marks: number;
  wrong_marks: number;
  difficulty: Difficulty;
  total_marks: number;
  total_time: number;
  total_questions: number;
  slot: string | null;
  hidden_from_moderator: boolean | null;
  created_by: number;
  created_at: string;
  updated_by: number | null;
  updated_at: string | null;
  paragraph_question: string | null;
  status: TestStatus | null;
  scheduled_date: string | null;
  expiry_date: string | null;
  original_files?: string[];
}

export type QuestionType = 'mcq' | 'paragraph';

export interface Question {
  id: string;
  type: QuestionType;
  question: string;
  option1: string;
  option2: string;
  option3: string;
  option4: string;
  correct_option: CorrectOption | null;
  explanation: string | null;
  difficulty: Difficulty | null;
  paragraph: string | null;
  media_url: string | null;
  created_by: number;
  created_at: string;
  updated_by: number | null;
  updated_at: string | null;
  test_id: string;
  category: string | null;
  subject: string;
  topic: string | null;
  sub_topic: string | null;
}

export interface CreateTestPayload {
  name: string;
  type: TestType;
  subject: string;
  topics: string[];
  sub_topics: string[];
  correct_marks: number;
  wrong_marks: number;
  unattempt_marks: number;
  difficulty: Difficulty;
  total_marks: number;
  total_time: number;
  total_questions: number;
  status: TestStatus;
  scheduled_date?: string | null;
  expiry_date?: string | null;
  questions?: string[];
}

export interface CreateQuestionPayload {
  type: 'mcq';
  question: string;
  option1: string;
  option2: string;
  option3: string;
  option4: string;
  correct_option: CorrectOption;
  explanation: string;
  difficulty: Difficulty;
  test_id: string;
  subject: string;
  topic: string;
  sub_topic: string;
}

export interface LoginCredentials {
  userId: string;
  password: string;
}
