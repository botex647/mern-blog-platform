const OpenAI = require("openai");

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});


const generateContent = async (req, res) => {
  try {
    const { topic, tone, length } = req.body;

    if (!topic) {
      return res.status(400).json({ message: "Topic is required for AI generation." });
    }

    // Build dynamic prompt
    const wordCount = length === "short" ? 200 : length === "long" ? 800 : 400;
    const writingTone = tone || "informative and engaging";

    const prompt = `Write a blog post about: "${topic}".
    
Requirements:
- Tone: ${writingTone}
- Approximate word count: ${wordCount} words
- Include a compelling introduction, well-structured body, and a conclusion
- Use clear headings where appropriate
- Make it original and valuable for readers

Write only the blog content. Do not include any preamble or meta-commentary.`;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content:
            "You are a professional blog writer. You write high-quality, engaging, and informative blog posts.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      max_tokens: 1200,
      temperature: 0.7,
    });

    const generatedContent = completion.choices[0].message.content;

    res.json({
      content: generatedContent,
      topic,
      tokensUsed: completion.usage.total_tokens,
    });
  } catch (error) {
    // Handle OpenAI API errors gracefully
    if (error.code === "insufficient_quota") {
      return res
        .status(402)
        .json({ message: "AI quota exceeded. Please check your OpenAI plan." });
    }
    res
      .status(500)
      .json({ message: "AI content generation failed.", error: error.message });
  }
};

// ─── @desc    Suggest blog titles based on a theme
// ─── @route   POST /api/ai/suggest-titles
// ─── @access  Private
const suggestTitles = async (req, res) => {
  try {
    const { theme } = req.body;

    if (!theme) {
      return res.status(400).json({ message: "Theme is required." });
    }

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "user",
          content: `Suggest 5 creative, SEO-friendly blog post titles about: "${theme}". Return only a JSON array of strings.`,
        },
      ],
      max_tokens: 200,
      temperature: 0.8,
    });

    const raw = completion.choices[0].message.content;

    // Parse JSON safely
    let titles = [];
    try {
      titles = JSON.parse(raw);
    } catch {
      // Fallback if JSON parse fails
      titles = raw.split("\n").filter((t) => t.trim());
    }

    res.json({ titles });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Title suggestion failed.", error: error.message });
  }
};

module.exports = { generateContent, suggestTitles };
