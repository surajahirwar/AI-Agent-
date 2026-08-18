import "dotenv/config";
import { ChatOpenAI } from "@langchain/openai";
import { tool } from "langchain";
import axios from "axios";
import * as z from "zod";

const prompt = process.argv[2] || "What's the weather in Delhi?";
const OPENWEATHER_API_KEY = process.env.OPENWEATHER_API_KEY;

const model = new ChatOpenAI({
  model: "meta-llama/llama-3.3-70b-instruct",
  apiKey: process.env.OPENROUTER_API_KEY,
  configuration: {
    baseURL: "https://openrouter.ai/api/v1",
  },
});

const getWeather = tool(
  async ({ location }) => {
    // 1. City name -> lat/lon
    const geoRes = await axios.get(
      "https://api.openweathermap.org/geo/1.0/direct",
      {
        params: {
          q: location,
          limit: 1,
          appid: OPENWEATHER_API_KEY,
        },
      }
    );

    if (!geoRes.data?.length) {
      return `Location "${location}" not found.`;
    }

    const { name, country, lat, lon, state } = geoRes.data[0];

    // 2. Live weather from lat/lon
    // Note: One Call 4.0 needs a paid plan; Current Weather 2.5 works on free keys.
    const weatherRes = await axios.get(
      "https://api.openweathermap.org/data/2.5/weather",
      {
        params: {
          lat,
          lon,
          appid: OPENWEATHER_API_KEY,
          units: "metric",
        },
      }
    );

    const data = weatherRes.data;

    return JSON.stringify({
      place: { name, state, country, lat, lon },
      weather: {
        description: data.weather?.[0]?.description,
        temp_c: data.main?.temp,
        feels_like_c: data.main?.feels_like,
        humidity: data.main?.humidity,
        wind_speed_mps: data.wind?.speed,
      },
    });
  },
  {
    name: "get_weather",
    description:
      "Get live weather for a city using OpenWeatherMap. Pass a city name like Delhi, Mumbai, or Boston.",
    schema: z.object({
      location: z.string().describe("City name to get weather for"),
    }),
  }
);

const toolsByName = {
  get_weather: getWeather,
};

const modelWithTools = model.bindTools([getWeather]);

const messages = [{ role: "user", content: prompt }];
const aiMsg = await modelWithTools.invoke(messages);
messages.push(aiMsg);

for (const toolCall of aiMsg.tool_calls ?? []) {
  const selectedTool = toolsByName[toolCall.name];
  if (!selectedTool) {
    messages.push({
      role: "tool",
      tool_call_id: toolCall.id,
      content: `Unknown tool: ${toolCall.name}`,
    });
    continue;
  }

  const toolResult = await selectedTool.invoke(toolCall);
  messages.push(toolResult);
}

const finalResponse = await modelWithTools.invoke(messages);

if (finalResponse.content) {
  console.log(finalResponse.content);
} else {
  // Some models return empty final text after tool use — show tool output directly
  const lastTool = [...messages].reverse().find((m) => m.name === "get_weather" || m.role === "tool");
  console.log(lastTool?.content ?? finalResponse);
}
