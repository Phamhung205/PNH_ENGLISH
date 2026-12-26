import { Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import { MainLayout } from '@/layouts/MainLayout';
import { LoginPage } from '@/pages/LoginPage';
import { RequireAuth, RequireRole, RootRedirect } from '@/routes/guards';

// Existing / shared
import { DashboardDemoPage } from '@/pages/DashboardDemoPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { StudentDashboardPage } from '@/pages/StudentDashboardPage';
import { UnauthorizedPage } from '@/pages/UnauthorizedPage';
import { NotificationsPage } from '@/pages/shared/NotificationsPage';
import { ProfilePage } from '@/pages/shared/ProfilePage';
import { SettingsPage } from '@/pages/shared/SettingsPage';

// Student portal
import { AssignmentsPage } from '@/pages/student/AssignmentsPage';
import { BookDetailPage } from '@/pages/student/BookDetailPage';
import { ClassesPage } from '@/pages/student/ClassesPage';
import { ExamAttemptPage } from '@/pages/student/ExamAttemptPage';
import { ExamDetailPage } from '@/pages/student/ExamDetailPage';
import { ExamListPage } from '@/pages/student/ExamListPage';
import { ExamResultPage } from '@/pages/student/ExamResultPage';
import { LearningBooksPage } from '@/pages/student/LearningBooksPage';
import { LeaderboardPage } from '@/pages/student/LeaderboardPage';
import { ProgressPage } from '@/pages/student/ProgressPage';
import { QuizAttemptPage } from '@/pages/student/QuizAttemptPage';
import { QuizDetailPage } from '@/pages/student/QuizDetailPage';
import { QuizHistoryPage } from '@/pages/student/QuizHistoryPage';
import { QuizListPage } from '@/pages/student/QuizListPage';
import { QuizResultPage } from '@/pages/student/QuizResultPage';
import { UnitDetailPage } from '@/pages/student/UnitDetailPage';
import { VocabularyReviewPage } from '@/pages/student/VocabularyReviewPage';
import { VocabularySetDetailPage } from '@/pages/student/VocabularySetDetailPage';
import { VocabularySetsPage } from '@/pages/student/VocabularySetsPage';
import { WritingEditorPage } from '@/pages/student/WritingEditorPage';
import { WritingFeedbackPage } from '@/pages/student/WritingFeedbackPage';
import { WritingHistoryPage } from '@/pages/student/WritingHistoryPage';
import { WritingListPage } from '@/pages/student/WritingListPage';

// Teacher portal
import { AssignmentCreatePage } from '@/pages/teacher/AssignmentCreatePage';
import { AssignmentListPage } from '@/pages/teacher/AssignmentListPage';
import { ClassDetailPage } from '@/pages/teacher/ClassDetailPage';
import { ClassListPage } from '@/pages/teacher/ClassListPage';
import { QuestionReviewPage } from '@/pages/teacher/QuestionReviewPage';
import { ReportPage } from '@/pages/teacher/ReportPage';
import { TeacherDashboardPage } from '@/pages/teacher/TeacherDashboardPage';
import { TeacherLeaderboardPage } from '@/pages/teacher/TeacherLeaderboardPage';
import { WritingReviewDetailPage } from '@/pages/teacher/WritingReviewDetailPage';
import { WritingReviewListPage } from '@/pages/teacher/WritingReviewListPage';

// Admin portal
import { AdminDashboardPage } from '@/pages/admin/AdminDashboardPage';
import { AdminLeaderboardPage } from '@/pages/admin/AdminLeaderboardPage';
import { AiProcessingPage } from '@/pages/admin/AiProcessingPage';
import { AiSettingsPage } from '@/pages/admin/AiSettingsPage';
import { AuditLogPage } from '@/pages/admin/AuditLogPage';
import { BookManagementPage } from '@/pages/admin/BookManagementPage';
import { ClassManagementPage } from '@/pages/admin/ClassManagementPage';
import { ExamManagementPage } from '@/pages/admin/ExamManagementPage';
import { QuestionImportPage } from '@/pages/admin/QuestionImportPage';
import { QuizManagementPage } from '@/pages/admin/QuizManagementPage';
import { RoleManagementPage } from '@/pages/admin/RoleManagementPage';
import { SystemNotificationPage } from '@/pages/admin/SystemNotificationPage';
import { SystemSettingsPage } from '@/pages/admin/SystemSettingsPage';
import { UserManagementPage } from '@/pages/admin/UserManagementPage';

// Question Bank – A2 Key module (feature pages)
import {
  QuestionBankCreatePage,
  QuestionBankDetailPage,
  QuestionBankEditPage,
  QuestionBankListPage,
} from '@/features/question-bank/pages';

export function AppRouter() {
  return (
    <ErrorBoundary>
      <Routes>
        {/* Public auth page — no sidebar/header, real backend login only. */}
        <Route path="/login" element={<LoginPage />} />

        <Route
          element={
            <RequireAuth>
              <MainLayout />
            </RequireAuth>
          }
        >
          <Route path="/" element={<RootRedirect />} />
          <Route path="/unauthorized" element={<UnauthorizedPage />} />
          <Route path="/design-system" element={<DashboardDemoPage />} />

          {/* ---------- STUDENT ---------- */}
          <Route
            path="/student"
            element={
              <RequireRole roles={['STUDENT']}>
                <StudentDashboardPage />
              </RequireRole>
            }
          />
          <Route
            path="/student/dashboard"
            element={
              <RequireRole roles={['STUDENT']}>
                <StudentDashboardPage />
              </RequireRole>
            }
          />
          <Route
            path="/student/learning-books"
            element={
              <RequireRole roles={['STUDENT']}>
                <LearningBooksPage />
              </RequireRole>
            }
          />
          <Route
            path="/student/learning-books/:bookId"
            element={
              <RequireRole roles={['STUDENT']}>
                <BookDetailPage />
              </RequireRole>
            }
          />
          <Route
            path="/student/learning-books/:bookId/units/:unitId"
            element={
              <RequireRole roles={['STUDENT']}>
                <UnitDetailPage />
              </RequireRole>
            }
          />
          <Route
            path="/student/quiz"
            element={
              <RequireRole roles={['STUDENT']}>
                <QuizListPage />
              </RequireRole>
            }
          />
          <Route
            path="/student/quiz/history"
            element={
              <RequireRole roles={['STUDENT']}>
                <QuizHistoryPage />
              </RequireRole>
            }
          />
          <Route
            path="/student/quiz/:quizId"
            element={
              <RequireRole roles={['STUDENT']}>
                <QuizDetailPage />
              </RequireRole>
            }
          />
          <Route
            path="/student/quiz/:quizId/attempt"
            element={
              <RequireRole roles={['STUDENT']}>
                <QuizAttemptPage />
              </RequireRole>
            }
          />
          <Route
            path="/student/quiz/:quizId/result/:attemptId"
            element={
              <RequireRole roles={['STUDENT']}>
                <QuizResultPage />
              </RequireRole>
            }
          />
          <Route
            path="/student/exams"
            element={
              <RequireRole roles={['STUDENT']}>
                <ExamListPage />
              </RequireRole>
            }
          />
          <Route
            path="/student/exams/:examId"
            element={
              <RequireRole roles={['STUDENT']}>
                <ExamDetailPage />
              </RequireRole>
            }
          />
          <Route
            path="/student/exams/:examId/attempt"
            element={
              <RequireRole roles={['STUDENT']}>
                <ExamAttemptPage />
              </RequireRole>
            }
          />
          <Route
            path="/student/exams/:examId/result/:attemptId"
            element={
              <RequireRole roles={['STUDENT']}>
                <ExamResultPage />
              </RequireRole>
            }
          />
          <Route
            path="/student/writing"
            element={
              <RequireRole roles={['STUDENT']}>
                <WritingListPage />
              </RequireRole>
            }
          />
          <Route
            path="/student/writing/history"
            element={
              <RequireRole roles={['STUDENT']}>
                <WritingHistoryPage />
              </RequireRole>
            }
          />
          <Route
            path="/student/writing/feedback/:essayId"
            element={
              <RequireRole roles={['STUDENT']}>
                <WritingFeedbackPage />
              </RequireRole>
            }
          />
          <Route
            path="/student/writing/:taskId"
            element={
              <RequireRole roles={['STUDENT']}>
                <WritingEditorPage />
              </RequireRole>
            }
          />
          <Route
            path="/student/vocabulary"
            element={
              <RequireRole roles={['STUDENT']}>
                <VocabularySetsPage />
              </RequireRole>
            }
          />
          <Route
            path="/student/vocabulary/review"
            element={
              <RequireRole roles={['STUDENT']}>
                <VocabularyReviewPage />
              </RequireRole>
            }
          />
          <Route
            path="/student/vocabulary/:setId"
            element={
              <RequireRole roles={['STUDENT']}>
                <VocabularySetDetailPage />
              </RequireRole>
            }
          />
          <Route
            path="/student/progress"
            element={
              <RequireRole roles={['STUDENT']}>
                <ProgressPage />
              </RequireRole>
            }
          />
          <Route
            path="/student/classes"
            element={
              <RequireRole roles={['STUDENT']}>
                <ClassesPage />
              </RequireRole>
            }
          />
          <Route
            path="/student/assignments"
            element={
              <RequireRole roles={['STUDENT']}>
                <AssignmentsPage />
              </RequireRole>
            }
          />
          <Route
            path="/student/leaderboard"
            element={
              <RequireRole roles={['STUDENT']}>
                <LeaderboardPage />
              </RequireRole>
            }
          />

          {/* ---------- TEACHER ---------- */}
          <Route
            path="/teacher/dashboard"
            element={
              <RequireRole roles={['TEACHER', 'ADMIN']}>
                <TeacherDashboardPage />
              </RequireRole>
            }
          />
          <Route
            path="/teacher/classes"
            element={
              <RequireRole roles={['TEACHER', 'ADMIN']}>
                <ClassListPage />
              </RequireRole>
            }
          />
          <Route
            path="/teacher/classes/:classId"
            element={
              <RequireRole roles={['TEACHER', 'ADMIN']}>
                <ClassDetailPage />
              </RequireRole>
            }
          />
          <Route
            path="/teacher/assignments"
            element={
              <RequireRole roles={['TEACHER', 'ADMIN']}>
                <AssignmentListPage />
              </RequireRole>
            }
          />
          <Route
            path="/teacher/assignments/create"
            element={
              <RequireRole roles={['TEACHER', 'ADMIN']}>
                <AssignmentCreatePage />
              </RequireRole>
            }
          />
          <Route
            path="/teacher/question-bank"
            element={
              <RequireRole roles={['TEACHER', 'ADMIN']}>
                <QuestionBankListPage />
              </RequireRole>
            }
          />
          <Route
            path="/teacher/question-bank/create"
            element={
              <RequireRole roles={['TEACHER', 'ADMIN']}>
                <QuestionBankCreatePage />
              </RequireRole>
            }
          />
          <Route
            path="/teacher/question-bank/:questionId"
            element={
              <RequireRole roles={['TEACHER', 'ADMIN']}>
                <QuestionBankDetailPage />
              </RequireRole>
            }
          />
          <Route
            path="/teacher/question-bank/:questionId/edit"
            element={
              <RequireRole roles={['TEACHER', 'ADMIN']}>
                <QuestionBankEditPage />
              </RequireRole>
            }
          />
          <Route
            path="/teacher/review"
            element={
              <RequireRole roles={['TEACHER', 'ADMIN']}>
                <QuestionReviewPage />
              </RequireRole>
            }
          />
          <Route
            path="/teacher/writing-review"
            element={
              <RequireRole roles={['TEACHER', 'ADMIN']}>
                <WritingReviewListPage />
              </RequireRole>
            }
          />
          <Route
            path="/teacher/writing-review/:essayId"
            element={
              <RequireRole roles={['TEACHER', 'ADMIN']}>
                <WritingReviewDetailPage />
              </RequireRole>
            }
          />
          <Route
            path="/teacher/reports"
            element={
              <RequireRole roles={['TEACHER', 'ADMIN']}>
                <ReportPage />
              </RequireRole>
            }
          />
          <Route
            path="/teacher/leaderboard"
            element={
              <RequireRole roles={['TEACHER', 'ADMIN']}>
                <TeacherLeaderboardPage />
              </RequireRole>
            }
          />

          {/* ---------- ADMIN ---------- */}
          <Route
            path="/admin/dashboard"
            element={
              <RequireRole roles={['ADMIN']}>
                <AdminDashboardPage />
              </RequireRole>
            }
          />
          <Route
            path="/admin/users"
            element={
              <RequireRole roles={['ADMIN']}>
                <UserManagementPage />
              </RequireRole>
            }
          />
          <Route
            path="/admin/roles"
            element={
              <RequireRole roles={['ADMIN']}>
                <RoleManagementPage />
              </RequireRole>
            }
          />
          <Route
            path="/admin/classes"
            element={
              <RequireRole roles={['ADMIN']}>
                <ClassManagementPage />
              </RequireRole>
            }
          />
          <Route
            path="/admin/books"
            element={
              <RequireRole roles={['ADMIN']}>
                <BookManagementPage />
              </RequireRole>
            }
          />
          <Route
            path="/admin/question-bank"
            element={
              <RequireRole roles={['ADMIN']}>
                <QuestionBankListPage />
              </RequireRole>
            }
          />
          <Route
            path="/admin/question-bank/create"
            element={
              <RequireRole roles={['ADMIN']}>
                <QuestionBankCreatePage />
              </RequireRole>
            }
          />
          <Route
            path="/admin/question-bank/import"
            element={
              <RequireRole roles={['ADMIN']}>
                <QuestionImportPage />
              </RequireRole>
            }
          />
          <Route
            path="/admin/question-bank/:questionId"
            element={
              <RequireRole roles={['ADMIN']}>
                <QuestionBankDetailPage />
              </RequireRole>
            }
          />
          <Route
            path="/admin/question-bank/:questionId/edit"
            element={
              <RequireRole roles={['ADMIN']}>
                <QuestionBankEditPage />
              </RequireRole>
            }
          />
          <Route
            path="/admin/quizzes"
            element={
              <RequireRole roles={['ADMIN']}>
                <QuizManagementPage />
              </RequireRole>
            }
          />
          <Route
            path="/admin/exams"
            element={
              <RequireRole roles={['ADMIN']}>
                <ExamManagementPage />
              </RequireRole>
            }
          />
          <Route
            path="/admin/ai-processing"
            element={
              <RequireRole roles={['ADMIN']}>
                <AiProcessingPage />
              </RequireRole>
            }
          />
          <Route
            path="/admin/ai-settings"
            element={
              <RequireRole roles={['ADMIN']}>
                <AiSettingsPage />
              </RequireRole>
            }
          />
          <Route
            path="/admin/notifications"
            element={
              <RequireRole roles={['ADMIN']}>
                <SystemNotificationPage />
              </RequireRole>
            }
          />
          <Route
            path="/admin/audit-logs"
            element={
              <RequireRole roles={['ADMIN']}>
                <AuditLogPage />
              </RequireRole>
            }
          />
          <Route
            path="/admin/settings"
            element={
              <RequireRole roles={['ADMIN']}>
                <SystemSettingsPage />
              </RequireRole>
            }
          />
          <Route
            path="/admin/leaderboard"
            element={
              <RequireRole roles={['ADMIN']}>
                <AdminLeaderboardPage />
              </RequireRole>
            }
          />

          {/* ---------- SHARED ACCOUNT ---------- */}
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/settings" element={<SettingsPage />} />

          {/* ---------- LEGACY REDIRECTS ---------- */}
          <Route path="/dashboard" element={<Navigate to="/student/dashboard" replace />} />
          <Route path="/learning-books" element={<Navigate to="/student/learning-books" replace />} />
          <Route path="/learning-books/:bookId" element={<Navigate to="/student/learning-books" replace />} />
          <Route path="/quiz" element={<Navigate to="/student/quiz" replace />} />
          <Route path="/exams" element={<Navigate to="/student/exams" replace />} />
          <Route path="/writing" element={<Navigate to="/student/writing" replace />} />
          <Route path="/vocabulary" element={<Navigate to="/student/vocabulary" replace />} />
          <Route path="/progress" element={<Navigate to="/student/progress" replace />} />
          <Route path="/leaderboard" element={<Navigate to="/student/leaderboard" replace />} />
          <Route path="/teacher/grading" element={<Navigate to="/teacher/writing-review" replace />} />

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </ErrorBoundary>
  );
}
