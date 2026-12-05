require("dotenv").config();

const express = require("express");
const cors = require("cors");
const pool = require("./db");
const session = require("express-session");
const bcrypt = require("bcrypt");
const ogs = require("open-graph-scraper");

const app = express();
const PORT = process.env.PORT || 3003;

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);

app.use(express.json());
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      maxAge: 1000 * 60 * 60,
    },
  }),
);

function requireLogin(req, res, next) {
  if (!req.session.curatorId) {
    return res.status(401).json({
      error: "Authentication required.",
    });
  }

  next();
}

function validateWebsiteData(name, url, description) {
  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof url !== "string" ||
    !url.trim() ||
    typeof description !== "string" ||
    !description.trim()
  ) {
    return "Name, URL and description are required.";
  }

  if (name.trim().length > 150 || url.trim().length > 2048) {
    return "Name or URL exceeds the maximum length.";
  }

  try {
    const parsedUrl = new URL(url);

    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
      return "A valid website URL is required.";
    }
  } catch {
    return "A valid website URL is required.";
  }

  return null;
}

function validateTags(tags) {
  if (
    !Array.isArray(tags) ||
    tags.some(
      (tag) =>
        typeof tag !== "string" || !tag.trim() || tag.trim().length > 100,
    )
  ) {
    return "Tags must be non-empty strings of no more than 100 characters.";
  }

  return null;
}

async function isDuplicateWebsite(client, url) {
  const result = await client.query(
    `SELECT EXISTS (
       SELECT 1
       FROM websites
       WHERE LOWER(RTRIM(TRIM(url), '/')) =
             LOWER(RTRIM(TRIM($1), '/'))
     ) AS duplicate`,
    [url],
  );

  return result.rows[0].duplicate;
}

async function isPendingSubmission(client, url) {
  const result = await client.query(
    `SELECT EXISTS (
       SELECT 1
       FROM submissions
       WHERE LOWER(RTRIM(TRIM(url), '/')) =
             LOWER(RTRIM(TRIM($1), '/'))
         AND status = 'Pending'
     ) AS duplicate`,
    [url],
  );

  return result.rows[0].duplicate;
}

async function getPreviewImage(url) {
  try {
    const { result } = await ogs({
      url,
      timeout: 10000,
    });

    const candidates = [
      result?.ogImage,
      result?.twitterImage,
    ];

    for (const candidate of candidates) {
      const image = Array.isArray(candidate)
        ? candidate[0]
        : candidate;

      const imageUrl =
        typeof image === "string" ? image : image?.url;

      if (imageUrl) {
        try {
          const absoluteUrl = new URL(imageUrl, url);

          if (["http:", "https:"].includes(absoluteUrl.protocol)) {
            return absoluteUrl.href;
          }
        } catch {
          // Try the next available image source.
        }
      }
    }

    return null;
  } catch (error) {
    console.error("Could not retrieve preview:", url, error.message);
    return null;
  }
}

app.get("/api/health", async (req, res) => {
  try {
    const result = await pool.query("SELECT current_database()");

    res.json({
      status: "ok",
      database: result.rows[0].current_database,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Database connection failed",
    });
  }
});

app.get("/api/websites", async (req, res) => {
  try {
    const result = await pool.query(`
            SELECT
                w.website_id AS id,
                w.name,
                w.url,
                w.description,
                w.preview_image AS "previewImage",
                COALESCE(
                    ARRAY_AGG(t.tag_name ORDER BY t.tag_name)
                    FILTER (WHERE t.tag_id IS NOT NULL),
                    ARRAY[]::varchar[]
                ) AS tags
            FROM websites w
            LEFT JOIN website_tags wt
                ON w.website_id = wt.website_id
            LEFT JOIN tags t
                ON wt.tag_id = t.tag_id
            GROUP BY w.website_id
            ORDER BY w.website_id;
        `);

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Failed to retrieve websites.",
    });
  }
});

