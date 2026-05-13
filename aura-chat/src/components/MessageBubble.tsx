import type { Message } from '../types';

interface Props {
  message: Message;
}

export default function MessageBubble({ message }: Props) {
  const { side, time } = message;

  if (message.type === 'text') {
    return (
      <div className={`message-group ${side}`}>
        <div className="bubble">{message.content}</div>
        <span className="timestamp">{time}</span>
      </div>
    );
  }

  if (message.type === 'image') {
    return (
      <div className={`message-group ${side}`}>
        <div className="bubble bubble-image">
          <img
            src={message.content}
            alt={message.fileName}
            title="Click to expand"
            onClick={() => window.open(message.content, '_blank')}
          />
        </div>
        <span className="timestamp">{time}</span>
      </div>
    );
  }

  // file
  const { fileName, fileSize, emoji, objectUrl } = message;
  return (
    <div className={`message-group ${side}`}>
      {objectUrl ? (
        <a
          href={objectUrl}
          download={fileName}
          title={`Download ${fileName}`}
          className="bubble bubble-file"
        >
          <span className="file-icon">{emoji}</span>
          <div className="file-info">
            <div className="file-name">{fileName}</div>
            <div className="file-size">{fileSize}</div>
          </div>
        </a>
      ) : (
        <div className="bubble bubble-file" style={{ opacity: 0.75 }}>
          <span className="file-icon">{emoji}</span>
          <div className="file-info">
            <div className="file-name">{fileName}</div>
            <div className="file-size">{fileSize} · not downloadable</div>
          </div>
        </div>
      )}
      <span className="timestamp">{time}</span>
    </div>
  );
}
