import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import Category from '../models/Category.js';
import GreetingCard from '../models/GreetingCard.js';
import User from '../models/User.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const CATEGORIES_SEED = [
  {
    name: 'Birthday',
    slug: 'birthday',
    emoji: '🎂',
    description: 'Brighten their special day with joyful, heartfelt birthday wishes.',
    tintColor: '#FDF0EC',
    accentColor: '#E07A5F',
    isPopular: true,
  },
  {
    name: 'Anniversary',
    slug: 'anniversary',
    emoji: '💍',
    description: 'Celebrate milestones of love, commitment, and cherished memories.',
    tintColor: '#F5EEF8',
    accentColor: '#9B6B9E',
    isPopular: true,
  },
  {
    name: 'Wedding',
    slug: 'wedding',
    emoji: '💐',
    description: 'Elegant blessings and warm toasts for a lifetime together.',
    tintColor: '#EEF5F1',
    accentColor: '#5B8E7D',
    isPopular: true,
  },
  {
    name: 'Festivals',
    slug: 'festivals',
    emoji: '🪔',
    description: 'Share festive light, peace, and joy across every celebration.',
    tintColor: '#FCF6E8',
    accentColor: '#D48C2E',
    isPopular: true,
  },
  {
    name: 'Congratulations',
    slug: 'congratulations',
    emoji: '🎉',
    description: 'Celebrate graduations, new jobs, promotions, and big wins.',
    tintColor: '#EEF3FA',
    accentColor: '#4A6FA5',
    isPopular: true,
  },
  {
    name: 'Thank You',
    slug: 'thank-you',
    emoji: '🌸',
    description: 'Express sincere gratitude with thoughtful, gentle notes.',
    tintColor: '#FBEFF2',
    accentColor: '#C96480',
    isPopular: true,
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();

    await GreetingCard.deleteMany({});
    await Category.deleteMany({});

    const insertedCategories = await Category.insertMany(CATEGORIES_SEED);
    const categoryMap = new Map(insertedCategories.map((cat) => [cat.slug, cat._id]));

    const cardsSeed = [
      {
        title: 'Golden Confetti Birthday',
        category: categoryMap.get('birthday'),
        subtitle: 'Warm & festive celebration',
        defaultMessage:
          'Wishing you a year filled with sunny mornings, big laughs, and every dream coming true. Happy Birthday!',
        quickMessages: [
          'May your birthday sparkle with joy, laughter, and unforgettable moments!',
          'Another year wiser, brighter, and even more wonderful. Have the happiest birthday!',
        ],
        isFeatured: true,
        isTrending: true,
        likes: 342,
        sharesCount: 184,
        theme: {
          gradient: 'linear-gradient(135deg, #FFF3E6 0%, #FDE2D2 100%)',
          accent: '#D96B43',
          textColor: '#3B2820',
          borderColor: '#F3C5AE',
          emoji: '🎂',
          ornament: '✨',
        },
      },
      {
        title: 'Timeless Love Anniversary',
        category: categoryMap.get('anniversary'),
        subtitle: 'Romantic floral elegance',
        defaultMessage:
          'Every year together adds a richer chapter to your beautiful story. Wishing you endless love and laughter ahead.',
        quickMessages: [
          'Happy Anniversary! May your bond grow deeper and sweeter with every passing year.',
        ],
        isFeatured: true,
        isTrending: true,
        likes: 289,
        sharesCount: 162,
        theme: {
          gradient: 'linear-gradient(135deg, #F8EFF9 0%, #EFE1F5 100%)',
          accent: '#8E5A96',
          textColor: '#332238',
          borderColor: '#DEC4E6',
          emoji: '💍',
          ornament: '🌿',
        },
      },
      {
        title: 'Botanical Wedding Bliss',
        category: categoryMap.get('wedding'),
        subtitle: 'Sage & ivory classic',
        defaultMessage:
          'Congratulations on your wedding day! May your home always be filled with warmth, patience, and unconditional love.',
        quickMessages: [
          'Wishing you a lifetime of joy as you begin this beautiful new chapter together!',
        ],
        isFeatured: true,
        isTrending: false,
        likes: 274,
        sharesCount: 141,
        theme: {
          gradient: 'linear-gradient(135deg, #F3F8F5 0%, #E3EFE8 100%)',
          accent: '#4F7E6D',
          textColor: '#21332C',
          borderColor: '#C4DDD0',
          emoji: '💐',
          ornament: '🕊️',
        },
      },
      {
        title: 'Festival of Lights',
        category: categoryMap.get('festivals'),
        subtitle: 'Warm marigold & glow',
        defaultMessage:
          'May this festive season illuminate your home with peace, prosperity, good health, and joyful gatherings.',
        quickMessages: [
          'Wishing you and your family a bright, blessed, and joyful celebration!',
        ],
        isFeatured: true,
        isTrending: true,
        likes: 410,
        sharesCount: 256,
        theme: {
          gradient: 'linear-gradient(135deg, #FFF7E5 0%, #FCE5B8 100%)',
          accent: '#C97A1E',
          textColor: '#3B2811',
          borderColor: '#F0CB8B',
          emoji: '🪔',
          ornament: '🌼',
        },
      },
      {
        title: 'Sky High Congratulations',
        category: categoryMap.get('congratulations'),
        subtitle: 'Celebrate big achievements',
        defaultMessage:
          'Your hard work and dedication truly paid off! So proud of everything you have accomplished—congratulations!',
        quickMessages: [
          'Hats off to your amazing success! Wishing you even greater milestones ahead.',
        ],
        isFeatured: true,
        isTrending: false,
        likes: 230,
        sharesCount: 118,
        theme: {
          gradient: 'linear-gradient(135deg, #EDF3FC 0%, #DCE8FA 100%)',
          accent: '#3D6399',
          textColor: '#1E2C42',
          borderColor: '#BDD1F0',
          emoji: '🎉',
          ornament: '🏆',
        },
      },
      {
        title: 'Blossom of Gratitude',
        category: categoryMap.get('thank-you'),
        subtitle: 'Gentle floral thank you',
        defaultMessage:
          'Thank you from the bottom of my heart for your kindness and support. It meant more than words can say.',
        quickMessages: [
          'So grateful for your thoughtful help and generous spirit—thank you!',
        ],
        isFeatured: true,
        isTrending: true,
        likes: 295,
        sharesCount: 173,
        theme: {
          gradient: 'linear-gradient(135deg, #FDF1F4 0%, #F9E0E7 100%)',
          accent: '#B85470',
          textColor: '#361E26',
          borderColor: '#EEC5D1',
          emoji: '🌸',
          ornament: '💌',
        },
      },
    ];

    await GreetingCard.insertMany(cardsSeed);

    const existingAdmin = await User.findOne({ email: 'admin@warmwishes.app' });
    if (!existingAdmin) {
      await User.create({
        name: 'Admin Manager',
        email: 'admin@warmwishes.app',
        password: process.env.ADMIN_SEED_PASSWORD || 'admin123',
        role: 'admin',
      });
    }

    const existingUser = await User.findOne({ email: 'amayra@gmail.com' });
    if (!existingUser) {
      await User.create({
        name: 'Amayra Thakur',
        email: 'amayra@gmail.com',
        password: 'password123',
        role: 'user',
      });
    }

    console.log(
      `Seeded ${insertedCategories.length} categories, ${cardsSeed.length} greeting cards, and default admin/user accounts.`
    );
    await mongoose.connection.close();
  } catch (error) {
    console.error(`Seeding failed: ${error.message}`);
    process.exit(1);
  }
};

seedDatabase();
