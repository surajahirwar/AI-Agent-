import { tool } from "langchain";
import { z } from "zod";
import { connectDB } from "@/lib/mongodb";
import { searchTodos } from "@/lib/searchTodos";
import { Todo } from "@/models/Todo";

export const createTodoTool = tool(
  async ({ title }) => {
    await connectDB();
    const todo = await Todo.create({
      title: title.trim(),
      completed: false,
    });

    return JSON.stringify({
      message: "Todo created",
      todo: {
        id: todo._id.toString(),
        title: todo.title,
        completed: todo.completed,
      },
    });
  },
  {
    name: "create_todo",
    description:
      "Create a new todo item in the todo app. Use when the user wants to add a task.",
    schema: z.object({
      title: z.string().describe("The todo title / task text"),
    }),
  }
);

export const checkTodoTool = tool(
  async ({ query }) => {
    await connectDB();
    const matches = await searchTodos(query);

    if (!matches.length) {
      return JSON.stringify({
        found: false,
        message: `No todo matching "${query}" is in the list.`,
      });
    }

    return JSON.stringify({
      found: true,
      message: `Found ${matches.length} matching todo(s).`,
      todos: matches.map((todo) => ({
        id: todo._id.toString(),
        title: todo.title,
        completed: todo.completed,
      })),
    });
  },
  {
    name: "check_todo",
    description:
      "Search existing todos by meaning/keywords (e.g. 'learning MongoDB'). Use when the user asks if a task already exists. Pass only the search phrase, not the full sentence.",
    schema: z.object({
      query: z
        .string()
        .describe("Search phrase, e.g. 'learning MongoDB' or 'go for sleep'"),
    }),
  }
);

export const todoTools = [createTodoTool, checkTodoTool];

export const toolsByName = {
  create_todo: createTodoTool,
  check_todo: checkTodoTool,
};
