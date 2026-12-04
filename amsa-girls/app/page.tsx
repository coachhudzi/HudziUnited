import { readFileSync } from "node:fs";
import path from "node:path";

const homeMarkup = (() => {
  const sourceHtml = readFileSync(
    path.join(process.cwd(), "legacy", "index.html"),
    "utf8",
  );
  const markup = sourceHtml.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i)?.[1];

  if (!markup) {
    throw new Error("Could not find the legacy AMSA homepage body.");
  }

  return markup;
})();

export default function Home() {
  return (
    <div dangerouslySetInnerHTML={{ __html: homeMarkup }} />
  );
}
