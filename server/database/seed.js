require("dotenv").config();

const bcrypt = require("bcrypt");
const pool = require("../db");

async function seedCurator() {
  const username = process.env.CURATOR_USERNAME;
  const password = process.env.CURATOR_PASSWORD;

  const passwordHash = await bcrypt.hash(password, 10);

  await pool.query(
    `INSERT INTO curators (username, password_hash)
         VALUES ($1, $2)
         ON CONFLICT (username) DO NOTHING`,
    [username, passwordHash],
  );

  const result = await pool.query(
    "SELECT curator_id FROM curators WHERE username = $1",
    [username],
  );

  return result.rows[0].curator_id;
}

async function seedWebsites(curatorId) {
  const websites = [
    {
      name: "MDN Web Docs",
      url: "https://developer.mozilla.org",
      description: "Resources for developers",
    },
    {
      name: "freeCodeCamp",
      url: "https://www.freecodecamp.org",
      description: "Free online programming courses and tutorials.",
    },
    {
      name: "Khan Academy",
      url: "https://www.khanacademy.org",
      description: "Free lessons and practice in a wide range of subjects.",
    },
    {
      name: "Wikipedia",
      url: "https://www.wikipedia.org",
      description: "A free online encyclopedia.",
    },
  ];

  for (const website of websites) {
    await pool.query(
      `INSERT INTO websites (name, url, description, curator_id)
             VALUES ($1, $2, $3, $4)
             ON CONFLICT (url) DO NOTHING`,
      [website.name, website.url, website.description, curatorId],
    );
  }

  console.log("Website seeding complete.");
}

async function seedTags() {
  const tags = ["Development", "Learning", "Education", "Reference"];

  for (const tag of tags) {
    await pool.query(
      `INSERT INTO tags (tag_name)
             VALUES ($1)
             ON CONFLICT (tag_name) DO NOTHING`,
      [tag],
    );
  }

  console.log("Tag seeding complete.");
}

async function seedWebsiteTags() {
  const relationships = [
    {
      url: "https://developer.mozilla.org",
      tags: ["Development", "Learning"],
    },
    {
      url: "https://www.freecodecamp.org",
      tags: ["Development", "Learning"],
    },
    {
      url: "https://www.khanacademy.org",
      tags: ["Education", "Learning"],
    },
    {
      url: "https://www.wikipedia.org",
      tags: ["Reference", "Learning"],
    },
  ];

  for (const relationship of relationships) {
    const websiteResult = await pool.query(
      "SELECT website_id FROM websites WHERE url = $1",
      [relationship.url],
    );

    const websiteId = websiteResult.rows[0].website_id;

    for (const tag of relationship.tags) {
      const tagResult = await pool.query(
        "SELECT tag_id FROM tags WHERE tag_name = $1",
        [tag],
      );

      const tagId = tagResult.rows[0].tag_id;

      await pool.query(
        `INSERT INTO website_tags (website_id, tag_id)
             VALUES ($1, $2)
             ON CONFLICT (website_id, tag_id) DO NOTHING`,
        [websiteId, tagId],
      );
    }
  }

  console.log("Website-tag seeding complete.");
}

async function seed() {
  const curatorId = await seedCurator();
  await seedWebsites(curatorId);
  await seedTags();
  await seedWebsiteTags();
}

seed()
  .catch(console.error)
  .finally(() => pool.end());
