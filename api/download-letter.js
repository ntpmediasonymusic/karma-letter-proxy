const LETTER_URLS = {
  A: "https://cdn.wyng.com/54ac3103ef95a67c1cff8ef2/6960a28e86a020d5f2c37e82.PNG",
  B: "https://cdn.wyng.com/54ac3103ef95a67c1cff8ef2/6960a29276d78c82556455df.PNG",
  C: "https://cdn.wyng.com/54ac3103ef95a67c1cff8ef2/6960a2957e84f5da1dee8ab6.PNG",
  D: "https://cdn.wyng.com/54ac3103ef95a67c1cff8ef2/6960a29776d78c82556455e3.PNG",
  E: "https://cdn.wyng.com/54ac3103ef95a67c1cff8ef2/6960a2992d2448d5b1edf665.PNG",
  F: "https://cdn.wyng.com/54ac3103ef95a67c1cff8ef2/6960a29cfb5bf98eb4342bd1.PNG",
  G: "https://cdn.wyng.com/54ac3103ef95a67c1cff8ef2/6960a29d2d2448d5b1edf669.PNG",
  H: "https://cdn.wyng.com/54ac3103ef95a67c1cff8ef2/6960a29f1a82d09294b67242.PNG",
  I: "https://cdn.wyng.com/54ac3103ef95a67c1cff8ef2/6960a2a1e9961c8b64798513.PNG",
  J: "https://cdn.wyng.com/54ac3103ef95a67c1cff8ef2/6960a2a30e0d74c82dbf4910.PNG",
  K: "https://cdn.wyng.com/54ac3103ef95a67c1cff8ef2/6960a2a55707c8f2356d2e4b.PNG",
  L: "https://cdn.wyng.com/54ac3103ef95a67c1cff8ef2/6960a2a78792f6578b99c76c.PNG",
  M: "https://cdn.wyng.com/54ac3103ef95a67c1cff8ef2/6960a2a89a80d4794392e207.PNG",
  N: "https://cdn.wyng.com/54ac3103ef95a67c1cff8ef2/6960a2aa28b3d8bb9369864f.PNG",
  O: "https://cdn.wyng.com/54ac3103ef95a67c1cff8ef2/6960a2ac97e60777ed0ae6be.PNG",
  P: "https://cdn.wyng.com/54ac3103ef95a67c1cff8ef2/6960a2ad24eca0094a6e9527.PNG",
  Q: "https://cdn.wyng.com/54ac3103ef95a67c1cff8ef2/6960a2af3a528fd70deb1d20.PNG",
  R: "https://cdn.wyng.com/54ac3103ef95a67c1cff8ef2/6960a2b15451656a1d656997.PNG",
  S: "https://cdn.wyng.com/54ac3103ef95a67c1cff8ef2/6960a2b38792f6578b99c772.PNG",
  T: "https://cdn.wyng.com/54ac3103ef95a67c1cff8ef2/6960a2b63a528fd70deb1d24.PNG",
  U: "https://cdn.wyng.com/54ac3103ef95a67c1cff8ef2/6960a2b8e9961c8b64798517.PNG",
  V: "https://cdn.wyng.com/54ac3103ef95a67c1cff8ef2/6960a2ba9979ea7d7512aeec.PNG",
  W: "https://cdn.wyng.com/54ac3103ef95a67c1cff8ef2/6960a2bde5ad09fdae5dd8b0.PNG",
  X: "https://cdn.wyng.com/54ac3103ef95a67c1cff8ef2/6960a2c08792f6578b99c776.PNG",
  Y: "https://cdn.wyng.com/54ac3103ef95a67c1cff8ef2/6960a2c2e5ad09fdae5dd8b4.PNG",
  Z: "https://cdn.wyng.com/54ac3103ef95a67c1cff8ef2/6960a2c476d78c82556455e7.PNG",
};

function normalizeLetter(input) {
  const letter = String(input || "K").trim().toUpperCase();
  return /^[A-Z]$/.test(letter) ? letter : "K";
}

module.exports = async (req, res) => {
  // CORS/preflight
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "*");

  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    return res.end();
  }
  if (req.method !== "GET") {
    res.statusCode = 405;
    return res.end("Method Not Allowed");
  }

  const letter = normalizeLetter(req.query?.letter);
  const upstreamUrl = LETTER_URLS[letter] || LETTER_URLS.K;

  try {
    const upstream = await fetch(upstreamUrl);
    if (!upstream.ok) {
      res.statusCode = 502;
      return res.end("Upstream fetch failed");
    }

    const contentType = upstream.headers.get("content-type") || "image/png";
    res.setHeader("Content-Type", contentType);

    // Esto ayuda a que muchos navegadores (incluido iOS) lo traten como descarga
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="karma-letter-${letter}.png"`
    );
    res.setHeader("X-Content-Type-Options", "nosniff");

    const ab = await upstream.arrayBuffer();
    res.statusCode = 200;
    return res.end(Buffer.from(ab));
  } catch (e) {
    res.statusCode = 500;
    return res.end("Download proxy error");
  }
};