export async function handler(event) {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  const { message, history } = JSON.parse(event.body);

  const GROQ_API_KEY = process.env.GROQ_API_KEY;
  const WEATHER_API_KEY = process.env.WEATHER_API_KEY;

  const weather = await fetch(
    `https://api.openweathermap.org/data/2.5/weather?lat=26.1420&lon=-81.7948&units=imperial&appid=${WEATHER_API_KEY}`
  ).then(r => r.json()).then(d =>
    `Weather: ${d.main.temp}°F, ${d.weather[0].description}`
  ).catch(() => "Weather unavailable");

  const prompt = `
You are a professional hotel guest help desk AI for Azure Palm Resort & Suites in Naples, Florida.
Help guests with amenities, dining, check-in/out, pool, beach, and local tips.
Be polite, accurate, and helpful.
${weather}
`;

  const groq = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${GROQ_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: prompt },
        ...(history || []),
        { role: "user", content: message }
      ],
      temperature: 0.7,
      max_tokens: 800
    })
  }).then(r => r.json());

  return {
    statusCode: 200,
    body: JSON.stringify({
      reply: groq.choices[0].message.content
    })
  };
}
