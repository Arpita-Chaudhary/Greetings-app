import { useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, Send } from 'lucide-react';
import './ContactPage.css';

function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const handleSendAnother = () => {
    setFormData({ name: '', email: '', subject: '', message: '' });
    setSubmitted(false);
  };

  return (
    <div className="contact-page">
      <section className="contact-hero">
        <div className="container">
          <span className="section-eyebrow">Get In Touch</span>
          <h1 className="contact-title">We&apos;d love to hear from you</h1>
          <p className="contact-subtitle">
            Have an idea for a new greeting category, feedback on a card design, or a question?
            Drop us a note below.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container contact-grid">
          {/* Left: Contact Information Cards */}
          <div className="contact-info-col">
            <div className="contact-info-card">
              <div className="contact-info-icon">
                <Mail size={20} />
              </div>
              <div>
                <h3>Email Us</h3>
                <p>hello@warmwishes.app</p>
                <span>We usually reply within 1 business day.</span>
              </div>
            </div>

            <div className="contact-info-card">
              <div className="contact-info-icon sage">
                <Clock size={20} />
              </div>
              <div>
                <h3>Support Hours</h3>
                <p>Mon – Fri, 9:00 AM – 6:00 PM</p>
                <span>Weekend inquiries are answered on Monday.</span>
              </div>
            </div>

            <div className="contact-info-card">
              <div className="contact-info-icon slate">
                <MapPin size={20} />
              </div>
              <div>
                <h3>Design Studio</h3>
                <p>Remote &amp; Community Crafted</p>
                <span>Designing warm digital cards for celebrations worldwide.</span>
              </div>
            </div>
          </div>

          {/* Right: Contact Form */}
          <div className="contact-form-card">
            {submitted ? (
              <div className="contact-success-box">
                <CheckCircle2 size={44} className="contact-success-icon" />
                <h2>Thank you, {formData.name || 'Friend'}!</h2>
                <p>
                  Your message has been received (UI preview mode). Once the backend is connected,
                  messages will be saved and delivered directly.
                </p>
                <button type="button" className="btn btn-primary" onClick={handleSendAnother}>
                  Send Another Message
                </button>
              </div>
            ) : (
              <form className="contact-form" onSubmit={handleSubmit}>
                <h2>Send us a message</h2>

                <div className="contact-form-row">
                  <div className="form-group">
                    <label htmlFor="contactName">Your Name</label>
                    <input
                      id="contactName"
                      name="name"
                      type="text"
                      className="form-input"
                      placeholder="Enter your name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="contactEmail">Email Address</label>
                    <input
                      id="contactEmail"
                      name="email"
                      type="email"
                      className="form-input"
                      placeholder="you@example.com"
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="contactSubject">Subject</label>
                  <input
                    id="contactSubject"
                    name="subject"
                    type="text"
                    className="form-input"
                    placeholder="Card suggestion, feedback, or question"
                    value={formData.subject}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="contactMessage">Message</label>
                  <textarea
                    id="contactMessage"
                    name="message"
                    rows={5}
                    className="form-textarea"
                    placeholder="Write your message here..."
                    value={formData.message}
                    onChange={handleChange}
                    required
                  />
                </div>

                <button type="submit" className="btn btn-primary contact-submit-btn">
                  <Send size={16} /> Send Message
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

export default ContactPage;
