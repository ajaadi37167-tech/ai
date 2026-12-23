export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/chat" && request.method === "POST") {
      try {
        const body = await request.json();

        const response = await fetch(
          "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": env.GEMINI_API_KEY
            },
            body: JSON.stringify({
              contents: [{
                parts: [{ text: body.message }]
              }]
            })
          }
        );

        const data = await response.json();

        return Response.json({
          reply: data.candidates?.[0]?.content?.parts?.[0]?.text
            || data.error?.message
            || "Maaf, ADIES AI belum bisa menjawab."
        });
      } catch (error) {
        return Response.json({ reply: "Terjadi kesalahan pada server." }, {
          status: 500
        });
      }
    }

    return env.ASSETS.fetch(request);
  }
};
