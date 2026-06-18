
import { createClientFromRequest } from 'npm:@base44/sdk@0.7.1';
import OpenAI from 'npm:openai@4.47.1';

// This function is called when the file is first loaded
const getOpenAIClient = () => {
  const apiKey = Deno.env.get("OPENAI_API_KEY");
  if (!apiKey) {
    console.error("OPENAI_API_KEY is not set.");
    return null;
  }
  return new OpenAI({ apiKey });
};

const openai = getOpenAIClient();

Deno.serve(async (req) => {
  // 1. Check for OpenAI client
  if (!openai) {
    return new Response(JSON.stringify({ error: "OpenAI client is not configured on the server." }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
  
  // 2. Authenticate user
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: { 'Content-Type': 'application/json' } });
    }

    // 3. Get input from the request
    const { topic, contentType, tone } = await req.json();
    if (!topic || !contentType || !tone) {
      return new Response(JSON.stringify({ error: "Missing required fields: topic, contentType, or tone." }), { status: 400 });
    }

    // 4. Construct the prompt for the AI
    let prompt;
    switch (contentType) {
      case 'social_post':
        prompt = `Generate a short, engaging social media post about "${topic}". The tone should be ${tone}. Include relevant hashtags.`;
        break;
      case 'email_subject':
        prompt = `Generate 5 creative and effective email subject lines for an email about "${topic}". The tone should be ${tone}.`;
        break;
      case 'blog_ideas':
        prompt = `Generate 5 blog post ideas based on the topic "${topic}". The tone should be ${tone}. For each idea, provide a catchy title and a brief 1-2 sentence description.`;
        break;
      default:
        return new Response(JSON.stringify({ error: "Invalid content type." }), { status: 400 });
    }

    // 5. Call the OpenAI API
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: "You are a world-class marketing and content creation assistant." },
        { role: "user", content: prompt }
      ],
    });

    const content = completion.choices[0].message.content;

    // 6. Return the generated content
    return new Response(JSON.stringify({ content }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Content generation error:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
});
