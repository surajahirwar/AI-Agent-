import { Todo } from "@/models/Todo";

const SEARCH_LIMIT = 10;

type TodoMatch = {
  _id: { toString(): string };
  title: string;
  completed: boolean;
};

function isAtlas() {
  const uri = process.env.MONGODB_URI ?? "";
  return uri.includes("mongodb.net") || uri.includes("mongodb+srv");
}

/**
 * Search in MongoDB and return only the top matches.
 * Never loads the full collection into Node (that would fail at 10M rows).
 *
 * Atlas  → $search (fuzzy, ranked)
 * Local  → $text index (ranked)
 */
export async function searchTodos(query: string): Promise<TodoMatch[]> {
  const q = query.trim();
  if (!q) return [];

  if (isAtlas()) {
    const atlasHits = await Todo.aggregate([
      {
        $search: {
          index: "todos_title",
          text: {
            query: q,
            path: "title",
            fuzzy: { maxEdits: 1 },
          },
        },
      },
      { $limit: SEARCH_LIMIT },
      {
        $project: {
          title: 1,
          completed: 1,
          score: { $meta: "searchScore" },
        },
      },
    ]);

    if (atlasHits.length) return atlasHits;
  }

  return Todo.find({ $text: { $search: q } }, { score: { $meta: "textScore" } })
    .sort({ score: { $meta: "textScore" } })
    .limit(SEARCH_LIMIT)
    .select("title completed")
    .lean();
    
}
