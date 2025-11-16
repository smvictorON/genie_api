import { OpenAI } from "openai";
import Dialog from "../models/dialog.js";
import "../db/connection.js";

const openai = new OpenAI({ apiKey: process.env.API_KEY });

const withRetry = async (fn, retries = 3, delay = 500) => {
  try {
    return await fn();
  } catch (err) {
    if (retries <= 0 || err.status !== 429) throw err;
    await new Promise(resolve => setTimeout(resolve, delay));
    return withRetry(fn, retries - 1, delay * 2);
  }
};

const createDialog = async (question, answer, type, duration) => {
  await Dialog.create({
    question,
    answer,
    type,
    answer_delay: `${duration / 1000}s`,
  });
};

export default {
  askText: async (req, res) => {
    try {
      const { question } = req.body;
      const start = Date.now();

      const response = await withRetry(() =>
        openai.chat.completions.create({
          model: "gpt-4.1-mini",
          messages: [{ role: "user", content: question }],
        })
      );

      const duration = Date.now() - start;
      const answer = response.choices[0].message.content;

      await createDialog(question, answer, "Text", duration);

      return res.json({ answer, error: null });
    } catch (err) {
      return res.status(400).json({ error: err.message });
    }
  },

  askImage: async (req, res) => {
    try {
      const { question } = req.body;
      const start = Date.now();

      const response = await withRetry(() =>
        openai.images.generate({
          model: "gpt-image-1",
          prompt: question,
          size: "1024x1024",
          n: 1,
        })
      );

      const duration = Date.now() - start;
      const base64 = response.data[0].b64_json;
      const imageUrl = `data:image/png;base64,${base64}`;

      await createDialog(question, imageUrl, "Image", duration);

      return res.json({ answer: imageUrl, error: null });
    } catch (err) {
      return res.status(400).json({ error: err.message });
    }
  },

  getAllDialogs: async (req, res) => {
    try {
      const dialogs = await Dialog.find({}).sort({ createdAt: -1 }).exec();
      return res.json({ total: dialogs.length, dialogs, error: null });
    } catch (err) {
      return res.status(400).json({ error: err.message });
    }
  }
};
