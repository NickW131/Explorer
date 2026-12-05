import { useState, useEffect } from "react";
import { getWebsites, getCategories } from "../utils/websiteApi.js";
import Pagination from "../components/Pagination";
import WebsitePreview from "../components/WebsitePreview";
import { Link } from "react-router-dom";
import "../styles/home.css";
import "../styles/global.css";
import WikipediaResults from "../components/WikipediaResults.jsx";

export default function Home() {
  const [search, setSearch] = useState("");
  const [selectedTag, setSelectedTag] = useState("");
  const [expandedCategory, setExpandedCategory] = useState(null);

  const [websites, setWebsites] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // Category sidebar state
  const [categories, setCategories] = useState([]);
  const [categoryError, setCategoryError] = useState("");

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Load websites from PostgreSQL.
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

  // Load categories and their tags from PostgreSQL.
  useEffect(() => {
    async function loadCategories() {
      try {
        const data = await getCategories();
        setCategories(data);
      } catch (error) {
        console.error("Error loading categories:", error);
        setCategoryError("Failed to load categories.");
      }
    }

    loadCategories();
  }, []);

  // Filter websites by search text and selected tag.
  const filteredWebsites = websites.filter((site) => {
    const matchesSearch =
      site.name.toLowerCase().includes(search.toLowerCase()) ||
      site.description.toLowerCase().includes(search.toLowerCase());

    const matchesTag =
      selectedTag === "" || (site.tags ?? []).includes(selectedTag);

    return matchesSearch && matchesTag;
  });

  // Calculate pagination values.
  const totalPages = Math.ceil(
    filteredWebsites.length / itemsPerPage
  );

  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;

  const currentWebsites = filteredWebsites.slice(
    startIndex,
    endIndex
  );

  // Reset pagination whenever search, tag, or page size changes.
  useEffect(() => {
    setCurrentPage(1);
  }, [search, selectedTag, itemsPerPage]);

  // Keep only the first two sentences for the homepage preview.
  function getDescriptionPreview(description) {
    const sentences = description.match(/[^.!?]+[.!?]+|[^.!?]+$/g);

    return sentences
      ? sentences.slice(0, 2).join(" ").trim()
      : description;
  }

  return (
    <div className="home-page">

      {/* Header */}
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

      {/* Main Content */}
      <main className="home-content">

        {/* Database-driven Nested Category Sidebar */}
        <aside className="tag-sidebar">
          <h2>Browse by Category</h2>

          {categoryError && (
            <p className="message">{categoryError}</p>
          )}

          <button
            className={selectedTag === "" ? "selected" : ""}
            onClick={() => setSelectedTag("")}
          >
            All Websites
          </button>

          {categories.map((category) => (
            <div
              className="tag-category"
              key={category.category_id}
            >
              <button
                className="category-button"
                onClick={() =>
                  setExpandedCategory(
                    expandedCategory === category.category_id
                      ? null
                      : category.category_id
                  )
                }
              >
                <span>{category.category_name}</span>

                <span>
                  {expandedCategory === category.category_id
                    ? "−"
                    : "+"}
                </span>
              </button>

              {expandedCategory === category.category_id && (
                <div className="subcategory-list">
                  {(category.tags ?? []).map((tag) => (
                    <button
                      key={tag.tag_id}
                      className={
                        selectedTag === tag.tag_name ? "selected" : ""
                      }
                      onClick={() => setSelectedTag(tag.tag_name)}
                    >
                      {tag.tag_name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </aside>

        {/* Website Listings */}
        <section className="website-listings">
          <h1>Explore Websites</h1>

          <div className="website-grid">

            {isLoading ? (
              <p>Loading websites...</p>

            ) : error ? (
              <p className="message">{error}</p>

            ) : currentWebsites.length > 0 ? (

              currentWebsites.map((site) => (
                <Link
                  to={`/websites/${site.id}`}
                  className="website-card"
                  key={site.id}
                >
                  <WebsitePreview site={site} />

                  <div className="website-card-content">
                    <h2>{site.name}</h2>

                    <p>
                      {getDescriptionPreview(site.description)}
                    </p>

                    <span className="details-prompt">
                      Details →
                    </span>
                  </div>
                </Link>
              ))

            ) : (
              <p>No websites found.</p>
            )}

          </div>

          {/* Pagination */}
          {!isLoading && !error && filteredWebsites.length > 0 && (
            <Pagination
              currentPage={currentPage}
              totalItems={filteredWebsites.length}
              itemsPerPage={itemsPerPage}
              setCurrentPage={setCurrentPage}
              setItemsPerPage={setItemsPerPage}
            />
          )}

          {/* Wikipedia Results */}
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
