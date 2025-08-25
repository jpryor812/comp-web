import { SupabaseClient, User, Session } from '@supabase/supabase-js';

export const supabase: SupabaseClient;

export interface Profile {
  id: string;
  user_id: string;
  username: string;
  first_name: string;
  last_name: string;
  user_type: 'student' | 'recruiter';
  email: string;
}

export function getUserTypeFromEmail(email: string): 'student' | 'recruiter' | undefined;

export function getCurrentUser(): Promise<{
  user: User | null;
  profile: Profile | null;
  error: any;
}>;

export function hasRouteAccess(userType: string, route: string): boolean;

export function fetchChallengeOptions(): Promise<Array<{ id: string; label: string }>>;

export function fetchEducationModules(): Promise<Array<{ id: string; label: string }>>;

export function fetchCompetitionOptions(): Promise<Array<{ id: string; label: string }>>;

export function saveJobDescription(jobDescription: string): Promise<any>;

export function postCompleteJob(jobData: any): Promise<any>;

export function fetchJobPostings(filters?: any): Promise<any>;

export function fetchEducationModulesWithDescriptions(): Promise<any>;

export function fetchChallengesWithDescriptions(): Promise<any>;

export function fetchEducationLessons(): Promise<any>;
export function fetchEducationParagraphs(lessonId: string): Promise<Array<{
  id: string;
  lesson_id: string;
  content: string;
  order_index: number;
  main_idea?: string;
}>>;

export function fetchEducationLessons(): Promise<Array<{
  id: string;
  chapter_id: string;
  title: string;
  content: string;
  order_index: number;
  reward: number;
}>>;

export function getUserJournalEntries(): Promise<{
  success: boolean;
  journalEntries?: Array<{
    lesson: {
      id: string;
      chapter_id: string;
      title: string;
      content: string;
      order_index: number;
      reward?: number;
    };
    keyPoints: Array<{
      text: string;
      paragraphIndex: number;
    }>;
    completedAt: string;
  }>;
  error?: string;
}>;

export function fetchQuizQuestions(lessonId: string): Promise<any>;

export function fetchQuizOptions(questionIds: string[]): Promise<any>;

export function recordChallengeCompletion(
  challengeCategory: string,
  difficulty: string,
  userId: string,
  correctAnswers: number,
  totalQuestions: number,
  completionTimeMs: number
): Promise<{
  success: boolean;
  alreadyCompleted?: boolean;
  betterScore?: boolean;
  isNewRecord?: boolean;
  error?: any;
}>;

export function recordLessonCompletion(lessonId: string, userId: string): Promise<any>;

export function signUp(
  email: string,
  password: string,
  username: string,
  firstName?: string,
  lastName?: string,
  companyName?: string
): Promise<any>;

export function logIn(email: string, password: string): Promise<any>;

export function logOut(): Promise<any>;

export function getValidSession(): Promise<{ session: Session | null; error: any }>;

export function handleAuthError(error?: string): Promise<any>;

export function makeAuthenticatedRequest(url: string, options?: any): Promise<any>;

export function debugAuthState(): Promise<any>;

export function debugChallengeTableAccess(): Promise<any>;

export function sendMessage(
  recipientId: string,
  messageText: string,
  subject?: string | null
): Promise<any>;

export function getConversationMessages(otherUserId: string, limit?: number): Promise<any>;

export function getUserConversations(): Promise<any>;

export function markMessagesAsRead(messageIds: string[]): Promise<any>;

export function getUnreadMessageCount(): Promise<any>;

export function getUserProfileById(userId: string): Promise<any>;

export function getStudentProfiles(): Promise<any>;

export function getAllUserProfiles(): Promise<any>;

export function debugCurrentUserProfile(): Promise<any>;

export function getUserCompletedEducation(): Promise<any>;

export function getUserCompletedChallenges(): Promise<any>;

export function submitJobApplication(jobId: string, applicationData?: any): Promise<any>;

export function getUserAppliedJobs(): Promise<any>;

export function getJobApplicants(recruiterId?: string | null): Promise<any>;

export function uploadJobApplicationFile(
  file: File,
  fileType: string,
  jobId: string
): Promise<any>;

export function deleteJobApplicationFile(
  filePath: string,
  bucket?: string
): Promise<any>;

export function submitJobApplicationWithFiles(
  jobId: string,
  applicationData: any,
  files: any
): Promise<any>;

export function updateRecruiterLastViewedApplicants(): Promise<any>;

export function getRecruiterLastViewedApplicants(): Promise<any>;

export function generateJobMatchScore(jobId: string): Promise<any>;

export function getJobMatchScore(jobId: string): Promise<any>;

export function fetchLessonQuotes(lessonId: string): Promise<any>;