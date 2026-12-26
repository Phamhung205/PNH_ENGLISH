import { useCallback, useMemo } from 'react';
import { useCollection } from '@/hooks/useCollection';
import { useAuth } from '@/contexts/AuthContext';
import { pushAuditLog, uid } from '@/repositories';
import { a2QuestionRepository } from '../data/repository';
import {
  duplicateQuestion as buildDuplicate,
  withTouch,
} from '../services/questionBankService';
import type { AuditAction } from '@/types';
import type { A2Question, A2ReviewRecord, A2Status } from '../types';

export interface QuestionBankStats {
  total: number;
  reading: number;
  writing: number;
  listening: number;
  approved: number;
  pending: number;
  draft: number;
}

function computeStats(items: A2Question[]): QuestionBankStats {
  return items.reduce<QuestionBankStats>(
    (acc, item) => {
      acc.total += 1;
      if (item.skill === 'Reading') acc.reading += 1;
      if (item.skill === 'Writing') acc.writing += 1;
      if (item.skill === 'Listening') acc.listening += 1;
      if (item.status === 'Approved') acc.approved += 1;
      if (item.status === 'Pending') acc.pending += 1;
      if (item.status === 'Draft') acc.draft += 1;
      return acc;
    },
    { total: 0, reading: 0, writing: 0, listening: 0, approved: 0, pending: 0, draft: 0 }
  );
}

const STATUS_ACTION: Partial<Record<A2Status, AuditAction>> = {
  Approved: 'approve',
  Rejected: 'reject',
};

/**
 * Hook quản lý CRUD + quy trình duyệt cho ngân hàng câu hỏi A2.
 * Ghi Audit Log cho mọi thao tác thay đổi dữ liệu.
 */
export function useA2Questions() {
  const collection = useCollection<A2Question>(a2QuestionRepository);
  const { items, isLoading, error, reload, setItems, create, update, remove, reset } =
    collection;
  const { user, role } = useAuth();
  const actorName = user?.name ?? 'Người dùng';
  const actorId = user?.id ?? '';

  const actorRoleLabel = role === 'ADMIN' ? 'Quản trị viên' : 'Giảng viên';

  const log = useCallback(
    (action: AuditAction, entityId: string, summary: string) => {
      pushAuditLog({
        actor: actorName,
        actorRole: actorRoleLabel,
        action,
        entity: 'Câu hỏi A2 Key',
        entityId,
        summary,
      });
    },
    [actorName, actorRoleLabel]
  );

  const stats = useMemo(() => computeStats(items), [items]);

  const createQuestion = useCallback(
    async (question: A2Question) => {
      const created = await create(question);
      log('create', created.id, `Tạo câu hỏi ${created.id}`);
      return created;
    },
    [create, log]
  );

  const updateQuestion = useCallback(
    async (question: A2Question, options?: { touch?: boolean; silent?: boolean }) => {
      const next = options?.touch ? withTouch(question) : question;
      await update(next.id, next as Partial<A2Question>);
      if (!options?.silent) log('update', next.id, `Cập nhật câu hỏi ${next.id}`);
      return next;
    },
    [update, log]
  );

  const deleteQuestions = useCallback(
    async (ids: string[]) => {
      for (const id of ids) {
        await remove(id);
      }
      log('delete', ids.join(', '), `Xoá ${ids.length} câu hỏi`);
    },
    [remove, log]
  );

  const changeStatus = useCallback(
    async (id: string, status: A2Status, reason?: string) => {
      const current = items.find((item) => item.id === id);
      if (!current) return;
      const now = new Date().toISOString();
      const patch: Partial<A2Question> = {
        status,
        updatedAt: now,
        version: current.version + 1,
      };
      if (status === 'Approved' || status === 'Rejected') {
        const record: A2ReviewRecord = {
          id: uid('rev'),
          reviewerId: actorId,
          reviewerName: actorName,
          decision: status,
          reason,
          reviewedAt: now,
        };
        patch.reviewHistory = [...current.reviewHistory, record];
      }
      await update(id, patch);
      log(
        STATUS_ACTION[status] ?? 'update',
        id,
        `Chuyển trạng thái ${id} → ${status}`
      );
    },
    [items, update, log, actorId, actorName]
  );

  const setStatusForMany = useCallback(
    async (ids: string[], status: A2Status) => {
      for (const id of ids) {
        await changeStatus(id, status);
      }
    },
    [changeStatus]
  );

  const duplicateOne = useCallback(
    async (id: string) => {
      const source = items.find((item) => item.id === id);
      if (!source) return undefined;
      const clone = buildDuplicate(source, items, {
        createdBy: actorId,
        createdByName: actorName,
      });
      const created = await create(clone);
      log('create', created.id, `Nhân bản câu hỏi ${source.id} → ${created.id}`);
      return created;
    },
    [items, create, log, actorId, actorName]
  );

  return {
    questions: items,
    isLoading,
    error,
    reload,
    reset,
    setItems,
    stats,
    createQuestion,
    updateQuestion,
    deleteQuestions,
    changeStatus,
    setStatusForMany,
    duplicateOne,
    actorName,
    actorId,
    role,
  };
}

export type UseA2QuestionsResult = ReturnType<typeof useA2Questions>;
