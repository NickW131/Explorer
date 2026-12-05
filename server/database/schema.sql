CREATE TABLE curators (
    curator_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    email VARCHAR(255)
);
CREATE TABLE categories (
    category_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    category_name VARCHAR(100) NOT NULL UNIQUE
);
CREATE TABLE websites (
    website_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    url VARCHAR(2048) NOT NULL UNIQUE,
    description TEXT NOT NULL,
    curator_id INTEGER NOT NULL REFERENCES curators(curator_id),
    date_added TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    preview_image TEXT
);
CREATE TABLE tags (
    tag_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    tag_name VARCHAR(100) NOT NULL UNIQUE,
    category_id INTEGER REFERENCES categories(category_id)
);
CREATE TABLE website_tags (
    website_id INTEGER REFERENCES websites(website_id) ON DELETE CASCADE,
    tag_id INTEGER REFERENCES tags(tag_id) ON DELETE CASCADE,
    PRIMARY KEY (website_id, tag_id)
);
CREATE TABLE submissions (
    submission_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    url VARCHAR(2048) NOT NULL,
    description TEXT NOT NULL,
    preview_image TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'Pending'
        CHECK (status IN ('Pending', 'Approved', 'Rejected')),
    duplicate_flag BOOLEAN NOT NULL DEFAULT FALSE,
    date_submitted TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    reviewed_by INTEGER REFERENCES curators(curator_id)
);
CREATE UNIQUE INDEX unique_pending_submission_url ON submissions (LOWER(RTRIM(TRIM(url), '/')))
WHERE status = 'Pending';
CREATE UNIQUE INDEX unique_published_website_url ON websites (LOWER(RTRIM(TRIM(url), '/')));