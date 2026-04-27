import { GoogleGenerativeAI } from "@google/generative-ai";

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method Not Allowed' });

  // 从 Vercel 环境变量获取 Key
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  try {
    const { img1, img2 } = req.body;

    // 固化 Prompt 逻辑
    const prompt = `你是专业形象顾问。请根据两张图（1正脸，2全身）分析风格。
    严格按照以下 JSON 格式输出，不要有额外文字：
    {
      "season_type": "...",
      "core_aura": "...",
      "face": { "face_shape": "...", "aura_comment": "..." },
      "color": { "season": "...", "best": [{"name":"红色","hex":"#FF0000"}] }
    }`;

    const result = await model.generateContent([
      prompt,
      { inlineData: { data: img1.split(',')[1], mimeType: "image/jpeg" } },
      { inlineData: { data: img2.split(',')[1], mimeType: "image/jpeg" } }
    ]);

    const response = await result.response;
    let text = response.text().replace(/```json|```/g, '').trim();
    
    return res.status(200).json(JSON.parse(text));
  } catch (error) {
    return res.status(500).json({ error: "AI 响应错误" });
  }
}
