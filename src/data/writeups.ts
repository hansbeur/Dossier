export type Difficulty = "easy" | "medium" | "hard";

export interface HtbBox {
  id: string;
  slug: string;
  name: string;
  os: string;
  tags: string[];
  summary: string;
  releaseDate: string;
  publishDate: string;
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

  // Handles ![[file.png]], ![[nested/folder/file.png]], and ![[folder/file.png|866]]
  body = body.replace(/!\[\[([^\]]+)\]\]/g, (_, rawFile: string) => {
    const withoutSize = rawFile.split("|")[0].trim();
    const filename = withoutSize.split(/[\\/]/).pop() || withoutSize;
    const imgPath =
      import.meta.env.BASE_URL + "writeups/images/" + encodeURIComponent(filename);
    return "!" + "[" + filename + "](" + imgPath + ")";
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
    slug: slug.toLocaleLowerCase(),
    name: meta.name || slug.toUpperCase(),
    os: meta.os || "Linux",
    tags: meta.tags
      ? meta.tags.replace(/^\[|\]$/g, "").split(",").map((t) => t.trim()).filter(Boolean)
      : [],
    summary: meta.summary || "",
    releaseDate: meta["box release date"] || meta["release date"] || "",
    publishDate: meta["write up publish date"] || meta["publish date"] || "",
    content: body,
  });
}
