import { Input, RichTextEditor, Select } from '@/components/ui';
import { NOTE_DATA_TYPES, SCRIPT_POLICIES } from '../constants';
import type {
  A2ListeningP2,
  AudioScriptPolicy,
  ListeningP2Content,
  NoteDataType,
  NoteGap,
} from '../types';
import { AudioUploader } from '../components/AudioUploader';
import { FieldShell } from '../components/FieldShell';
import { PlaceholderEditor } from '../components/PlaceholderEditor';
import { SectionCard } from '../components/SectionCard';
import { createNoteGap } from '../utils/factory';
import { reconcileGaps } from '../utils/placeholder';
import type { ContentFormProps } from './types';

/** Listening Part 2 – nghe và điền thông tin vào bảng ghi chú. */
export function ListeningP2Form({ question, onChange, errors, disabled }: ContentFormProps<A2ListeningP2>) {
  const setContent = (patch: Partial<ListeningP2Content>) =>
    onChange({ ...question, content: { ...question.content, ...patch } });

  const { content } = question;

  const updateGap = (index: number, patch: Partial<NoteGap>) =>
    setContent({ gaps: content.gaps.map((gap, i) => (i === index ? { ...gap, ...patch } : gap)) });

  const syncGaps = () =>
    setContent(reconcileGaps(content.noteTemplate, content.gaps, createNoteGap));

  return (
    <div className="space-y-5">
      <SectionCard
        id="sec-audio"
        eyebrow="Listening · Part 2"
        title="Audio & kịch bản"
        description="Tải tệp audio cho đề và thiết lập chính sách hiển thị kịch bản."
      >
        <div className="space-y-4">
          <AudioUploader
            value={content.audio}
            error={errors['audio']}
            disabled={disabled}
            onChange={(audio) => setContent({ audio })}
          />

          <FieldShell
            label="Chính sách hiển thị kịch bản"
            hint="Kịch bản chỉ hiển thị cho học viên theo chính sách đã chọn."
          >
            <Select
              value={content.scriptPolicy}
              disabled={disabled}
              onChange={(event) =>
                setContent({ scriptPolicy: event.target.value as AudioScriptPolicy })
              }
              options={SCRIPT_POLICIES}
            />
          </FieldShell>

          <FieldShell label="Kịch bản audio (script)">
            <RichTextEditor
              value={content.audioScript}
              onChange={(html) => setContent({ audioScript: html })}
              placeholder="Nhập lời thoại / nội dung kịch bản…"
              minHeightClass="min-h-[140px]"
            />
          </FieldShell>
        </div>
      </SectionCard>

      <SectionCard
        id="sec-note"
        eyebrow="Ghi chú"
        title="Bảng ghi chú & chỗ trống"
        description="Soạn nội dung ghi chú có placeholder, sau đó đồng bộ chỗ trống để nhập đáp án."
      >
        <div className="space-y-4">
          <FieldShell label="Tiêu đề bảng ghi chú" required error={errors['content.noteTitle']}>
            <Input
              value={content.noteTitle}
              disabled={disabled}
              onChange={(event) => setContent({ noteTitle: event.target.value })}
              placeholder="VD: School trip"
            />
          </FieldShell>

          <PlaceholderEditor
            value={content.noteTemplate}
            onChange={(noteTemplate) => setContent({ noteTemplate })}
            onSync={syncGaps}
            gapCount={content.gaps.length}
            templateError={errors['content.noteTemplate']}
            label="Nội dung ghi chú (có chỗ trống)"
            hint="Dùng {{1}}, {{2}} … cho mỗi chỗ trống cần học viên điền."
            rows={6}
            disabled={disabled}
          />

          {content.gaps.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Chưa có chỗ trống. Hãy nhập ghi chú có placeholder rồi bấm “Đồng bộ chỗ trống”.
            </p>
          ) : (
            <div className="space-y-3">
              {content.gaps.map((gap, index) => (
                <div
                  key={gap.id}
                  className="space-y-3 rounded-xl border border-slate-200 p-4 dark:border-slate-700"
                >
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                    Chỗ trống {gap.index}
                  </span>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <FieldShell
                      label="Đáp án chuẩn"
                      required
                      error={errors[`content.gaps.${index}.correctAnswer`]}
                    >
                      <Input
                        value={gap.correctAnswer}
                        disabled={disabled}
                        onChange={(event) => updateGap(index, { correctAnswer: event.target.value })}
                        placeholder="VD: 8"
                      />
                    </FieldShell>

                    <FieldShell label="Loại dữ liệu">
                      <Select
                        value={gap.dataType}
                        disabled={disabled}
                        onChange={(event) =>
                          updateGap(index, { dataType: event.target.value as NoteDataType })
                        }
                        options={NOTE_DATA_TYPES.map((type) => ({ value: type, label: type }))}
                      />
                    </FieldShell>

                    <FieldShell label="Số từ tối đa">
                      <Input
                        type="number"
                        min={0}
                        value={gap.maxWords}
                        disabled={disabled}
                        onChange={(event) =>
                          updateGap(index, { maxWords: Number.parseInt(event.target.value, 10) || 0 })
                        }
                      />
                    </FieldShell>

                    <FieldShell label="Đáp án chấp nhận khác" hint="Phân tách bằng dấu phẩy.">
                      <Input
                        value={gap.acceptedAnswers.join(', ')}
                        disabled={disabled}
                        onChange={(event) =>
                          updateGap(index, {
                            acceptedAnswers: event.target.value
                              .split(',')
                              .map((value) => value.trim())
                              .filter(Boolean),
                          })
                        }
                        placeholder="VD: 8, eight"
                      />
                    </FieldShell>
                  </div>

                  <FieldShell label="Giải thích đáp án">
                    <Input
                      value={gap.explanation}
                      disabled={disabled}
                      onChange={(event) => updateGap(index, { explanation: event.target.value })}
                      placeholder="Giải thích ngắn gọn…"
                    />
                  </FieldShell>
                </div>
              ))}
            </div>
          )}
        </div>
      </SectionCard>
    </div>
  );
}