app.get("/api/categories", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        c.category_id,
        c.category_name,
        COALESCE(
          JSON_AGG(
            JSON_BUILD_OBJECT(
              'tag_id', t.tag_id,
              'tag_name', t.tag_name
            )
            ORDER BY t.tag_name
          ) FILTER (WHERE t.tag_id IS NOT NULL),
          '[]'::json
        ) AS tags
      FROM categories c
      LEFT JOIN tags t
        ON c.category_id = t.category_id
      GROUP BY c.category_id, c.category_name
      ORDER BY c.category_name;
    `);

    res.json(result.rows);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Failed to retrieve categories.",
    });
  }
});

app.post("/api/login", async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({
      error: "Username and password are required.",
    });
  }

  try {
    const result = await pool.query(
      `SELECT curator_id, username, password_hash
       FROM curators
       WHERE username = $1`,
      [username],
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        error: "Invalid username or password.",
      });
    }

    const curator = result.rows[0];

    const passwordMatches = await bcrypt.compare(
      password,
      curator.password_hash,
    );

    if (!passwordMatches) {
      return res.status(401).json({
        error: "Invalid username or password.",
      });
    }

    req.session.regenerate((error) => {
      if (error) {
        return res.status(500).json({
          error: "Failed to create session.",
        });
      }

      req.session.curatorId = curator.curator_id;
      req.session.username = curator.username;

      res.json({
        message: "Login successful.",
        username: curator.username,
      });
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Login failed.",
    });
  }
});

app.put("/api/websites/:id", requireLogin, async (req, res) => {
  const { id } = req.params;
  const { name, url, description, tags = [] } = req.body ?? {};

  const validationError = validateWebsiteData(name, url, description);

  if (validationError) {
    return res.status(400).json({
      error: validationError,
    });
  }

  const tagError = validateTags(tags);

  if (tagError) {
    return res.status(400).json({
      error: tagError,
    });
  }

  const previewImage = await getPreviewImage(url.trim());

  let client;

  try {
    client = await pool.connect();

    await client.query("BEGIN");

    const result = await client.query(
      `UPDATE websites
       SET name = $1,
       url = $2,
       description = $3,
       preview_image = $4
       WHERE website_id = $5
       RETURNING website_id`,
      [name.trim(), url.trim(), description.trim(), previewImage, id],
    );

    if (result.rows.length === 0) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        error: "Website not found.",
      });
    }

    await client.query(
      `DELETE FROM website_tags
       WHERE website_id = $1`,
      [id],
    );

    await assignWebsiteTags(client, id, tags);

    await client.query("COMMIT");

    res.json({
      message: "Website updated successfully.",
    });
  } catch (error) {
    if (client) {
      await client.query("ROLLBACK");
    }

    if (error.code === "23505") {
      return res.status(409).json({
        error: "This website URL already exists.",
      });
    }

    console.error(error);

    res.status(500).json({
      error: "Failed to update website.",
    });
  } finally {
    if (client) {
      client.release();
    }
  }
});

app.delete("/api/websites/:id", requireLogin, async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      `DELETE FROM websites
       WHERE website_id = $1
       RETURNING website_id`,
      [id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "Website not found.",
      });
    }

    res.json({
      message: "Website deleted successfully.",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Failed to delete website.",
    });
  }
});

app.post("/api/submissions", async (req, res) => {
  const { name, url, description } = req.body ?? {};

  const validationError = validateWebsiteData(name, url, description);

  if (validationError) {
    return res.status(400).json({
      error: validationError,
    });
  }

  try {
    const alreadyPending = await isPendingSubmission(pool, url);

    if (alreadyPending) {
      return res.status(409).json({
        error:
          "This website has already been submitted and is awaiting curator review.",
      });
    }

    const duplicateFlag = await isDuplicateWebsite(pool, url);

    // Retrieve the website preview.
    const previewImage = await getPreviewImage(url.trim());

    const result = await pool.query(
      `INSERT INTO submissions
       (name, url, description, preview_image, duplicate_flag)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING submission_id`,
      [
        name.trim(),
        url.trim(),
        description.trim(),
        previewImage,
        duplicateFlag,
      ],
    );

    res.status(201).json({
      message: "Website submitted successfully.",
      id: result.rows[0].submission_id,
      duplicateFlag,
    });
  } catch (error) {
    if (
      error.code === "23505" &&
      error.constraint === "unique_pending_submission_url"
    ) {
      return res.status(409).json({
        error:
          "This website has already been submitted and is awaiting curator review.",
      });
    }

    console.error(error);

    res.status(500).json({
      error: "Failed to submit website.",
    });
  }
});

app.put("/api/submissions/:id", requireLogin, async (req, res) => {
  const { id } = req.params;
  const { name, url, description } = req.body;

  const validationError = validateWebsiteData(name, url, description);

  if (validationError) {
    return res.status(400).json({
      error: validationError,
    });
  }
  
  try {
    const duplicateFlag = await isDuplicateWebsite(pool, url);
    const previewImage = await getPreviewImage(url.trim());

    const result = await pool.query(
      `UPDATE submissions
       SET name = $1,
           url = $2,
           description = $3,
           preview_image = $4,
           duplicate_flag = $5
       WHERE submission_id = $6
         AND status = 'Pending'
       RETURNING submission_id`,
      [name.trim(), url.trim(), description.trim(), previewImage, duplicateFlag, id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "Pending submission not found.",
      });
    }

    res.json({
      message: "Submission changes saved.",
      duplicateFlag,
    });
  } catch (error) {
    if (
      error.code === "23505" &&
      error.constraint === "unique_pending_submission_url"
    ) {
      return res.status(409).json({
        error: "Another submission with this URL is already awaiting review.",
      });
    }

    console.error(error);

    res.status(500).json({
      error: "Failed to update submission.",
    });
  }
});

app.get("/api/websites/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      `
            SELECT
                w.website_id AS id,
                w.date_added AS "dateAdded",
                c.username AS "addedBy",
                w.name,
                w.url,
                w.description,
                w.preview_image AS "previewImage",
                COALESCE(
                    ARRAY_AGG(t.tag_name ORDER BY t.tag_name)
                    FILTER (WHERE t.tag_id IS NOT NULL),
                    ARRAY[]::varchar[]
                ) AS tags
            FROM websites w
            INNER JOIN curators c ON w.curator_id = c.curator_id
            LEFT JOIN website_tags wt
                ON w.website_id = wt.website_id
            LEFT JOIN tags t
                ON wt.tag_id = t.tag_id
            WHERE w.website_id = $1
            GROUP BY w.website_id, c.username;
        `,
      [id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "Website not found.",
      });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Failed to retrieve website.",
    });
  }
});

app.get("/api/session", requireLogin, (req, res) => {
  res.json({
    authenticated: true,
    curatorId: req.session.curatorId,
    username: req.session.username,
  });
});

async function assignWebsiteTags(client, websiteId, tags) {
  for (const tag of tags) {
    const tagResult = await client.query(
      `INSERT INTO tags (tag_name)
       VALUES ($1)
       ON CONFLICT (tag_name)
       DO UPDATE SET tag_name = EXCLUDED.tag_name
       RETURNING tag_id`,
      [tag],
    );

    const tagId = tagResult.rows[0].tag_id;

    await client.query(
      `INSERT INTO website_tags (website_id, tag_id)
       VALUES ($1, $2)
       ON CONFLICT (website_id, tag_id) DO NOTHING`,
      [websiteId, tagId],
    );
  }
}

app.post("/api/logout", (req, res) => {
  req.session.destroy((error) => {
    if (error) {
      return res.status(500).json({
        error: "Logout failed.",
      });
    }

    res.clearCookie("connect.sid");

    res.json({
      message: "Logout successful.",
    });
  });
});

app.post("/api/websites", requireLogin, async (req, res) => {
  const { name, url, description, tags = [] } = req.body ?? {};

  const validationError = validateWebsiteData(name, url, description);

  if (validationError) {
    return res.status(400).json({
      error: validationError,
    });
  }

  const tagError = validateTags(tags);

  if (tagError) {
    return res.status(400).json({
      error: tagError,
    });
  }

  const previewImage = await getPreviewImage(url.trim());
  let client;

  try {
    client = await pool.connect();

    await client.query("BEGIN");

    const result = await client.query(
      `INSERT INTO websites
       (name, url, description, curator_id, preview_image)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING website_id`,
      [
        name.trim(),
        url.trim(),
        description.trim(),
        req.session.curatorId,
        previewImage,
      ],
    );

    const websiteId = result.rows[0].website_id;

    await assignWebsiteTags(client, websiteId, tags);

    await client.query("COMMIT");

    res.status(201).json({
      message: "Website created successfully.",
      id: websiteId,
    });
  } catch (error) {
    if (client) {
      await client.query("ROLLBACK");
    }

    if (error.code === "23505") {
      return res.status(409).json({
        error: "This website URL already exists.",
      });
    }

    console.error(error);

    res.status(500).json({
      error: "Failed to create website.",
    });
  } finally {
    if (client) {
      client.release();
    }
  }
});

app.get("/api/submissions", requireLogin, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        submission_id AS id,
        name,
        url,
        description,
        preview_image AS "previewImage",
        status,
        duplicate_flag AS "duplicateFlag",
        date_submitted AS "submittedAt",
        reviewed_by AS "reviewedBy"
      FROM submissions
      ORDER BY date_submitted DESC
    `);

    res.json(result.rows);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Failed to retrieve submissions.",
    });
  }
});

