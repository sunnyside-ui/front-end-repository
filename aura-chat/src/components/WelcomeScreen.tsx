interface Props {
  onSelectPrompt: (prompt: string) => void;
}

const chips = [
  { icon: '✉️', label: 'Write an email',    sub: 'Draft a professional message',   prompt: 'Write a professional email for me' },
  { icon: '💡', label: 'Explain a concept', sub: 'Break it down simply',            prompt: 'Explain a concept to me in simple terms' },
  { icon: '🧠', label: 'Brainstorm ideas',  sub: 'Generate creative suggestions',  prompt: 'Help me brainstorm creative ideas for' },
  { icon: '📊', label: 'Analyze something', sub: 'Summarize & break it down',      prompt: 'Summarize and analyze this for me:' },
];

export default function WelcomeScreen({ onSelectPrompt }: Props) {
  return (
    <div className="welcome-screen">
      <div className="welcome-logo">✦</div>
      <div className="welcome-text">
        <h3>How can I help you today?</h3>
        <p>Ask me anything — I can write, explain,<br />generate ideas, and much more.</p>
      </div>
      <div className="welcome-suggestions">
        {chips.map(chip => (
          <button
            key={chip.label}
            className="suggestion-chip"
            onClick={() => onSelectPrompt(chip.prompt)}
          >
            <span className="chip-icon">{chip.icon}</span>
            <span>{chip.label}</span>
            <span className="chip-label">{chip.sub}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
