import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import './CategoryCard.css';

function CategoryCard({ category, cardCount }) {
  return (
    <Link
      to={`/categories/${category.slug}`}
      className="category-card"
      style={{ '--cat-tint': category.tintColor, '--cat-accent': category.accentColor }}
    >
      <div className="category-card-top">
        <span className="category-emoji" aria-hidden="true">
          {category.emoji}
        </span>
        {typeof cardCount === 'number' && (
          <span className="category-count">
            {cardCount} {cardCount === 1 ? 'card' : 'cards'}
          </span>
        )}
      </div>

      <h3 className="category-title">{category.name}</h3>
      <p className="category-description">{category.description}</p>

      <span className="category-link-row">
        Explore cards <ArrowRight size={15} />
      </span>
    </Link>
  );
}

export default CategoryCard;
