import { useState } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';

interface CreateDocumentModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (title: string) => void;
}

export function CreateDocumentModal({ open, onClose, onCreate }: CreateDocumentModalProps) {
  const [title, setTitle] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreate(title || 'Untitled Document');
    setTitle('');
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Create New Document">
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Document title"
          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm
            focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          autoFocus
        />
        <div className="flex justify-end gap-2 mt-4">
          <Button variant="secondary" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Create</Button>
        </div>
      </form>
    </Modal>
  );
}
