import { Link } from 'react-router-dom';
import { Heart, Palette, Send, Sparkles } from 'lucide-react';
import './AboutPage.css';

function AboutPage() {
  const steps = [
    {
      number: '01',
      icon: <Palette size={22} />,
      title: 'Choose an Occasion & Design',
      description:
        'Browse categories like Birthday, Wedding, Festivals, and Thank You to find a card style that fits the moment.',
    },
    {
      number: '02',
      icon: <Sparkles size={22} />,
      title: 'Personalize Every Word',
      description:
        'Add your recipient’s name, write a heartfelt note, or pick from curated starter wishes while watching the live preview update.',
    },
    {
      number: '03',
      icon: <Send size={22} />,
      title: 'Preview & Share With Loved Ones',
      description:
        'Review the recipient view in full-screen preview and share your thoughtful greeting effortlessly.',
    },
  ];

  return (
    <div className="about-page">
      <section className="about-hero">
        <div className="container about-hero-inner">
          <span className="section-eyebrow">Our Story</span>
          <h1 className="about-title">
            Making heartfelt greetings <span>simple, personal,</span> and joyful.
          </h1>
          <p className="about-lead">
            WarmWishes was created with one simple goal: helping people celebrate milestones, share
            festive cheer, and stay connected with meaningful words—without cluttered templates or
            complicated tools.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="about-story-grid">
            <div className="about-story-card">
              <div className="about-story-icon">
                <Heart size={24} />
              </div>
              <h2>Why WarmWishes?</h2>
              <p>
                A thoughtful message at the right moment can brighten someone’s entire week. Whether
                it is a milestone anniversary, a friend’s graduation, or a quiet thank you, our soft
                color palettes and clean typography keep the focus right where it belongs—on your
                words.
              </p>
            </div>

            <div className="about-stats-grid">
              <div className="about-stat-box">
                <strong>6</strong>
                <span>Celebration Categories</span>
              </div>
              <div className="about-stat-box">
                <strong>12+</strong>
                <span>Curated Card Themes</span>
              </div>
              <div className="about-stat-box">
                <strong>100%</strong>
                <span>Customizable Notes</span>
              </div>
              <div className="about-stat-box">
                <strong>3 Steps</strong>
                <span>From Pick to Preview</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-subtle">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">How It Works</span>
              <h2 className="section-title">Create a memorable card in minutes</h2>
            </div>
          </div>

          <div className="grid-3">
            {steps.map((step) => (
              <div key={step.number} className="about-step-card">
                <div className="about-step-top">
                  <span className="about-step-icon">{step.icon}</span>
                  <span className="about-step-num">{step.number}</span>
                </div>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </div>
            ))}
          </div>

          <div className="about-cta-banner">
            <div>
              <h3>Ready to brighten someone&apos;s day?</h3>
              <p>Explore our card collection and craft your first personalized greeting.</p>
            </div>
            <Link to="/categories" className="btn btn-primary">
              Explore Greeting Cards
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default AboutPage;
