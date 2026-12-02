import { useState } from 'react';
import { Check, Copy, Mail, MessageCircle, Share2, X } from 'lucide-react';
import './ShareModal.css';

function ShareModal({ isOpen, onClose, shareUrl, cardTitle, recipientName }) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const shareText = recipientName.trim()
    ? `I made a personalized "${cardTitle}" greeting card for ${recipientName.trim()}!`
    : `Check out this personalized "${cardTitle}" greeting card!`;

  const handleCopy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleNativeShare = () => {
    if (navigator.share) {
      navigator
        .share({
          title: cardTitle,
          text: shareText,
          url: shareUrl,
        })
        .catch(() => {});
    }
  };

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`;
  const emailUrl = `mailto:?subject=${encodeURIComponent(cardTitle)}&body=${encodeURIComponent(
    `${shareText}\n\nOpen your greeting card here:\n${shareUrl}`
  )}`;

  return (
    <div
      className="share-modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Share greeting card"
      onClick={onClose}
    >
      <div className="share-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="share-modal-header">
          <div>
            <span className="section-eyebrow" style={{ marginBottom: 2 }}>
              Share Your Greeting
            </span>
            <h3>Send this personalized card</h3>
          </div>
          <button
            type="button"
            className="share-modal-close"
            onClick={onClose}
            aria-label="Close share dialog"
          >
            <X size={20} />
          </button>
        </div>

        <p className="share-modal-desc">
          Anyone who opens this link will see your customized recipient name, message, font, colors,
          and background style.
        </p>

        <div className="share-link-box">
          <input
            type="text"
            readOnly
            value={shareUrl}
            aria-label="Shareable greeting link"
            onFocus={(e) => e.target.select()}
          />
          <button type="button" className="btn btn-primary" onClick={handleCopy}>
            {copied ? <Check size={16} /> : <Copy size={16} />}
            {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>

        <div className="share-channels-row">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="share-channel-btn whatsapp"
          >
            <MessageCircle size={17} /> WhatsApp
          </a>
          <a href={emailUrl} className="share-channel-btn email">
            <Mail size={17} /> Email
          </a>
          {typeof navigator !== 'undefined' && typeof navigator.share === 'function' && (
            <button type="button" className="share-channel-btn native" onClick={handleNativeShare}>
              <Share2 size={17} /> More Apps
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default ShareModal;
