import { Link } from "react-router-dom";
import '../styles/about.css';
import '../styles/global.css';

export default function About() {
    return (
        <div className="home-page">

            <header className="site-header">
                <Link to="/" className="site-logo">
                    Website Index
                </Link>
            </header>

            <main className="about-content">
                <h1>About Website Index</h1>

                <p>
                    Website Index is a curated directory designed to make
                    discovering meaningful and useful websites easier.
                </p>

                <p>
                    Our goal is to bring valuable online resources together
                    in one accessible place, helping users explore websites
                    they may not otherwise find. Through organized categories,
                    searchable listings, and clear descriptions, we aim to
                    make finding relevant information and resources simpler.
                </p>

                <p>
                    We believe the internet should be easier to explore,
                    and that useful websites deserve to be discovered.
                </p>
            </main>

            <footer className="site-footer">
                <Link to="/about">About</Link>
                <Link to="/contacts">Contacts</Link>
            </footer>
        </div>
    );
}
