// Puts the plain list into the built page, so search engines and people without JavaScript get every word.
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { html } from "../.prerender/prerender.js";

const file = "dist/index.html";
const page = readFileSync(file, "utf8");
if (!page.includes("<!--list-->")) throw new Error("index.html has lost its <!--list--> marker");
writeFileSync(file, page.replace("<!--list-->", () => html()));
rmSync(".prerender", { recursive: true, force: true });
console.log("prerendered", (html().length / 1024).toFixed(1), "kB of content");
