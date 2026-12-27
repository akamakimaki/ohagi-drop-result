const express = require("express");
const sharp = require("sharp");

const app = express();
const PORT = 3201;

function safeScore(value) {
  const n = Number(value ?? 0);
  return Number.isFinite(n)
    ? Math.max(0, Math.min(9999999, Math.floor(n)))
    : 0;
}

app.get("/", (req, res) => {
  res.send("ohagi-result server is running");
});

app.get("/share", (req, res) => {
  const score = safeScore(req.query.score);

  const pageUrl =
    `https://ohagi-drop.makimaki-feed.net/share?score=${score}`;

  const imageUrl =
    `https://ohagi-drop.makimaki-feed.net/ogp.png?score=${score}`;

  const gameUrl =
    "https://akamakimaki.github.io/ohagi-drop/";

  res.send(`<!doctype html>
<html lang="ja">
<head>
  <meta charset="UTF-8">

  <title>おはぎDROPで ${score.toLocaleString()}点！</title>

  <meta property="og:title"
        content="おはぎDROPで ${score.toLocaleString()}点！">

  <meta property="og:description"
        content="腹いっぱいだァ…">

  <meta property="og:type"
        content="website">

  <meta property="og:url"
        content="${pageUrl}">

  <meta property="og:image"
        content="${imageUrl}">

  <meta property="og:image:width"
        content="1200">

  <meta property="og:image:height"
        content="630">

  <meta name="twitter:card"
        content="summary_large_image">

  <meta http-equiv="refresh"
        content="0;url=${gameUrl}">
</head>

<body>
  <p>
    <a href="${gameUrl}">
      おはぎDROP
    </a>
  </p>
</body>
</html>`);
});

app.get("/ogp.png", async (req, res) => {
  try {
    const score = safeScore(req.query.score);

    const baseImage =
      await sharp("/home/ubuntu/ohagi-drop-result/linkcard.png")
        .resize(1200, 630, {
          fit: "cover"
        })
        .png()
        .toBuffer();

    const overlay = `
      <svg width="1200" height="630"
           xmlns="http://www.w3.org/2000/svg">

        <rect
          x="140"
          y="485"
          width="920"
          height="105"
          rx="28"
          fill="rgba(0,0,0,0.60)"
        />

        <text
          x="600"
          y="530"
          text-anchor="middle"
          font-family="'Noto Sans CJK JP', sans-serif"
          font-size="42"
          font-weight="900"
          fill="#ffffff"
        >
          おはぎDROPで ${score.toLocaleString()}点！
        </text>

        <text
          x="600"
          y="570"
          text-anchor="middle"
          font-family="'Noto Sans CJK JP', sans-serif"
          font-size="26"
          font-weight="700"
          fill="#ffffff"
        >
          腹いっぱいだァ…
        </text>

      </svg>
    `;

    const png =
      await sharp(baseImage)
        .composite([
          {
            input: Buffer.from(overlay),
            top: 0,
            left: 0
          }
        ])
        .png()
        .toBuffer();

    res.set("Content-Type", "image/png");
    res.set("Cache-Control", "no-store");
    res.send(png);

  } catch (error) {
    console.error(error);
    res.status(500).send("failed to generate image");
  }
});

app.listen(PORT, '127.0.0.1', () => {
  console.log(`Server running on http://127.0.0.1:${PORT}`);
});
