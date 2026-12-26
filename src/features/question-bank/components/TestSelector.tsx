import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Button, Input, Modal, Select } from '@/components/ui';
import { FieldShell } from './FieldShell';
import type { A2Test } from '../types';

export interface TestSelectorProps {
  value?: string;
  onChange: (testId?: string) => void;
  tests: A2Test[];
  onCreateTest: (name: string) => void;
  error?: string;
  disabled?: boolean;
}

/** Chọn bộ đề có sẵn hoặc tạo bộ đề mới, cho phép để trống (không gắn đề). */
export function TestSelector({
  value,
  onChange,
  tests,
  onCreateTest,
  error,
  disabled,
}: TestSelectorProps) {
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');

  const handleCreate = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    onCreateTest(trimmed);
    setName('');
    setCreating(false);
  };

  return (
    <FieldShell
      label="Bộ đề (Test)"
      error={error}
      action={
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={disabled}
          leftIcon={<Plus className="h-3.5 w-3.5" />}
          onClick={() => setCreating(true)}
        >
          Tạo đề
        </Button>
      }
      hint="Có thể để trống nếu câu hỏi không thuộc bộ đề nào."
    >
      <Select
        value={value ?? ''}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value || undefined)}
        options={[{ value: '', label: '— Không gắn bộ đề —' }].concat(
          tests.map((test) => ({ value: test.id, label: test.name }))
        )}
      />

      <Modal
        open={creating}
        onClose={() => setCreating(false)}
        title="Tạo bộ đề mới"
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setCreating(false)}>
              Huỷ
            </Button>
            <Button variant="primary" onClick={handleCreate} disabled={!name.trim()}>
              Tạo đề
            </Button>
          </>
        }
      >
        <Input
          label="Tên bộ đề"
          value={name}
          autoFocus
          onChange={(event) => setName(event.target.value)}
          placeholder="VD: A2 Key – Test 4"
          onKeyDown={(event) => {
            if (event.key === 'Enter') handleCreate();
          }}
        />
      </Modal>
    </FieldShell>
  );
}