app.get("/api/submissions/:id", requireLogin, async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      `SELECT
         s.submission_id AS id,
         c.username AS "reviewedByUsername",
         s.name,
         s.url,
         s.description,
         s.preview_image AS "previewImage",
         s.status,
         s.duplicate_flag AS "duplicateFlag",
         s.date_submitted AS "submittedAt",
         s.reviewed_by AS "reviewedBy"
       FROM submissions s
        LEFT JOIN curators c
      ON s.reviewed_by = c.curator_id
       WHERE s.submission_id = $1`,
      [id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "Submission not found.",
      });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Failed to retrieve submission.",
    });
  }
});

app.post("/api/submissions/:id/reject", requireLogin, async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      `UPDATE submissions
       SET status = 'Rejected',
           reviewed_by = $1
       WHERE submission_id = $2
         AND status = 'Pending'
       RETURNING submission_id`,
      [req.session.curatorId, id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "Pending submission not found.",
      });
    }

    res.json({
      message: "Submission rejected.",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Failed to reject submission.",
    });
  }
});

app.post("/api/submissions/:id/approve", requireLogin, async (req, res) => {
  const { id } = req.params;
  const { name, url, description, tags = [] } = req.body ?? {};

  const validationError = validateWebsiteData(name, url, description);

  if (validationError) {
    return res.status(400).json({
      error: validationError,
    });
  }

  const tagError = validateTags(tags);

  if (tagError) {
    return res.status(400).json({
      error: tagError,
    });
  }

  let client;

  try {
    client = await pool.connect();

    await client.query("BEGIN");

    const submissionResult = await client.query(
      `SELECT submission_id, status, url, preview_image
       FROM submissions
       WHERE submission_id = $1
       FOR UPDATE`,
      [id],
    );

    if (submissionResult.rows.length === 0) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        error: "Submission not found.",
      });
    }

    const submission = submissionResult.rows[0];

    if (submission.status !== "Pending") {
      await client.query("ROLLBACK");

      return res.status(409).json({
        error: "This submission has already been reviewed.",
      });
    }

    const duplicate = await isDuplicateWebsite(client, url);

    if (duplicate) {
      await client.query("ROLLBACK");

      return res.status(409).json({
        error: "Cannot publish: this website URL already exists.",
      });
    }

    // Reuse the preview image stored with the submission.
    const previewImage = submission.preview_image;

    const websiteResult = await client.query(
      `INSERT INTO websites
       (name, url, description, curator_id, preview_image)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING website_id`,
      [
        name.trim(),
        url.trim(),
        description.trim(),
        req.session.curatorId,
        previewImage,
      ],
    );

    const websiteId = websiteResult.rows[0].website_id;

    await assignWebsiteTags(client, websiteId, tags);

    await client.query(
      `UPDATE submissions
       SET name = $1,
           url = $2,
           description = $3,
           status = 'Approved',
           duplicate_flag = FALSE,
           reviewed_by = $4
       WHERE submission_id = $5`,
      [name.trim(), url.trim(), description.trim(), req.session.curatorId, id],
    );

    await client.query("COMMIT");

    res.json({
      message: "Submission approved and website published.",
      websiteId,
    });
  } catch (error) {
    if (client) {
      await client.query("ROLLBACK");
    }

    if (error.code === "23505") {
      return res.status(409).json({
        error: "This website URL already exists.",
      });
    }

    console.error(error);

    res.status(500).json({
      error: "Failed to approve submission.",
    });
  } finally {
    if (client) {
      client.release();
    }
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});