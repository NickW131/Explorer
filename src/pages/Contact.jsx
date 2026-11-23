import { Link } from "react-router-dom";
import '../styles/contact.css';
import '../styles/global.css';

export default function Contact() {
    return (
        <div className="home-page">

            {/* Header */}
            <header className="site-header">
                <Link to="/" className="site-logo">
                    Website Index
                </Link>
            </header>

            {/* Contact Information */}
            <main className="contact-content">
                <h1>Contact Us</h1>

                <p>
                    Have a question, suggestion, or website you'd like
                    to recommend? We'd be happy to hear from you!
                </p>

                <div className="contact-details">
                    <div className="contact-item">
                        <h2>Email</h2>
                        <p>contact@websiteindex.example</p>
                    </div>

                    <div className="contact-item">
                        <h2>Phone</h2>
                        <p>+1 (555) 010-2468</p>
                    </div>
                </div>

                <p className="contact-note">
                    Whether you have feedback or want to help us discover
                    useful websites, feel free to reach out.
                </p>
            </main>

            {/* Footer */}
            <footer className="site-footer">
                <Link to="/about">About</Link>
                <Link to="/contacts">Contacts</Link>
            </footer>
        </div>
    );
}
