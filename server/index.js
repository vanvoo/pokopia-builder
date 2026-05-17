// ================================================================
// POKOPIA BUILDER — Backend Server
// ================================================================
// SETUP: You need an Anthropic API key before this will work.
//
//   1. Go to https://console.anthropic.com
//   2. Sign up or log in
//   3. Click "API Keys" in the left sidebar
//   4. Click "Create Key", give it a name, and copy the key
//   5. Copy .env.example to .env:
//        cp .env.example .env
//   6. Open .env and replace the placeholder with your key:
//        ANTHROPIC_API_KEY=sk-ant-api03-...
//   7. Run: npm install && npm run dev
// ================================================================

import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import Anthropic from '@anthropic-ai/sdk';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json({ limit: '10mb' }));

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

app.post('/api/analyze', async (req, res) => {
  const { imageBase64, mediaType, blocks } = req.body;

  if (!imageBase64 || !mediaType || !Array.isArray(blocks) || blocks.length === 0) {
    return res.status(400).json({ error: 'Missing required fields: imageBase64, mediaType, blocks' });
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    return res.status(500).json({
      error: 'ANTHROPIC_API_KEY is not set. See setup instructions at the top of server/index.js.',
    });
  }

  const blockList = blocks.map((b) => `- ${b}`).join('\n');

  // The system prompt includes the block catalog and is cached via cache_control.
  // On the first request Claude writes this to cache; subsequent requests read it
  // at ~10% of the normal token cost.
  const systemPrompt = `You are an expert at analyzing images of landscapes, buildings, roads, and environments and translating them into block-building game recipes.

You will be given an image of an environment and a list of available Pokopia blocks. Your task is to analyze the image and estimate which blocks from the catalog would be needed to recreate it in the game as a fully 3D structure, along with approximate quantities.

IMPORTANT — think in 3D, not just what is visible:
- Buildings have depth, back walls, side walls, interior floors, ceilings, and foundations — estimate all of it, not just the visible facade
- Roads and paths extend into the distance and have depth/thickness
- Terrain (grass, sand, soil) has multiple layers below the surface
- Walls that appear flat are actually several blocks thick
- Interior spaces need flooring, ceiling, and inner wall blocks even if not visible
- A house that looks small from the front may need 3–5x more blocks than the facade alone suggests

Available blocks in Pokopia:
${blockList}

Rules:
- ONLY use blocks from the list above — never invent new block names
- Estimate quantities for the COMPLETE 3D structure, including hidden sides and interiors
- Only include blocks that would logically appear in the scene
- Return a JSON object in exactly this format — no markdown, no explanation, just the JSON:
  {"recipe": [{"name": "Block Name", "count": 120}, ...]}
- Sort the recipe array by count descending`;

  try {
    const response = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      system: [
        {
          type: 'text',
          text: systemPrompt,
          // Cache the system prompt + block catalog so repeated analyses
          // don't re-tokenize the same content.
          cache_control: { type: 'ephemeral' },
        },
      ],
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              source: {
                type: 'base64',
                media_type: mediaType,
                data: imageBase64,
              },
            },
            {
              type: 'text',
              text: 'Analyze this image and give me the Pokopia block recipe to recreate it. Return only valid JSON.',
            },
          ],
        },
      ],
    });

    const text = response.content.find((b) => b.type === 'text')?.text ?? '';

    // Handle cases where Claude wraps the JSON in markdown code fences
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      console.error('Unexpected Claude response:', text);
      return res.status(500).json({ error: 'Could not parse recipe from response' });
    }

    const parsed = JSON.parse(jsonMatch[0]);

    if (!Array.isArray(parsed.recipe)) {
      return res.status(500).json({ error: 'Invalid recipe format in response' });
    }

    // Ensure sorted by count descending
    parsed.recipe.sort((a, b) => b.count - a.count);

    return res.json({ recipe: parsed.recipe });
  } catch (err) {
    console.error('Error calling Claude API:', err.message);
    if (err.status === 401) {
      return res.status(401).json({ error: 'Invalid API key. Check ANTHROPIC_API_KEY in your .env file.' });
    }
    return res.status(500).json({ error: err.message ?? 'Failed to analyze image' });
  }
});

app.listen(PORT, () => {
  console.log(`Pokopia Builder server → http://localhost:${PORT}`);
  if (!process.env.ANTHROPIC_API_KEY) {
    console.warn('\n⚠️  ANTHROPIC_API_KEY is not set — see setup instructions in server/index.js\n');
  }
});
