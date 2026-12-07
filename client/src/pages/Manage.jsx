import { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  getWebsites,
  getWebsite,
  createWebsite,
  updateWebsite,
  deleteWebsite,
} from "../utils/websiteApi.js";
import WebsitePreview from "../components/WebsitePreview";
import "../styles/manage.css";
import "../styles/global.css";

export default function Manage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isNew = id === "new";

  const [websites, setWebsites] = useState([]);
  const [website, setWebsite] = useState(null);

  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState([]);

  const [newTag, setNewTag] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      setError("");
      setMessage("");
      setWebsite(null);
      setName("");
      setUrl("");
      setDescription("");
      setTags([]);
      setNewTag("");

      try {
        const allWebsites = await getWebsites();
        setWebsites(allWebsites);

        if (!isNew) {
          const data = await getWebsite(id);

          setWebsite(data);
          setName(data.name);
          setUrl(data.url);
          setDescription(data.description);
          setTags(data.tags);
        }
      } catch (error) {
        setError(error.message);
      } finally {
        setIsLoading(false);
      }
    }

    loadData();
  }, [id, isNew]);

  //Might need to change this.
  const availableTags = [...new Set(websites.flatMap((site) => site.tags))];

  if (isLoading) {
    return (
      <main className="manage-page">
        <p>Loading website information...</p>
      </main>
    );
  }

  if (error || (!isNew && !website)) {
    return (
      <main className="manage-page">
        <h1>{error || "Website Not Found"}</h1>
        <Link to="/dashboard">Back to Dashboard</Link>
      </main>
    );
  }

  function removeTag(tagToRemove) {
    setTags(tags.filter((tag) => tag !== tagToRemove));
  }

  function addTag() {
    if (newTag && !tags.includes(newTag)) {
      setTags([...tags, newTag]);
      setNewTag("");
    }
  }

  async function handleSave(event) {
    event.preventDefault();

    if (isSaving) return;

    setMessage("");
    setIsSaving(true);

    const websiteData = {
      name,
      url,
      description,
      tags,
    };

    try {
      if (isNew) {
        await createWebsite(websiteData);
        navigate("/dashboard");
      } else {
        await updateWebsite(id, websiteData);
        setMessage("Changes saved successfully.");
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete() {
    if (isSaving) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this website?",
    );

    if (!confirmed) return;

    setMessage("");
    setIsSaving(true);

    try {
      await deleteWebsite(id);
      navigate("/dashboard");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setIsSaving(false);
    }
  }
  return (
    <div className="manage-page">
      <header className="manage-header">
        <Link to="/" className="manage-logo">
          Website Index
        </Link>

        <button
          type="submit"
          form="manage-form"
          className="manage-publish-button"
          disabled={isSaving}
        >
          {isSaving ? "Processing..." : "Publish"}
        </button>
      </header>

      <main className="manage-main">
        <div className="manage-heading">
          <Link to="/dashboard" className="manage-back-button">
            ← Back
          </Link>

          <h1>{isNew ? "Add Website" : "Manage Website"}</h1>
        </div>

        <div className="manage-layout">
          <section className="manage-editor">
            <form id="manage-form" onSubmit={handleSave}>
              <div className="manage-editor-content">
                <div className="manage-preview">
                  <WebsitePreview
                    site={{
                      name,
                      url,
                      previewImage: website?.previewImage || null,
                    }}
                  />
                </div>

                <div className="manage-fields">
                  <label htmlFor="manage-name">Website Name</label>
                  <input
                    id="manage-name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    required
                  />

                  <label htmlFor="manage-url">Website URL</label>
                  <input
                    id="manage-url"
                    type="url"
                    value={url}
                    onChange={(event) => setUrl(event.target.value)}
                    required
                  />

                  <label htmlFor="manage-description">
                    Website Description
                  </label>
                  <textarea
                    id="manage-description"
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    rows={5}
                    required
                  />
                </div>

                <div className="manage-tags-section">
                  <h2>Website Tags</h2>

                  <div className="manage-tags">
                    {tags.map((tag) => (
                      <span className="manage-tag" key={tag}>
                        {tag}
                        <button
                          type="button"
                          onClick={() => removeTag(tag)}
                          aria-label={`Remove ${tag}`}
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>

                  <div className="manage-add-tag">
                    <select
                      value={newTag}
                      onChange={(event) => setNewTag(event.target.value)}
                    >
                      <option value="">Choose a tag</option>
                      {availableTags
                        .filter((tag) => !tags.includes(tag))
                        .map((tag) => (
                          <option key={tag} value={tag}>
                            {tag}
                          </option>
                        ))}
                    </select>

                    <button type="button" onClick={addTag}>
                      + Add Tag
                    </button>
                  </div>
                </div>
              </div>

              <div className="manage-actions">
                <button
                  type="submit"
                  className="manage-save-button"
                  disabled={isSaving}
                >
                  {isSaving ? "Processing..." : "Save Changes"}
                </button>

                <button
                  type="button"
                  className="manage-cancel-button"
                  onClick={() => navigate("/dashboard")}
                >
                  Cancel
                </button>
              </div>

              {message && <p className="manage-message">{message}</p>}
            </form>
          </section>

          <aside className="manage-metadata">
            <Metadata label="Added By" value="Curator" />
            <Metadata label="Date Added" value="Not available" />
            <Metadata label="Status" value="Published" />
            <Metadata label="Date Submitted" value="Not available" />
            <Metadata label="Duplicate Status" value="Not checked" />
            <Metadata label="Reviewed By" value="Curator" />
          </aside>
        </div>

        {!isNew && (
          <button
            type="button"
            className="manage-delete-button"
            onClick={handleDelete}
            disabled={isSaving}
          >
            {isSaving ? "Processing..." : "Delete Website"}
          </button>
        )}
      </main>
    </div>
  );
}

function Metadata({ label, value }) {
  return (
    <div className="manage-metadata-item">
      <label>{label}</label>
      <div>{value}</div>
    </div>
  );
}
