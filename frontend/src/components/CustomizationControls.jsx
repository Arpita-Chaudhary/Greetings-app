import { Download, Eye, Palette, RotateCcw, Share2, Sparkles, Type } from 'lucide-react';
import {
  BACKGROUND_OPTIONS,
  FONT_OPTIONS,
  TEXT_COLOR_OPTIONS,
} from '../constants/cardCustomizationOptions';
import './CustomizationControls.css';

function CustomizationControls({
  card,
  recipientName,
  onRecipientChange,
  customMessage,
  onMessageChange,
  senderName,
  onSenderChange,
  selectedFontId,
  onFontChange,
  selectedTextColor,
  onTextColorChange,
  selectedBackgroundId,
  onBackgroundChange,
  onPreview,
  onDownload,
  onShare,
  onReset,
}) {
  const originalTextColor = card.theme?.textColor || '#3B2820';

  return (
    <form
      className="personalize-form"
      onSubmit={(e) => {
        e.preventDefault();
        onPreview();
      }}
    >
      {/* Recipient & Message */}
      <div className="form-group">
        <label htmlFor="recipientName">Recipient&apos;s Name</label>
        <input
          id="recipientName"
          type="text"
          className="form-input"
          placeholder="e.g., Priya, Mom, Alex"
          value={recipientName}
          onChange={(e) => onRecipientChange(e.target.value)}
          maxLength={50}
        />
      </div>

      <div className="form-group">
        <div className="form-label-row">
          <label htmlFor="customMessage">Personalized Message</label>
          <span className="char-count">{customMessage.length}/280</span>
        </div>
        <textarea
          id="customMessage"
          className="form-textarea"
          rows={4}
          placeholder="Write your heartfelt message here..."
          value={customMessage}
          onChange={(e) => onMessageChange(e.target.value)}
          maxLength={280}
        />
      </div>

      {card.quickMessages?.length > 0 && (
        <div className="quick-ideas">
          <span className="quick-ideas-label">
            <Sparkles size={14} /> Quick wish ideas:
          </span>
          <div className="quick-ideas-list">
            {card.quickMessages.map((msg, index) => (
              <button
                key={index}
                type="button"
                className="quick-idea-chip"
                onClick={() => onMessageChange(msg)}
              >
                {msg}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="form-group">
        <label htmlFor="senderName">Your Name (Optional)</label>
        <input
          id="senderName"
          type="text"
          className="form-input"
          placeholder="e.g., Aarav"
          value={senderName}
          onChange={(e) => onSenderChange(e.target.value)}
          maxLength={40}
        />
      </div>

      {/* Style Controls */}
      <div className="style-controls-group">
        {/* Font Style */}
        <div className="control-block">
          <span className="control-label">
            <Type size={15} /> Font Style
          </span>
          <div className="font-options-grid">
            {FONT_OPTIONS.map((font) => (
              <button
                key={font.id}
                type="button"
                className={`font-option-btn ${selectedFontId === font.id ? 'active' : ''}`}
                style={{ fontFamily: font.fontFamily }}
                onClick={() => onFontChange(font.id)}
              >
                {font.label}
              </button>
            ))}
          </div>
        </div>

        {/* Text Color */}
        <div className="control-block">
          <span className="control-label">
            <Palette size={15} /> Text Color
          </span>
          <div className="color-swatches-row">
            {TEXT_COLOR_OPTIONS.map((option) => {
              const swatchHex = option.color || originalTextColor;
              const isSelected =
                option.id === 'original'
                  ? !selectedTextColor
                  : selectedTextColor === option.color;

              return (
                <button
                  key={option.id}
                  type="button"
                  title={option.label}
                  aria-label={`Text color: ${option.label}`}
                  className={`color-swatch-btn ${isSelected ? 'active' : ''}`}
                  style={{ backgroundColor: swatchHex }}
                  onClick={() => onTextColorChange(option.color)}
                />
              );
            })}

            <label className="custom-color-picker" title="Choose custom text color">
              <input
                type="color"
                value={selectedTextColor || originalTextColor}
                onChange={(e) => onTextColorChange(e.target.value)}
                aria-label="Custom text color picker"
              />
              <span>Custom</span>
            </label>
          </div>
        </div>

        {/* Background Style */}
        <div className="control-block">
          <span className="control-label">Background Style</span>
          <div className="bg-options-grid">
            {BACKGROUND_OPTIONS.map((bg) => {
              const previewBg = bg.gradient || card.theme?.gradient;
              return (
                <button
                  key={bg.id}
                  type="button"
                  className={`bg-option-btn ${selectedBackgroundId === bg.id ? 'active' : ''}`}
                  onClick={() => onBackgroundChange(bg.id)}
                >
                  <span
                    className="bg-option-swatch"
                    style={{ background: previewBg }}
                    aria-hidden="true"
                  />
                  <span>{bg.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="editor-actions-grid">
        <button type="submit" className="btn btn-primary">
          <Eye size={17} /> Full Preview
        </button>
        <button type="button" className="btn btn-secondary" onClick={onDownload}>
          <Download size={17} /> Download PNG
        </button>
        <button type="button" className="btn btn-secondary" onClick={onShare}>
          <Share2 size={17} /> Share
        </button>
        <button type="button" className="btn btn-ghost" onClick={onReset}>
          <RotateCcw size={16} /> Reset
        </button>
      </div>
    </form>
  );
}

export default CustomizationControls;
