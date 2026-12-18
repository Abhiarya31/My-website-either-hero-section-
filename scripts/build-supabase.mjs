import { mkdir, readFile, writeFile } from "node:fs/promises";

const source = new URL("../node_modules/@supabase/supabase-js/dist/umd/supabase.js", import.meta.url);
const outputDirectory = new URL("../dist/", import.meta.url);
const destination = new URL("../dist/supabase.js", import.meta.url);

await mkdir(outputDirectory, { recursive: true });
const supabaseBundle = await readFile(source, "utf8");
await writeFile(destination, supabaseBundle.replace(/[ \t]+$/gm, ""));
console.log("Copied the installed Supabase browser client to dist/supabase.js");
