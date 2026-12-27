export type Difficulty = "easy" | "medium" | "hard";

export interface HtbBox {
  id: string;
  name: string;
  os: string;
  tags: string[];
  summary: string;
  content: string;
}

const rawFiles = import.meta.glob("../content/writeups/**/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

function parseFrontmatter(raw: string) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  const meta: Record<string, string> = {};
  let body = raw;

  if (match) {
    body = match[2];
    for (const line of match[1].split(/\r?\n/)) {
      const idx = line.indexOf(":");
      if (idx !== -1) {
        const key = line.slice(0, idx).trim().toLowerCase();
        const val = line.slice(idx + 1).trim().replace(/^["']|["']$/g, "");
        meta[key] = val;
      }
    }
  }

  // Convert Obsidian ![[screenshot.png]] into standard Markdown image path
  body = body.replace(/!\[\[([^\]]+)\]\]/g, (_, file: string) => {
    const clean = file.trim();
    const imgPath =  import.meta.env.BASE_URL+ "/writeups/images/" + encodeURIComponent(clean);
    return "!" + "[" + clean + "](" + imgPath + ")";
  });


  return { meta, body: body.trim() };
}

export const HTB_BOXES: Record<Difficulty, HtbBox[]> = {
  easy: [],
  medium: [],
  hard: [],
};

for (const [path, raw] of Object.entries(rawFiles)) {
  const match = path.match(/writeups\/(easy|medium|hard)\/([^/]+)\.md$/i);
  if (!match) continue;

  const tier = match[1].toLowerCase() as Difficulty;
  const slug = match[2];
  const { meta, body } = parseFrontmatter(raw);

  HTB_BOXES[tier].push({
    id: `${tier}-${slug}`,
    name: meta.name || slug.toUpperCase(),
    os: meta.os || "Linux",
    tags: meta.tags
      ? meta.tags.replace(/^\[|\]$/g, "").split(",").map((t) => t.trim()).filter(Boolean)
      : [],
    summary: meta.summary || "",
    content: body,
  });
}
