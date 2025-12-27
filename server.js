const express = require("express");
const cors = require("cors");
const fetch = (...args) => import('node-fetch').then(({ default: fetch }) => fetch(...args));

const app = express();
app.use(cors());
app.use(express.json());

// ⭐ YOUR OPENROUTER KEY
const OPENROUTER_KEY = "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";

app.post("/api/answer", async (req, res) => {
  try {
    const { subject, question, marks } = req.body;

    console.log("\n📥 REQUEST RECEIVED:", req.body);

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${OPENROUTER_KEY}`,
        "HTTP-Referer": "http://localhost",      // ⭐ required for local
        "X-Title": "ExamMate Local Version"      // ⭐ required for local
      },
      body: JSON.stringify({
        model: "deepseek/deepseek-chat",         // ⭐ FREE WORKING MODEL
        messages: [
          {
            role: "system",
            content: `
WRITE ANSWERS IN PURE NOTEBOOK STYLE (NO MARKDOWN)

STRUCTURE:
1. Introduction
2. Explanation
3. Numbered Points
4. Diagram explanation (in words)
5. Advantages
6. Limitations
7. Applications
8. Conclusion

MARKS RULES:
- If marks = 1 : answer MUST BE 3–4 lines ONLY
- If marks = 5 : short note
- If marks = 10 : full descriptive answer

FORMAT:
- NO **Markdown** or symbols.
            `
          },
          {
            role: "user",
            content: `Subject: ${subject}\nQuestion: ${question}\nMarks: ${marks}`
          }
        ]
      })
    });

    const data = await response.json();

    // ⭐ DEBUG PRINT RAW RESPONSE
    if (!data || data.error) {
      console.log("\n❌ RAW OPENROUTER RESPONSE:", data);
      return res.json({ answer: "API ERROR — " + JSON.stringify(data) });
    }

    console.log("\n📤 RESPONSE RECEIVED FROM OPENROUTER");

    const answer = data?.choices?.[0]?.message?.content || "No answer available";

    res.json({ answer });

  } catch (err) {
    console.log("\n❌ BACKEND SERVER ERROR:", err);
    res.status(500).json({ answer: "SERVER ERROR" });
  }
});

// START SERVER
app.listen(5000, () => {
  console.log("\n🔥 Backend running at http://localhost:5000\n");
});
