
export default function WebsitePreview({ site }) {
  return (
    <div className="website-preview">
      {site.previewImage ? (
        <img
          src={site.previewImage}
          alt={`${site.name} preview`}
          loading="lazy"
          onError={(event) => {
            event.currentTarget.style.display = "none";
            event.currentTarget.nextElementSibling.style.display = "flex";
          }}
        />
      ) : null}

      <div
        className="website-preview-placeholder"
        style={{ display: site.previewImage ? "none" : "flex" }}
      >
        Preview unavailable
      </div>
    </div>
  );
}
