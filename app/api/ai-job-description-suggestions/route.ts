// app/api/ai-suggestions/route.ts
import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import { fetchEducationModulesWithDescriptions, fetchChallengesWithDescriptions } from '@/utils/supabase';

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req: NextRequest) {
  try {
    const { jobDescription } = await req.json();
    
    if (!jobDescription || typeof jobDescription !== 'string' || jobDescription.trim() === '') {
      return NextResponse.json(
        { error: 'Job description is required' },
        { status: 400 }
      );
    }

    // Fetch education modules and challenges with descriptions
    const [educationModules, challenges] = await Promise.all([
      fetchEducationModulesWithDescriptions(),
      fetchChallengesWithDescriptions(),
    ]);

    // Format the data for OpenAI
    const educationModulesFormatted = educationModules.map(module => ({
      id: module.id,
      title: `Chapter #${module.order_index}: ${module.title}`,
      description: module.ai_description || 'No description available'
    }));

    const challengesFormatted = challenges.map(challenge => ({
      id: challenge.id,
      title: `${challenge.challenges[0]?.name || 'Unknown'} (${challenge.difficulty})`,
      description: challenge.ai_description || challenge.challenges[0]?.description || 'No description available'
    }));

    // Create the prompt for OpenAI
    const prompt = `
    You are an AI assistant helping to match job requirements with educational modules and challenges.
    
    JOB DESCRIPTION:
    ${jobDescription}
    
    AVAILABLE EDUCATION MODULES:
    ${educationModulesFormatted.map(m => `ID: ${m.id} - ${m.title}\nDescription: ${m.description}`).join('\n\n')}
    
    AVAILABLE CHALLENGES:
    ${challengesFormatted.map(c => `ID: ${c.id} - ${c.title}\nDescription: ${c.description}`).join('\n\n')}
    
    Based on the job description, identify which education modules and challenges would be most relevant for this job.
    Return your response as JSON in the following format:
    {
      "educationModules": [
        { "id": "module_id", "reason": "Brief explanation of why this module is relevant" }
      ],
      "challenges": [
        { "id": "challenge_id", "reason": "Brief explanation of why this challenge is relevant" }
      ],
      "investmentThesisRequired": true/false,
      "competitionRanking": "top_50"/"top_25"/"top_10"/null
    }
    `;

    // Call OpenAI API
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: "You are a helpful assistant that analyzes job descriptions and suggests relevant educational requirements." },
        { role: "user", content: prompt }
      ],
      response_format: { type: "json_object" }
    });

    // Parse the response
    const aiSuggestions = JSON.parse(response.choices[0].message.content || '{}');

    return NextResponse.json(aiSuggestions);
  } catch (error) {
    console.error('Error in AI suggestions API:', error);
    return NextResponse.json(
      { error: 'Failed to process AI suggestions' },
      { status: 500 }
    );
  }
}