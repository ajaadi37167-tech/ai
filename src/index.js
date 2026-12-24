
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/chat" && request.method === "POST") {
      try {
        const body = await request.json();
        const message = body.message;

        if (!message || typeof message !== "string") {
          return Response.json(
            { reply: "Silakan masukkan pesan terlebih dahulu." },
            { status: 400 }
          );
        }
const identityQuestion =
  /siapa (pembuat|pencipta|penemu)|siapa yang membuatmu|siapa yang menciptakanmu/i;

if (identityQuestion.test(message)) {
  return Response.json({
    reply: "Saya dibuat oleh Adi."
  });
}
        let response;

        // Mencoba maksimal 4 kali jika server Gemini sibuk
        for (let attempt = 0; attempt < 4; attempt++) {
          response = await fetch(
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "x-goog-api-key": env.GEMINI_API_KEY
              },
              body: JSON.stringify({
  system_instruction: {
    parts: [{
      text: "Jika pengguna bertanya siapa pembuatmu, penciptamu, atau penemumu, jawablah: Saya dibuat oleh Adi."
    }]
  },
  contents: [{
    parts: [{ text: message }]
  }]
})
            }
          );

          if (
            response.status !== 503 &&
            response.status !== 502 &&
            response.status !== 504
          ) {
            break;
          }

          if (attempt < 3) {
            await new Promise(resolve =>
              setTimeout(resolve, 1000 * (2 ** attempt))
            );
          }
        }

        const data = await response.json();

        if (!response.ok) {
          return Response.json({
            reply: response.status === 503 ||
                   response.status === 502 ||
                   response.status === 504
              ? "Gemini sedang sibuk. Silakan coba beberapa saat lagi."
              : "Terjadi masalah saat menghubungi layanan AI. Silakan coba lagi."
          }, { status: 200 });
        }

        return Response.json({
          reply:
            data.candidates?.[0]?.content?.parts?.[0]?.text ||
            "Maaf, ADIES AI belum bisa menjawab."
        });

      } catch (error) {
        return Response.json({
          reply: "Terjadi kesalahan koneksi. Silakan coba lagi."
        }, { status: 500 });
      }
    }

    return env.ASSETS.fetch(request);
  }
};


