import {
  BaseMessage,
  HumanMessage,
  SystemMessage,
} from "@langchain/core/messages";
import { createLLM } from "@/lib/llm";
import { todoTools, toolsByName } from "@/tools/todos";

const SYSTEM_PROMPT = `You are a todo assistant for a simple todo app.
You have two tools:
- create_todo: add a new task
- check_todo: check whether a todo name is already in the list

When the user asks to add / create / remember a task, call create_todo.
When the user asks if a todo exists / is present / already in the list, call check_todo with a short search phrase (e.g. "learning MongoDB"), not the whole sentence.
After using tools, reply using the tool result. If found is true, say it IS in the list and quote the matching title.
If the request is not about creating or checking todos, say what you can do.`;



function getTextContent(content: unknown) {
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (typeof part === "string") return part;
        if (part && typeof part === "object" && "text" in part) {
          return String((part as { text?: unknown }).text ?? "");
        }
        return "";
      })
      .join("")
      .trim();
  }
  return "";
}

export async function runTodoAgent(userMessage: string) {
  const llm = createLLM().bindTools(todoTools);

  const messages: BaseMessage[] = [
    new SystemMessage(SYSTEM_PROMPT),
    new HumanMessage(userMessage),
  ];

  let response = await llm.invoke(messages);
  messages.push(response);

  // Basic tool loop: keep going only while the model asks to use a tool
  let steps = 0;
  while (response.tool_calls?.length && steps < 3) {
    for (const toolCall of response.tool_calls) {
      const selected = toolsByName[toolCall.name as keyof typeof toolsByName];
      if (!selected) {
        continue;
      }
      const toolResult = await selected.invoke(toolCall);
      messages.push(toolResult);
    }

    response = await llm.invoke(messages);
    messages.push(response);
    steps += 1;
  }

  // This runs for BOTH cases: tool used, or just a normal chat reply
  const content = getTextContent(response.content);

  return {
    reply: content || "Done.",
    toolCalls: (response.tool_calls ?? []).map((call) => ({
      name: call.name,
      args: call.args,
    })),
  };
}
