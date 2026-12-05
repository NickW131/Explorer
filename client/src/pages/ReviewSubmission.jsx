import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";

import {
  getSubmission,
  updateSubmission,
  approveSubmission,
  rejectSubmission,
} from "../utils/submissionApi.js";

import { getWebsites } from "../utils/websiteApi.js";
import WebsitePreview from "../components/WebsitePreview";

import "../styles/reviewsubmission.css";
import "../styles/global.css";

export default function ReviewSubmission() {
  const { id } = useParams();

  const [submission, setSubmission] = useState(null);
  const [websites, setWebsites] = useState([]);

  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [description, setDescription] = useState("");

  const [tags, setTags] = useState([]);
  const [newTag, setNewTag] = useState("");

  const [status, setStatus] = useState("Pending");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const isFinalized = status !== "Pending";

  useEffect(() => {
    async function loadSubmission() {
      setIsLoading(true);
      setError("");
      setMessage("");
      setTags([]);
      setNewTag("");

      try {
        const data = await getSubmission(id);
        const websiteData = await getWebsites();

        setSubmission(data);
        setWebsites(websiteData);

        setName(data.name);
        setUrl(data.url);
        setDescription(data.description);
        setStatus(data.status);
      } catch (error) {
        setError(error.message);
      } finally {
        setIsLoading(false);
      }
    }

    loadSubmission();
  }, [id]);

  const availableTags = [
    ...new Set(websites.flatMap((site) => site.tags)),
  ].sort();

  function addTag() {
    if (newTag && !tags.includes(newTag)) {
      setTags([...tags, newTag]);
    }

    setNewTag("");
  }

  function removeTag(tagToRemove) {
    setTags(tags.filter((tag) => tag !== tagToRemove));
  }

  async function handleSave(event) {
    event.preventDefault();

    if (isSaving || isFinalized) return;

    setMessage("");
    setIsSaving(true);

    try {
      const data = await updateSubmission(id, {
        name,
        url,
        description,
      });

      setSubmission((previous) => ({
        ...previous,
        name,
        url,
        description,
        duplicateFlag: data.duplicateFlag,
      }));

      setMessage(data.message);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setIsSaving(false);
    }
  }

  async function handlePublish() {
    if (isSaving || isFinalized) return;

    setMessage("");
    setIsSaving(true);

    try {
      const data = await approveSubmission(id, {
        name,
        url,
        description,
        tags,
      });

      setStatus("Approved");

      const updatedSubmission = await getSubmission(id);

      setSubmission(updatedSubmission);
      setName(updatedSubmission.name);
      setUrl(updatedSubmission.url);
      setDescription(updatedSubmission.description);
      setStatus(updatedSubmission.status);

      setMessage(data.message);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleReject() {
    if (isSaving || isFinalized) return;

    const confirmed = window.confirm(
      "Are you sure you want to reject this submission?",
    );

    if (!confirmed) return;

    setMessage("");
    setIsSaving(true);

    try {
      const data = await rejectSubmission(id);

      setStatus("Rejected");

      const updatedSubmission = await getSubmission(id);

      setSubmission(updatedSubmission);
      setName(updatedSubmission.name);
      setUrl(updatedSubmission.url);
      setDescription(updatedSubmission.description);
      setStatus(updatedSubmission.status);

      setMessage(data.message);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) {
    return (
      <main className="review-page">
        <h1>Loading submission...</h1>
      </main>
    );
  }

  if (error || !submission) {
    return (
      <main className="review-page">
        <h1>{error || "Submission Not Found"}</h1>
        <Link to="/submissions">← Back to Submissions</Link>
      </main>
    );
  }

  return (
    <div className="review-page">
      <header className="review-header">
        <Link to="/dashboard" className="review-logo">
          Website Index
        </Link>

        <button
          type="button"
          className="review-publish-button"
          onClick={handlePublish}
          disabled={isSaving || isFinalized}
        >
          Publish
        </button>
      </header>

      <main className="review-main">
        <div className="review-heading">
          <Link to="/submissions" className="review-back-button">
            ← Back to Submissions
          </Link>

          <h1>Submission Review</h1>
        </div>

        <div className="review-layout">
          <section className="review-editor">
            <form onSubmit={handleSave}>
              <div className="review-preview"><WebsitePreview site={submission} /></div>

              <div className="review-fields">
                <label htmlFor="review-name">Website Name</label>
                <input
                  id="review-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                />

                <label htmlFor="review-url">Website URL</label>
                <input
                  id="review-url"
                  type="url"
                  value={url}
                  onChange={(event) => setUrl(event.target.value)}
                  required
                />

                <label htmlFor="review-description">Website Description</label>
                <textarea
                  id="review-description"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  rows={5}
                  required
                />
              </div>

              <section className="review-tags-section">
                <h2>Website Tags</h2>

                <div>
                  {tags.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => removeTag(tag)}
                      disabled={isSaving || isFinalized}
                    >
                      {tag} ×
                    </button>
                  ))}
                </div>

                {!isFinalized && (
                  <div>
                    <select
                      value={newTag}
                      onChange={(event) => setNewTag(event.target.value)}
                      disabled={isSaving}
                    >
                      <option value="">Select a tag</option>

                      {availableTags
                        .filter((tag) => !tags.includes(tag))
                        .map((tag) => (
                          <option key={tag} value={tag}>
                            {tag}
                          </option>
                        ))}
                    </select>

                    <button
                      type="button"
                      onClick={addTag}
                      disabled={!newTag || isSaving}
                    >
                      Add Tag
                    </button>

                    <p>Tags are assigned when the website is published.</p>
                  </div>
                )}
              </section>

              <div className="review-actions">
                <button
                  type="submit"
                  className="review-save-button"
                  disabled={isSaving || isFinalized}
                >
                  Save
                </button>

                <button
                  type="button"
                  className="review-reject-button"
                  onClick={handleReject}
                  disabled={isSaving || isFinalized}
                >
                  Reject Submission
                </button>
              </div>

              {message && <p className="review-message">{message}</p>}
            </form>
          </section>

          <aside className="review-metadata">
            <Metadata label="Added By" value="Website User" />

            <Metadata label="Status" value={status} />

            <Metadata
              label="Date Submitted"
              value={new Date(submission.submittedAt).toLocaleDateString(
                "en-CA",
              )}
            />

            <Metadata
              label="Duplicate Status"
              value={submission.duplicateFlag ? "Flagged" : "Not flagged"}
            />

            <Metadata
              label="Reviewed By"
              value={submission.reviewedByUsername ?? "Not yet reviewed"}
            />
          </aside>
        </div>
      </main>
    </div>
  );
}

function Metadata({ label, value }) {
  return (
    <div className="review-metadata-item">
      <label>{label}</label>
      <div>{value}</div>
    </div>
  );
}
