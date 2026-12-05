import { useState, useEffect } from "react";
import { searchWikipedia } from "../utils/wikipediaApi.js";
import "../styles/wikipedia.css";

export default function WikipediaResults({ searchTerm }) {
  const [articles, setArticles] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const query = searchTerm.trim();

    if (!query) {
      setArticles([]);
      setError("");
      setIsLoading(false);
      return;
    }

    let cancelled = false;

    setArticles([]);
    setError("");
    setIsLoading(true);

    const timeoutId = setTimeout(async () => {
      try {
        const data = await searchWikipedia(query);

        if (!cancelled) {
          setArticles(data);
        }
      } catch (error) {
        if (!cancelled) {
          setError(error.message);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }, 500);

    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
    };
  }, [searchTerm]);

  if (!searchTerm.trim()) {
    return null;
  }

  return (
    <section className="wikipedia-results">
      <h2>Related Wikipedia Articles</h2>

      <p>Additional resources provided by Wikipedia.</p>

      {isLoading ? (
        <p>Searching Wikipedia...</p>
      ) : error ? (
        <p role="alert">{error}</p>
      ) : articles.length > 0 ? (
        <div className="wikipedia-grid">
          {articles.map((article) => (
            <article className="wikipedia-card" key={article.id}>
              <h3>
                <a href={article.url} target="_blank" rel="noopener noreferrer">
                  {article.title}
                </a>
              </h3>

              <p>{article.description}</p>
            </article>
          ))}
        </div>
      ) : (
        <p>No related Wikipedia articles found.</p>
      )}
    </section>
  );
}
