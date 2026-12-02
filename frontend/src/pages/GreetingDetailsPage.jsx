import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Download, Share2, X } from 'lucide-react';
import { fetchCardById, fetchCardsByCategory } from '../api/api';
import {
  BACKGROUND_OPTIONS,
  FONT_OPTIONS,
} from '../constants/cardCustomizationOptions';
import { downloadGreetingCardAsPng } from '../utils/exportGreetingCard';
import GreetingCardCanvas from '../components/GreetingCardCanvas';
import GreetingCardItem from '../components/GreetingCardItem';
import CustomizationControls from '../components/CustomizationControls';
import ShareModal from '../components/ShareModal';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import './GreetingDetailsPage.css';

function GreetingEditor({ card, relatedCards, initialSearchParams }) {
  const initialFont = initialSearchParams.get('font');
  const initialBg = initialSearchParams.get('bg');

  const [recipientName, setRecipientName] = useState(
    () => initialSearchParams.get('to') || ''
  );
  const [customMessage, setCustomMessage] = useState(
    () => initialSearchParams.get('msg') || card.defaultMessage
  );
  const [senderName, setSenderName] = useState(
    () => initialSearchParams.get('from') || ''
  );
  const [selectedFontId, setSelectedFontId] = useState(() =>
    FONT_OPTIONS.some((item) => item.id === initialFont) ? initialFont : 'sans'
  );
  const [selectedTextColor, setSelectedTextColor] = useState(
    () => initialSearchParams.get('color') || null
  );
  const [selectedBackgroundId, setSelectedBackgroundId] = useState(() =>
    BACKGROUND_OPTIONS.some((item) => item.id === initialBg) ? initialBg : 'original'
  );
  const [previewMode, setPreviewMode] = useState('customized');
  const [showPreviewModal, setShowPreviewModal] = useState(
    () => initialSearchParams.get('preview') === '1'
  );
  const [showShareModal, setShowShareModal] = useState(false);

  const categorySlug = card.category?.slug || '';
  const categoryName = card.category?.name || 'Categories';

  const activeFontOption = useMemo(
    () => FONT_OPTIONS.find((item) => item.id === selectedFontId) || FONT_OPTIONS[1],
    [selectedFontId]
  );

  const activeBackgroundOption = useMemo(
    () =>
      BACKGROUND_OPTIONS.find((item) => item.id === selectedBackgroundId) ||
      BACKGROUND_OPTIONS[0],
    [selectedBackgroundId]
  );

  const shareUrl = useMemo(() => {
    const params = new URLSearchParams();
    if (recipientName.trim()) params.set('to', recipientName.trim());
    if (customMessage.trim() && customMessage !== card.defaultMessage) {
      params.set('msg', customMessage.trim());
    }
    if (senderName.trim()) params.set('from', senderName.trim());
    if (selectedFontId !== 'sans') params.set('font', selectedFontId);
    if (selectedTextColor) params.set('color', selectedTextColor);
    if (selectedBackgroundId !== 'original') params.set('bg', selectedBackgroundId);
    params.set('preview', '1');

    const baseUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}/greeting/${card._id}`
        : `/greeting/${card._id}`;

    return `${baseUrl}?${params.toString()}`;
  }, [
    card._id,
    card.defaultMessage,
    recipientName,
    customMessage,
    senderName,
    selectedFontId,
    selectedTextColor,
    selectedBackgroundId,
  ]);

  const handleReset = () => {
    setRecipientName('');
    setCustomMessage(card.defaultMessage);
    setSenderName('');
    setSelectedFontId('sans');
    setSelectedTextColor(null);
    setSelectedBackgroundId('original');
    setPreviewMode('customized');
  };

  const handleDownload = () => {
    downloadGreetingCardAsPng({
      card,
      recipientName,
      message: customMessage,
      senderName,
      fontOption: activeFontOption,
      textColor: selectedTextColor,
      backgroundOption: activeBackgroundOption,
    });
  };

  const showingOriginal = previewMode === 'original';

  return (
    <div className="details-page">
      <section className="details-section">
        <div className="container">
          <div className="details-breadcrumb">
            <Link
              to={categorySlug ? `/categories/${categorySlug}` : '/categories'}
              className="back-link"
            >
              <ArrowLeft size={16} /> Back to {categoryName}
            </Link>
          </div>

          <div className="details-layout">
            {/* Left: Personalization Form & Style Controls */}
            <div className="details-editor-panel">
              <div className="details-header">
                <span className="section-eyebrow">Customize Greeting Card</span>
                <h1 className="details-title">{card.title}</h1>
                <p className="details-subtitle">{card.subtitle}</p>
              </div>

              <CustomizationControls
                card={card}
                recipientName={recipientName}
                onRecipientChange={setRecipientName}
                customMessage={customMessage}
                onMessageChange={setCustomMessage}
                senderName={senderName}
                onSenderChange={setSenderName}
                selectedFontId={selectedFontId}
                onFontChange={(fontId) => {
                  setSelectedFontId(fontId);
                  setPreviewMode('customized');
                }}
                selectedTextColor={selectedTextColor}
                onTextColorChange={(color) => {
                  setSelectedTextColor(color);
                  setPreviewMode('customized');
                }}
                selectedBackgroundId={selectedBackgroundId}
                onBackgroundChange={(bgId) => {
                  setSelectedBackgroundId(bgId);
                  setPreviewMode('customized');
                }}
                onPreview={() => setShowPreviewModal(true)}
                onDownload={handleDownload}
                onShare={() => setShowShareModal(true)}
                onReset={handleReset}
              />
            </div>

            {/* Right: Live Card Preview & Original Comparison */}
            <div className="details-preview-panel">
              <div className="preview-panel-toolbar">
                <div className="live-preview-header">
                  <span className="live-dot" aria-hidden="true" />
                  <span>{showingOriginal ? 'Original Card Design' : 'Live Customized Preview'}</span>
                </div>

                <div className="preview-mode-switch" role="group" aria-label="Preview mode">
                  <button
                    type="button"
                    className={`preview-mode-btn ${previewMode === 'customized' ? 'active' : ''}`}
                    onClick={() => setPreviewMode('customized')}
                  >
                    Customized
                  </button>
                  <button
                    type="button"
                    className={`preview-mode-btn ${previewMode === 'original' ? 'active' : ''}`}
                    onClick={() => setPreviewMode('original')}
                  >
                    Original
                  </button>
                </div>
              </div>

              {showingOriginal ? (
                <GreetingCardCanvas
                  card={card}
                  recipientName="Friend"
                  message={card.defaultMessage}
                  senderName="WarmWishes"
                />
              ) : (
                <GreetingCardCanvas
                  card={card}
                  recipientName={recipientName}
                  message={customMessage}
                  senderName={senderName}
                  fontOption={activeFontOption}
                  textColor={selectedTextColor}
                  backgroundOption={activeBackgroundOption}
                />
              )}

              <p className="preview-helper-note">
                {showingOriginal
                  ? 'Viewing the original template design. Switch back to Customized to see your edits.'
                  : 'Every edit updates live. Use Full Preview, Download PNG, or Share whenever ready.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Related Cards */}
      {relatedCards.length > 0 && (
        <section className="section section-subtle">
          <div className="container">
            <div className="section-header">
              <div>
                <span className="section-eyebrow">Keep Exploring</span>
                <h2 className="section-title">More {categoryName} Designs</h2>
              </div>
              {categorySlug && (
                <Link to={`/categories/${categorySlug}`} className="btn btn-secondary">
                  See All {categoryName}
                </Link>
              )}
            </div>

            <div className="grid-3">
              {relatedCards.map((item) => (
                <GreetingCardItem key={item._id} card={item} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Full Preview Modal */}
      {showPreviewModal && (
        <div
          className="preview-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Greeting card preview"
          onClick={() => setShowPreviewModal(false)}
        >
          <div className="preview-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="preview-modal-top">
              <div>
                <span className="section-eyebrow" style={{ marginBottom: 2 }}>
                  Recipient View
                </span>
                <h3>Your Customized Greeting Card</h3>
              </div>
              <button
                type="button"
                className="preview-modal-close"
                onClick={() => setShowPreviewModal(false)}
                aria-label="Close preview"
              >
                <X size={20} />
              </button>
            </div>

            <GreetingCardCanvas
              card={card}
              recipientName={recipientName}
              message={customMessage}
              senderName={senderName}
              fontOption={activeFontOption}
              textColor={selectedTextColor}
              backgroundOption={activeBackgroundOption}
              isModalPreview
            />

            <div className="preview-modal-actions">
              <button type="button" className="btn btn-primary" onClick={handleDownload}>
                <Download size={17} /> Download PNG
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setShowPreviewModal(false);
                  setShowShareModal(true);
                }}
              >
                <Share2 size={17} /> Share Greeting
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setShowPreviewModal(false)}
              >
                Keep Editing
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Share Modal */}
      <ShareModal
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        shareUrl={shareUrl}
        cardTitle={card.title}
        recipientName={recipientName}
      />
    </div>
  );
}

function GreetingDetailsPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();

  const [detailsState, setDetailsState] = useState({
    cardId: null,
    card: null,
    relatedCards: [],
    error: '',
  });
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    fetchCardById(id, controller.signal)
      .then(async (cardData) => {
        let related = [];
        if (cardData?.category?.slug) {
          const categoryResult = await fetchCardsByCategory(
            cardData.category.slug,
            controller.signal
          );
          related = categoryResult.cards
            .filter((item) => item._id !== cardData._id)
            .slice(0, 3);
        }

        setDetailsState({
          cardId: id,
          card: cardData,
          relatedCards: related,
          error: '',
        });
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setDetailsState({
            cardId: id,
            card: null,
            relatedCards: [],
            error: err.message || 'Unable to load greeting card details.',
          });
        }
      });

    return () => controller.abort();
  }, [id, reloadCount]);

  const loading = detailsState.cardId !== id;
  const card = detailsState.cardId === id ? detailsState.card : null;
  const relatedCards = detailsState.cardId === id ? detailsState.relatedCards : [];
  const error = detailsState.cardId === id ? detailsState.error : '';

  const handleRetry = () => {
    setDetailsState({ cardId: null, card: null, relatedCards: [], error: '' });
    setReloadCount((prev) => prev + 1);
  };

  if (loading) {
    return (
      <section className="section">
        <div className="container">
          <LoadingSpinner message="Loading greeting card details..." />
        </div>
      </section>
    );
  }

  if (error || !card) {
    return (
      <section className="section">
        <div className="container">
          <ErrorMessage
            title="Greeting card unavailable"
            message={error || 'The requested greeting card could not be found.'}
            onRetry={handleRetry}
          />
          <div style={{ textAlign: 'center', marginTop: '20px' }}>
            <Link to="/categories" className="btn btn-ghost">
              Browse All Categories
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <GreetingEditor
      key={card._id}
      card={card}
      relatedCards={relatedCards}
      initialSearchParams={searchParams}
    />
  );
}

export default GreetingDetailsPage;
