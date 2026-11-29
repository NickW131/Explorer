import { useState, useEffect } from "react";
import { getWebsites } from "../utils/websiteApi.js";
import { Link } from "react-router-dom";
import "../styles/home.css";
import "../styles/global.css";
import WikipediaResults from "../components/WikipediaResults.jsx";

export default function Home() {
  const [search, setSearch] = useState("");
  const [selectedTag, setSelectedTag] = useState("");
  const [websites, setWebsites] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // Collect unique tags from websites retrieved from PostgreSQL.
  const allTags = [...new Set(websites.flatMap((site) => site.tags))].sort();

  useEffect(() => {
    async function loadWebsites() {
      try {
        const data = await getWebsites();
        setWebsites(data);
      } catch (error) {
        setError(error.message);
      } finally {
        setIsLoading(false);
      }
    }

    loadWebsites();
  }, []);

  // Filter websites by search text and selected tag.
  const filteredWebsites = websites.filter((site) => {
    const matchesSearch =
      site.name.toLowerCase().includes(search.toLowerCase()) ||
      site.description.toLowerCase().includes(search.toLowerCase());

    const matchesTag = selectedTag === "" || site.tags.includes(selectedTag);

    return matchesSearch && matchesTag;
  });

  // Keep only the first two sentences for the homepage preview.
  function getDescriptionPreview(description) {
    const sentences = description.match(/[^.!?]+[.!?]+|[^.!?]+$/g);

    return sentences ? sentences.slice(0, 2).join(" ").trim() : description;
  }

  return (
    <div className="home-page">
      <header className="site-header">
        <Link to="/" className="site-logo">
          <span>Website Index </span>
          <span className="site-logo-icon">⌕</span>
        </Link>

        <input
          className="search-input"
          type="search"
          placeholder="⌕ Search websites..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <Link to="/submit" className="submit-button">
          Submit Site
        </Link>
      </header>

      {/*Main Content*/}
      <main className="home-content">
        {/*Tag Sidebar*/}
        <aside className="tag-sidebar">
          <h2>Browse by Tag</h2>

          <button
            className={selectedTag === "" ? "selected" : ""}
            onClick={() => setSelectedTag("")}
          >
            All Websites
          </button>

          {allTags.map((tag) => (
            <button
              key={tag}
              className={selectedTag === tag ? "selected" : ""}
              onClick={() => setSelectedTag(tag)}
            >
              {tag}
            </button>
          ))}
        </aside>
        {/*Website Listings*/}
        <section className="website-listings">
          <h1>Explore Websites</h1>

          <div className="website-grid">
            {isLoading ? (
              <p>Loading websites...</p>
            ) : error ? (
              <p className="message">{error}</p>
            ) : filteredWebsites.length > 0 ? (
              filteredWebsites.map((site) => (
                <Link
                  to={`/websites/${site.id}`}
                  className="website-card"
                  key={site.id}
                >
                  <div className="website-preview">Website Preview</div>

                  <div className="website-card-content">
                    <h2>{site.name}</h2>

                    <p>{getDescriptionPreview(site.description)}</p>

                    <span className="details-prompt">Details →</span>
                  </div>
                </Link>
              ))
            ) : (
              <p>No websites found.</p>
            )}
          </div>

          <WikipediaResults searchTerm={search} />
        </section>
      </main>

      {/* Footer */}
      <footer className="site-footer">
        <Link to="/about">About</Link>
        <Link to="/login">Curators Login</Link>
        <Link to="/contacts">Contacts</Link>
      </footer>
    </div>
  );
}
