import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import { fetchEducationModulesWithDescriptions, fetchChallengesWithDescriptions } from '@/utils/supabase';

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

console.log('[AI API] ENV KEY:', process.env.OPENAI_API_KEY?.slice(0, 8));

export async function POST(req: NextRequest) {
  try {
    console.log('[AI API] Received POST request');
    
    // Check OpenAI API key first
    if (!process.env.OPENAI_API_KEY) {
      console.error('[AI API] ❌ OpenAI API key not found in environment');
      return NextResponse.json(
        { error: 'OpenAI API key not configured' },
        { status: 500 }
      );
    } else {
      console.log('[AI API] ✅ OpenAI API key found:', process.env.OPENAI_API_KEY.slice(0, 8) + '...');
    }
    
    const body = await req.json();
    const { jobDescription } = body;
    
    console.log('[AI API] Request body:', { 
      hasJobDescription: !!jobDescription,
      jobDescriptionLength: jobDescription?.length || 0,
      jobDescriptionType: typeof jobDescription,
      bodyKeys: Object.keys(body)
    });
    
    if (!jobDescription || typeof jobDescription !== 'string' || jobDescription.trim() === '') {
      console.log('[AI API] ❌ Missing or invalid jobDescription');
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
    console.log('[AI API] Fetched educationModules:', educationModules.length);
    console.log('[AI API] Fetched challenges:', challenges.length);

    // Format the data for OpenAI
    const educationModulesFormatted = educationModules.map((module: any) => ({
      id: module.id,
      title: `Chapter #${module.order_index}: ${module.title}`,
      description: module.ai_description || 'No description available'
    }));

    const challengesFormatted = challenges.map((challenge: any) => ({
      id: challenge.id,
      title: `${challenge.title || 'Unknown'} (${challenge.difficulty})`,
      description: challenge.description || 'No description available'
    }));

    // Create the prompt for OpenAI
    const prompt = `
    You are an AI assistant helping to match job requirements with educational modules and challenges.
    
    JOB DESCRIPTION:
    ${jobDescription}
    
    AVAILABLE EDUCATION MODULES:
    ${educationModulesFormatted.map((m: any) => `ID: ${m.id} - ${m.title}\nDescription: ${m.description}`).join('\n\n')}
    
    AVAILABLE CHALLENGES:
    ${challengesFormatted.map((c: any) => `ID: ${c.id} - ${c.title}\nDescription: ${c.description}`).join('\n\n')}
    
    Based on the job description, identify which education modules and challenges would be most relevant for this job.
    
    IMPORTANT: You must suggest at least 1-3 education modules AND at least 1-3 challenges that are most relevant to the job description.
    
    Return your response as JSON in the following format:
    {
      "educationModules": [
        { "id": "module_id", "reason": "Brief explanation of why this module is relevant" }
      ],
      "challenges": [
        { "id": "challenge_id", "reason": "Brief explanation of why this challenge is relevant" }
      ],
      "message": "Brief overall explanation of your recommendations"
    }
  `;

    console.log('[AI API] Sending prompt to OpenAI...');
    // Call OpenAI API
    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        { role: "system", content: "You are a helpful assistant that analyzes job descriptions and suggests relevant educational requirements." },
        { role: "user", content: prompt }
      ],
      response_format: { type: "json_object" }
    });
    console.log('[AI API] OpenAI response:', response);

    // Parse the response
    let aiSuggestions = {};
    try {
      aiSuggestions = JSON.parse(response.choices[0].message.content || '{}');
      console.log('[AI API] Parsed AI suggestions:', aiSuggestions);
    } catch (parseError) {
      console.error('[AI API] Error parsing OpenAI response:', parseError, response.choices[0].message.content);
      return NextResponse.json(
        { error: 'Failed to parse AI suggestions', raw: response.choices[0].message.content },
        { status: 500 }
      );
    }

    return NextResponse.json(aiSuggestions);
  } catch (error) {
    console.error('[AI API] Error in AI suggestions API:', error);
    return NextResponse.json(
      { error: 'Failed to process AI suggestions', details: (error as any)?.message },
      { status: 500 }
    );
  }
}