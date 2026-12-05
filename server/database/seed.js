require("dotenv").config();

const bcrypt = require("bcrypt");
const pool = require("../db");
const ogs = require("open-graph-scraper");

async function getPreviewImage(url) {
  try {
    const { result } = await ogs({
      url,
      timeout: 10000,
      onlyGetOpenGraphInfo: true,
    });

    const image = result?.ogImage;

    if (Array.isArray(image)) {
      return image[0]?.url || null;
    }

    return image?.url || null;
  } catch (error) {
    console.error(
      `Could not retrieve preview for ${url}:`,
      error.message
    );

    return null;
  }
}

async function seedCurator(client) {
  const username = process.env.CURATOR_USERNAME;
  const password = process.env.CURATOR_PASSWORD;

  if (!username || !password) {
    throw new Error("Missing curator credentials in .env");
  }

  const passwordHash = await bcrypt.hash(password, 10);

  await client.query(
    `INSERT INTO curators (username, password_hash)
     VALUES ($1, $2)
     ON CONFLICT (username) DO NOTHING`,
    [username, passwordHash],
  );

  const result = await client.query(
    `SELECT curator_id
     FROM curators
     WHERE username = $1`,
    [username],
  );

  return result.rows[0].curator_id;
}

async function seedCategories(client) {
  const categories = [
    "Development",
    "Education",
    "Research",
    "Design",
    "Productivity",
    "Science & Technology",
    "Entertainment & Media",
    "Community & News",
  ];

  for (const category of categories) {
    await client.query(
      `INSERT INTO categories (category_name)
       VALUES ($1)
       ON CONFLICT (category_name) DO NOTHING`,
      [category],
    );
  }

  const result = await client.query(
    `SELECT category_id, category_name
     FROM categories`,
  );

  const categoryMap = {};

  for (const category of result.rows) {
    categoryMap[category.category_name] = category.category_id;
  }

  console.log("Categories seeded.");

  return categoryMap;
}

async function seedTags(client, categoryMap) {
  const tags = [
    // Development
    { name: "Programming", category: "Development" },
    { name: "Web Development", category: "Development" },
    { name: "Software Engineering", category: "Development" },
    { name: "Developer Tools", category: "Development" },
    { name: "Open Source", category: "Development" },
    { name: "Technical Documentation", category: "Development" },
    { name: "Databases", category: "Development" },

    // Education
    { name: "Learning", category: "Education" },
    { name: "Online Courses", category: "Education" },
    { name: "Mathematics", category: "Education" },
    { name: "Computer Science", category: "Education" },
    { name: "Tutorials", category: "Education" },

    // Research
    { name: "Academic Research", category: "Research" },
    { name: "Reference", category: "Research" },
    { name: "History", category: "Research" },
    { name: "Digital Archives", category: "Research" },

    // Design
    { name: "UI/UX", category: "Design" },
    { name: "Graphic Design", category: "Design" },
    { name: "Creative Portfolios", category: "Design" },
    { name: "Photography", category: "Design" },

    // Productivity
    { name: "Organization", category: "Productivity" },
    { name: "Project Management", category: "Productivity" },
    { name: "Collaboration", category: "Productivity" },
    { name: "Cloud Storage", category: "Productivity" },
    { name: "Translation", category: "Productivity" },

    // Science & Technology
    { name: "Science", category: "Science & Technology" },
    { name: "Technology", category: "Science & Technology" },
    { name: "Space", category: "Science & Technology" },

    // Entertainment & Media
    { name: "Video", category: "Entertainment & Media" },
    { name: "Movies", category: "Entertainment & Media" },
    { name: "Music", category: "Entertainment & Media" },
    { name: "Podcasts", category: "Entertainment & Media" },

    // Community & News
    { name: "Community", category: "Community & News" },
    { name: "News", category: "Community & News" },
    { name: "Discussion", category: "Community & News" },
  ];

  for (const tag of tags) {
    const categoryId = categoryMap[tag.category];

    if (!categoryId) {
      throw new Error(
        `Category not found for tag: ${tag.name}`,
      );
    }

    await client.query(
      `INSERT INTO tags (tag_name, category_id)
       VALUES ($1, $2)
       ON CONFLICT (tag_name)
       DO UPDATE SET category_id = EXCLUDED.category_id`,
      [tag.name, categoryId],
    );
  }

  console.log("Tags seeded.");
}

