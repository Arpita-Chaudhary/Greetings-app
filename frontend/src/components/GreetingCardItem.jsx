import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Flame, Heart, PenLine, Share2, Star } from 'lucide-react';
import './GreetingCardItem.css';

function GreetingCardItem({ card }) {
  const [failedImageUrl, setFailedImageUrl] = useState('');
  const cardId = card._id;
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

  return (
    <article className="greeting-card-item">
      <Link to={`/greeting/${cardId}`} className="greeting-card-cover-link">
        <div
          className="greeting-card-cover"
          style={{
            background: theme.gradient,
            color: theme.textColor,
            borderColor: theme.borderColor,
          }}
        >
          <div
            className="greeting-card-inner-frame"
            style={{ borderColor: theme.borderColor }}
          >
            <div className="greeting-card-badges">
              <span
                className="greeting-card-category-pill"
                style={{ color: theme.accent }}
              >
                {categoryName}
              </span>
              {card.isTrending && (
                <span className="greeting-card-status-pill trending">
                  <Flame size={12} /> Trending
                </span>
              )}
              {!card.isTrending && card.isFeatured && (
                <span className="greeting-card-status-pill featured">
                  <Star size={12} /> Featured
                </span>
              )}
            </div>

            <div className="greeting-card-motif">
              {showImage ? (
                <img
                  src={card.imageUrl}
                  alt={card.title}
                  className="greeting-card-thumb-img"
                  onError={() => setFailedImageUrl(card.imageUrl)}
                />
              ) : (
                <>
                  <span className="greeting-card-main-emoji" aria-hidden="true">
                    {theme.emoji}
                  </span>
                  <span className="greeting-card-ornament" aria-hidden="true">
                    {theme.ornament}
                  </span>
                </>
              )}
            </div>

            <p className="greeting-card-snippet">"{card.defaultMessage}"</p>
          </div>
        </div>
      </Link>

      <div className="greeting-card-body">
        <div className="greeting-card-meta">
          <h3 className="greeting-card-title">{card.title}</h3>
          <p className="greeting-card-subtitle">{card.subtitle}</p>
        </div>

        <div className="greeting-card-footer">
          <div className="greeting-card-stats" aria-label="Card popularity">
            <span>
              <Heart size={14} /> {card.likes ?? 0}
            </span>
            <span>
              <Share2 size={14} /> {card.sharesCount ?? 0}
            </span>
          </div>

          <Link to={`/greeting/${cardId}`} className="greeting-card-action">
            <PenLine size={15} />
            Personalize
          </Link>
        </div>
      </div>
    </article>
  );
}

export default GreetingCardItem;
