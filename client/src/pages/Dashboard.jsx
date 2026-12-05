import { useState, useEffect } from "react";
import { getWebsites, getCategories } from "../utils/websiteApi";
import { logout } from "../utils/authApi.js";
import { Link, useNavigate } from "react-router-dom";
import Pagination from "../components/Pagination";
import WebsitePreview from "../components/WebsitePreview";
import "../styles/dashboard.css";
import "../styles/global.css";


export default function Dashboard() {
  const [websites, setWebsites] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [selectedTag, setSelectedTag] = useState("");

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Nested sidebar state
  const [categories, setCategories] = useState([]);
  const [expandedCategory, setExpandedCategory] = useState(null);
  const [categoryError, setCategoryError] = useState("");

  const navigate = useNavigate();

  // Load websites from backend.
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

  // Handle curator logout.
  async function handleLogout() {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      setError(error.message);
    }
  }

  // Reset pagination when filters change.
  useEffect(() => {
    setCurrentPage(1);
  }, [search, selectedTag, itemsPerPage]);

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
  const startIndex = (currentPage - 1) * itemsPerPage;

  const currentWebsites = filteredWebsites.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  // Keep only the first two sentences for the card preview.
  function getDescriptionPreview(description) {
    const sentences = description.match(/[^.!?]+[.!?]+|[^.!?]+$/g);

    return sentences
      ? sentences.slice(0, 2).join(" ").trim()
      : description;
  }
  // Loading side bar categories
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

  return (
    <div className="home-page">

      {/* Header */}
      <header className="site-header">
        <Link to="/dashboard" className="site-logo">
          Curator Dashboard
        </Link>

        <input
          className="search-input"
          type="search"
          placeholder="Search websites..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <Link to="/submissions" className="submit-button">
          Submissions
        </Link>

        <button
          type="button"
          className="submit-button"
          onClick={handleLogout}
        >
          Logout
        </button>
      </header>

      {/* Main Content */}
      <main className="home-content">

        <aside className="sidebar dashboard-sidebar">
          <h2>Categories</h2>

          {categoryError && <p>{categoryError}</p>}

          <button
            className={!selectedTag ? "active" : ""}
            onClick={() => setSelectedTag("")}
          >
            All Websites
          </button>

          {categories.map((category) => (
            <div className="category" key={category.category_id}>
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
                  {expandedCategory === category.category_id ? "−" : "+"}
                </span>
              </button>

              {expandedCategory === category.category_id && (
                <div className="subcategory-list">
                  {(category.tags ?? []).map((tag) => (
                    <button
                      key={tag.tag_id}
                      className={selectedTag === tag.tag_name ? "active" : ""}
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

          <div className="dashboard-heading">
            <h1>Manage Websites</h1>

            <Link
              to="/manage/new"
              className="dashboard-add-button"
            >
              + Add Website
            </Link>
          </div>

          <div className="website-grid">

            {isLoading ? (
              <p>Loading websites...</p>

            ) : error ? (
              <p>{error}</p>

            ) : currentWebsites.length > 0 ? (

              currentWebsites.map((site) => (
                <article
                  className="website-card curator-website-card"
                  key={site.id}
                >

                  <Link
                    to={`/manage/${site.id}`}
                    className="edit-button"
                  >
                    Edit
                  </Link>

                  <WebsitePreview site={site} />

                  <div className="website-card-content">
                    <h2>{site.name}</h2>

                    <p>
                      {getDescriptionPreview(site.description)}
                    </p>
                  </div>

                </article>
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

        </section>
      </main>

      {/* Footer */}
      <footer className="site-footer">
        <Link to="/about">About</Link>
        <Link to="/contacts">Contacts</Link>
      </footer>

    </div>
  );
}
