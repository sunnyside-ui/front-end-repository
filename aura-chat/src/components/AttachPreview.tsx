import { getFileEmoji } from '../utils/helpers';
import type { PendingFile } from '../types';

interface Props {
  files: PendingFile[];
  onRemove: (index: number) => void;
}

export default function AttachPreview({ files, onRemove }: Props) {
  return (
    <div className="attach-preview" style={{ display: 'flex' }}>
      {files.map((entry, i) => (
        <div key={i} className="preview-item">
          {entry.dataUrl ? (
            <img src={entry.dataUrl} alt={entry.file.name} />
          ) : (
            <>
              <div className="preview-file-icon">{getFileEmoji(entry.file.name)}</div>
              <div className="preview-file-name">{entry.file.name}</div>
            </>
          )}
          <button className="preview-remove" title="Remove" onClick={() => onRemove(i)}>
            &times;
          </button>
        </div>
      ))}
    </div>
  );
}
