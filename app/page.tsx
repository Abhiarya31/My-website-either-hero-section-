import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cookies } from "next/headers";
import { createClient } from "@/utils/supabase/server";

const todoMarker = "<!-- SUPABASE_TODOS -->";

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });
}

export default async function Page() {
  const [cookieStore, html] = await Promise.all([
    cookies(),
    readFile(join(process.cwd(), "index.html"), "utf8"),
  ]);
  const body = html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i)?.[1];
  if (!body) throw new Error("Could not find the website body in index.html.");

  const markerIndex = body.indexOf(todoMarker);
  if (markerIndex === -1 || body.indexOf(todoMarker, markerIndex + todoMarker.length) !== -1) {
    throw new Error("The Supabase todo insertion point must appear exactly once in index.html.");
  }

  const supabase = createClient(cookieStore);
  const { data: todos, error } = await supabase.from("todos").select("id, name");

  if (error) console.error("Could not load studio updates:", error);

  const updates = error
    ? '<p class="form-status mx-auto mt-4 max-w-7xl px-5 text-center" role="alert">Could not load studio updates.</p>'
    : `<ul class="mx-auto grid max-w-7xl gap-3 px-5 sm:grid-cols-2 lg:grid-cols-3">${(todos ?? [])
        .map(
          (todo) =>
            `<li class="rounded-2xl border border-stone-200 p-5 text-stone-700">${escapeHtml(String(todo.name))}</li>`,
        )
        .join("")}</ul>`;

  return (
    <div
      style={{ display: "contents" }}
      dangerouslySetInnerHTML={{ __html: body.replace(todoMarker, updates) }}
    />
  );
}
