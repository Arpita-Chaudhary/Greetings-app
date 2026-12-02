import mongoose from 'mongoose';

const greetingCardSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Greeting card title is required'],
      trim: true,
      minlength: [2, 'Title must be at least 2 characters'],
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category reference is required'],
    },
    subtitle: {
      type: String,
      trim: true,
      maxlength: [120, 'Subtitle cannot exceed 120 characters'],
      default: '',
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
      default: '',
    },
    defaultMessage: {
      type: String,
      required: [true, 'Default greeting message is required'],
      trim: true,
      maxlength: [500, 'Default message cannot exceed 500 characters'],
    },
    quickMessages: {
      type: [String],
      default: [],
    },
    imageUrl: {
      type: String,
      trim: true,
      default: '',
    },
    theme: {
      gradient: {
        type: String,
        default: 'linear-gradient(135deg, #FFF3E6 0%, #FDE2D2 100%)',
      },
      accent: {
        type: String,
        default: '#D96B43',
      },
      textColor: {
        type: String,
        default: '#3B2820',
      },
      borderColor: {
        type: String,
        default: '#F3C5AE',
      },
      emoji: {
        type: String,
        default: '💌',
      },
      ornament: {
        type: String,
        default: '✨',
      },
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isTrending: {
      type: Boolean,
      default: false,
    },
    likes: {
      type: Number,
      default: 0,
      min: [0, 'Likes cannot be negative'],
    },
    sharesCount: {
      type: Number,
      default: 0,
      min: [0, 'Shares count cannot be negative'],
    },
  },
  {
    timestamps: true,
  }
);

const GreetingCard = mongoose.model('GreetingCard', greetingCardSchema);

export default GreetingCard;
