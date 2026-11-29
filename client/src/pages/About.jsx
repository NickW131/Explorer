import { Link } from "react-router-dom";
import "../styles/global.css";
import "../styles/information.css";

export default function About() {
  return (
    <main className="information-page">
      <Link to="/">← Back to Home</Link>

      <h1>About Website Index</h1>

      <p>
        Website Index is a curated directory designed to help users discover
        useful and relevant websites.
      </p>

      <p>
        Users can browse websites, search by keyword, filter by tags, and submit
        websites for curator review.
      </p>

      <p>
        Our directory also integrates Wikipedia to provide additional resources
        related to search queries.
      </p>

      <h2>Our Project</h2>

      <p>
        Developed as a CMPT 315 Web Design group project at MacEwan University.
      </p>
    </main>
  );
}