const websites = [
  // Development and Programming
  {
    name: "MDN Web Docs",
    url: "https://developer.mozilla.org",
    description: "Comprehensive documentation and learning resources for web technologies including HTML, CSS, JavaScript, and Web APIs.",
    tags: ["Programming", "Web Development", "Technical Documentation", "Learning"],
  },
  {
    name: "freeCodeCamp",
    url: "https://www.freecodecamp.org",
    description: "Free interactive programming courses and certifications covering web development, Python, databases, and more.",
    tags: ["Programming", "Web Development", "Online Courses", "Learning"],
  },
  {
    name: "W3Schools",
    url: "https://www.w3schools.com",
    description: "Beginner-friendly tutorials and references for HTML, CSS, JavaScript, Python, SQL, and other programming languages.",
    tags: ["Programming", "Web Development", "Tutorials", "Reference"],
  },
  {
    name: "Stack Overflow",
    url: "https://stackoverflow.com",
    description: "A community-driven question and answer platform where developers ask programming questions and share solutions.",
    tags: ["Programming", "Developer Tools", "Discussion", "Community"],
  },
  {
    name: "GitHub",
    url: "https://github.com",
    description: "A platform for hosting code repositories, collaborating on software projects, and exploring open-source development.",
    tags: ["Programming", "Software Engineering", "Open Source", "Collaboration"],
  },
  {
    name: "GitLab",
    url: "https://gitlab.com",
    description: "A development platform providing Git repositories, issue tracking, collaboration, and continuous integration tools.",
    tags: ["Programming", "Software Engineering", "Developer Tools", "Collaboration"],
  },
  {
    name: "The Odin Project",
    url: "https://www.theodinproject.com",
    description: "A free open-source curriculum that teaches full-stack web development through projects and practical exercises.",
    tags: ["Programming", "Web Development", "Online Courses", "Learning"],
  },
  {
    name: "DevDocs",
    url: "https://devdocs.io",
    description: "A unified documentation browser providing quick access to documentation for numerous programming languages and frameworks.",
    tags: ["Technical Documentation", "Developer Tools", "Reference"],
  },
  {
    name: "HackerRank",
    url: "https://www.hackerrank.com",
    description: "A platform for practicing programming challenges, improving problem-solving skills, and preparing for technical interviews.",
    tags: ["Programming", "Computer Science", "Learning", "Tutorials"],
  },

  // Education and Learning
  {
    name: "Khan Academy",
    url: "https://www.khanacademy.org",
    description: "Free lessons, exercises, and educational resources covering mathematics, science, computing, and other subjects.",
    tags: ["Learning", "Mathematics", "Science", "Online Courses"],
  },
  {
    name: "Coursera",
    url: "https://www.coursera.org",
    description: "An online learning platform offering courses, professional certificates, and educational programs from universities and organizations.",
    tags: ["Learning", "Online Courses", "Computer Science"],
  },
  {
    name: "edX",
    url: "https://www.edx.org",
    description: "An online education platform offering university-level courses and professional learning programs.",
    tags: ["Learning", "Online Courses", "Academic Research"],
  },
  {
    name: "MIT OpenCourseWare",
    url: "https://ocw.mit.edu",
    description: "Free educational materials from courses taught at the Massachusetts Institute of Technology.",
    tags: ["Learning", "Computer Science", "Mathematics", "Science"],
  },
  {
    name: "Wolfram Alpha",
    url: "https://www.wolframalpha.com",
    description: "A computational knowledge engine that answers questions and solves problems involving mathematics, science, and other subjects.",
    tags: ["Mathematics", "Science", "Reference"],
  },
  {
    name: "Brilliant",
    url: "https://brilliant.org",
    description: "Interactive courses and problem-solving activities covering mathematics, science, and computer science.",
    tags: ["Learning", "Mathematics", "Computer Science", "Tutorials"],
  },

  // Research and Reference
  {
    name: "Wikipedia",
    url: "https://www.wikipedia.org",
    description: "A free online encyclopedia containing articles covering a wide range of subjects and areas of knowledge.",
    tags: ["Reference", "History", "Learning"],
  },
  {
    name: "Google Scholar",
    url: "https://scholar.google.com",
    description: "A search engine for discovering academic papers, scholarly articles, theses, and other research publications.",
    tags: ["Academic Research", "Reference", "Science"],
  },
  {
    name: "Internet Archive",
    url: "https://archive.org",
    description: "A digital library providing access to archived websites, books, movies, music, and historical digital materials.",
    tags: ["Digital Archives", "History", "Reference"],
  },
  {
    name: "Britannica",
    url: "https://www.britannica.com",
    description: "An online encyclopedia providing researched articles and educational information on a wide range of subjects.",
    tags: ["Reference", "Learning", "History"],
  },
  {
    name: "arXiv",
    url: "https://arxiv.org",
    description: "An open-access repository of scholarly papers covering physics, mathematics, computer science, and other research fields.",
    tags: ["Academic Research", "Science", "Mathematics", "Computer Science"],
  },

  // Design and Creativity
  {
    name: "Figma",
    url: "https://www.figma.com",
    description: "A collaborative design platform used for creating user interfaces, prototypes, wireframes, and design systems.",
    tags: ["UI/UX", "Graphic Design", "Collaboration"],
  },
  {
    name: "Canva",
    url: "https://www.canva.com",
    description: "An online graphic design platform for creating presentations, posters, social media graphics, and other visual content.",
    tags: ["Graphic Design", "Creative Portfolios"],
  },
  {
    name: "Behance",
    url: "https://www.behance.net",
    description: "An online creative portfolio platform where designers and artists showcase their work and discover creative projects.",
    tags: ["Creative Portfolios", "Graphic Design", "Community"],
  },
  {
    name: "Dribbble",
    url: "https://dribbble.com",
    description: "A community and portfolio platform for discovering digital design inspiration and showcasing creative work.",
    tags: ["UI/UX", "Creative Portfolios", "Community"],
  },
  {
    name: "Unsplash",
    url: "https://unsplash.com",
    description: "A collection of high-quality photographs available for browsing and use under the Unsplash license.",
    tags: ["Photography", "Creative Portfolios"],
  },

  // Productivity and Tools
  {
    name: "Notion",
    url: "https://www.notion.com",
    description: "A productivity and workspace platform for organizing notes, documents, projects, and collaborative databases.",
    tags: ["Organization", "Project Management", "Collaboration"],
  },
  {
    name: "Trello",
    url: "https://trello.com",
    description: "A visual project management tool that organizes tasks and workflows using boards, lists, and cards.",
    tags: ["Project Management", "Organization"],
  },
  {
    name: "Google Drive",
    url: "https://drive.google.com",
    description: "A cloud storage service for storing, organizing, sharing, and collaborating on files and documents.",
    tags: ["Cloud Storage", "Organization", "Collaboration"],
  },
  {
    name: "Excalidraw",
    url: "https://excalidraw.com",
    description: "An online collaborative whiteboard for creating sketches, diagrams, flowcharts, and visual explanations.",
    tags: ["UI/UX", "Collaboration", "Developer Tools"],
  },
  {
    name: "DeepL",
    url: "https://www.deepl.com",
    description: "An online translation service that helps users translate text and documents between different languages.",
    tags: ["Translation"],
  },

  // Science and Technology
  {
    name: "NASA",
    url: "https://www.nasa.gov",
    description: "The official website of NASA, featuring information about space exploration, scientific discoveries, missions, and research.",
    tags: ["Science", "Space", "Technology", "Academic Research"],
  },
  {
    name: "National Geographic",
    url: "https://www.nationalgeographic.com",
    description: "Educational articles, photography, and documentaries covering science, wildlife, geography, and history.",
    tags: ["Science", "Photography", "History", "Video"],
  },
  {
    name: "ScienceDirect",
    url: "https://www.sciencedirect.com",
    description: "A scientific research platform providing access to academic articles, journals, and publications.",
    tags: ["Science", "Academic Research", "Reference"],
  },

  // Entertainment and Media
  {
    name: "YouTube",
    url: "https://www.youtube.com",
    description: "A video-sharing platform featuring educational content, entertainment, tutorials, documentaries, and more.",
    tags: ["Video", "Learning"],
  },
  {
    name: "IMDb",
    url: "https://www.imdb.com",
    description: "An online database containing information about movies, television shows, actors, directors, and entertainment productions.",
    tags: ["Movies", "Reference"],
  },
  {
    name: "Spotify",
    url: "https://open.spotify.com",
    description: "A digital audio streaming platform providing access to music, podcasts, and other audio content.",
    tags: ["Music", "Podcasts"],
  },
  {
    name: "Letterboxd",
    url: "https://letterboxd.com",
    description: "A social platform for discovering films, writing reviews, maintaining watchlists, and sharing movie recommendations.",
    tags: ["Movies", "Community", "Discussion"],
  },

  // Community and News
  {
    name: "Reddit",
    url: "https://www.reddit.com",
    description: "A community platform organized into topic-based forums where users share discussions, questions, and resources.",
    tags: ["Community", "Discussion"],
  },
  {
    name: "Hacker News",
    url: "https://news.ycombinator.com",
    description: "A community-driven news platform focused on technology, startups, programming, and computer science.",
    tags: ["News", "Technology", "Programming", "Discussion"],
  },
  {
    name: "BBC News",
    url: "https://www.bbc.com/news",
    description: "An international news platform providing reporting and coverage of global events, politics, business, and technology.",
    tags: ["News", "Reference"],
  },
];

