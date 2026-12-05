import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import WebsitePreview from "../components/WebsitePreview";
import "../styles/submission.css";
import "../styles/global.css";
import { getSubmissions } from "../utils/submissionApi.js";

export default function Submissions() {
  const [search, setSearch] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [submissions, setSubmissions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // Organize tags into parent categories.
  const categories = {
    Programming: ["Web Development", "Languages", "Software Tools"],
    Education: ["Learning", "Tutorials", "Courses"],
    Reference: ["Information", "Research"],
    Entertainment: ["Media", "Games"],
  };

  const [expandedCategory, setExpandedCategory] = useState("");
  const filteredSubmissions = submissions.filter((site) => {
    const matchesSearch =
      site.name.toLowerCase().includes(search.toLowerCase()) ||
      site.description.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      selectedStatus === "" ||
      (selectedStatus === "Duplicate"
        ? site.duplicateFlag
        : site.status === selectedStatus);

    return matchesSearch && matchesStatus;
  });

  useEffect(() => {
    async function loadSubmissions() {
      try {
        const data = await getSubmissions();
        setSubmissions(data);
      } catch (error) {
        setError(error.message);
      } finally {
        setIsLoading(false);
      }
    }

    loadSubmissions();
  }, []);

  function getDescriptionPreview(description) {
    const sentences = description.match(/[^.!?]+[.!?]+|[^.!?]+$/g);

    return sentences ? sentences.slice(0, 2).join(" ").trim() : description;
  }

  return (
    <div className="home-page">
      <header className="site-header">
        <Link to="/submissions" className="site-logo">
          Submissions Dashboard
        </Link>

        <input
          className="search-input"
          type="search"
          placeholder="Search submissions..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <Link to="/dashboard" className="submit-button">
          Dashboard
        </Link>
      </header>

      <main className="home-content">
        <aside className="tag-sidebar">
          <h2>Filter Submissions</h2>

          {["", "Pending", "Approved", "Rejected", "Duplicate"].map(
            (status) => (
              <button
                key={status}
                className={selectedStatus === status ? "selected" : ""}
                onClick={() => setSelectedStatus(status)}
              >
                {status === ""
                  ? "All Submissions"
                  : status === "Duplicate"
                    ? "Flagged Duplicates"
                    : status}
              </button>
            ),
          )}
        </aside>

        <section className="website-listings">
          <h1>Manage Submissions</h1>

          <div className="website-grid">
            {isLoading ? (
              <p>Loading submissions...</p>
            ) : error ? (
              <p role="alert">{error}</p>
            ) : filteredSubmissions.length > 0 ? (
              filteredSubmissions.map((site) => (
                <article
                  className="website-card curator-website-card"
                  key={site.id}
                >
                  <div className="website-preview"><WebsitePreview site={site} /></div>

                  <div className="website-card-content">
                    <h2>{site.name}</h2>

                    <p>{getDescriptionPreview(site.description)}</p>

                    <span className="submission-status">
                      {site.duplicateFlag && (
                        <p className="duplicate-warning">Duplicate flagged</p>
                      )}
                      Status: {site.status}
                    </span>

                    <p className="submission-date">
                      Submitted:{" "}
                      {new Date(site.submittedAt).toLocaleDateString()}
                    </p>
                    <Link
                      to={`/submissions/${site.id}/review`}
                      className="edit-button"
                    >
                      Review
                    </Link>
                  </div>
                </article>
              ))
            ) : (
              <p>No submissions found.</p>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
