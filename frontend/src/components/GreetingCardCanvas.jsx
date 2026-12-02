import { useState } from 'react';
import './GreetingCardCanvas.css';

function GreetingCardCanvas({
  card,
  recipientName = '',
  message = '',
  senderName = '',
  fontOption = null,
  textColor = null,
  backgroundOption = null,
  isModalPreview = false,
}) {
  const [failedImageUrl, setFailedImageUrl] = useState('');
  const displayRecipient = recipientName.trim() || 'Dear Friend';
  const displayMessage = message.trim() || card.defaultMessage;
  const displaySender = senderName.trim() || 'Someone who cares';
  const categoryName = card.category?.name || 'Greeting';
  const showImage = Boolean(card.imageUrl) && failedImageUrl !== card.imageUrl;

  const theme = card.theme || {
    gradient: 'linear-gradient(135deg, #FFF3E6 0%, #FDE2D2 100%)',
    accent: '#D96B43',
    textColor: '#3B2820',
    borderColor: '#F3C5AE',
    emoji: '💌',
    ornament: '✨',
  };

  const resolvedBackground = backgroundOption?.gradient || theme.gradient;
  const resolvedBorderColor = backgroundOption?.borderColor || theme.borderColor;
  const resolvedTextColor = textColor || theme.textColor;
  const resolvedFontFamily = fontOption?.fontFamily || 'var(--font-sans)';
  const resolvedMessageSize = fontOption?.messageSize || '1rem';

  return (
    <div
      className={`canvas-card ${isModalPreview ? 'canvas-card-large' : ''}`}
      style={{
        background: resolvedBackground,
        color: resolvedTextColor,
        borderColor: resolvedBorderColor,
      }}
    >
      <div className="canvas-inner-border" style={{ borderColor: resolvedBorderColor }}>
        <div className="canvas-top-row">
          <span className="canvas-occasion-tag" style={{ color: theme.accent }}>
            {categoryName}
          </span>
          <span className="canvas-ornament" aria-hidden="true">
            {theme.ornament}
          </span>
        </div>

        <div className="canvas-center-emblem">
          {showImage ? (
            <img
              src={card.imageUrl}
              alt={card.title}
              className="canvas-artwork-img"
              onError={() => setFailedImageUrl(card.imageUrl)}
            />
          ) : (
            <span className="canvas-emoji" aria-hidden="true">
              {theme.emoji}
            </span>
          )}
          <h2 className="canvas-card-heading" style={{ color: theme.accent }}>
            {card.title}
          </h2>
        </div>

        <div className="canvas-letter-box" style={{ fontFamily: resolvedFontFamily }}>
          <p className="canvas-salutation" style={{ color: resolvedTextColor }}>
            Dear {displayRecipient},
          </p>
          <p
            className="canvas-message"
            style={{
              color: resolvedTextColor,
              fontSize: resolvedMessageSize,
            }}
          >
            {displayMessage}
          </p>
        </div>

        <div className="canvas-signature-row">
          <span className="canvas-with-warmth" style={{ color: resolvedTextColor }}>
            With warmest wishes,
          </span>
          <span className="canvas-sender-name" style={{ color: theme.accent }}>
            {displaySender}
          </span>
        </div>
      </div>
    </div>
  );
}

export default GreetingCardCanvas;