async function seedWebsites(client, curatorId) {
  for (const website of websites) {

    const previewImage = await getPreviewImage(website.url);

    const insertResult = await client.query(
      `INSERT INTO websites
       (name, url, description, curator_id, preview_image)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT DO NOTHING
       RETURNING website_id`,
      [
        website.name,
        website.url,
        website.description,
        curatorId,
        previewImage,
      ],
    );


    let websiteId;

    if (insertResult.rows.length > 0) {
      websiteId = insertResult.rows[0].website_id;
    } else {
      // Find an existing website, including normalized URL matches.
      const existingResult = await client.query(
        `SELECT website_id
         FROM websites
         WHERE LOWER(RTRIM(TRIM(url), '/')) =
               LOWER(RTRIM(TRIM($1), '/'))`,
        [website.url],
      );

      if (existingResult.rows.length === 0) {
        throw new Error(
          `Could not locate website after insertion: ${website.url}`,
        );
      }

      websiteId = existingResult.rows[0].website_id;
    }

    for (const tagName of website.tags) {
      const tagResult = await client.query(
        `SELECT tag_id
         FROM tags
         WHERE tag_name = $1`,
        [tagName],
      );

      if (tagResult.rows.length === 0) {
        throw new Error(`Tag not found: ${tagName}`);
      }

      const tagId = tagResult.rows[0].tag_id;

      await client.query(
        `INSERT INTO website_tags (website_id, tag_id)
         VALUES ($1, $2)
         ON CONFLICT (website_id, tag_id) DO NOTHING`,
        [websiteId, tagId],
      );
    }
  }

  console.log("Websites and website-tag relationships seeded.");
}

async function seed() {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const curatorId = await seedCurator(client);

    const categoryMap = await seedCategories(client);

    await seedTags(client, categoryMap);

    await seedWebsites(client, curatorId);

    await client.query("COMMIT");

    console.log("Database seeding completed successfully.");
  } catch (error) {
    await client.query("ROLLBACK");

    console.error("Database seeding failed:", error);

    throw error;
  } finally {
    client.release();
  }
}

seed()
  .catch(() => {
    process.exitCode = 1;
  })
  .finally(() => pool.end());
