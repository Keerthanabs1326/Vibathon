import { GoogleGenAI } from "@google/genai";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

type InterviewContext = {
  role: string;
  skills: string;
  history: ChatMessage[];
};

type ResumeProfile = {
  branch: string;
  cgpa: number;
  skills: string;
};

function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return null;
  }

  return new GoogleGenAI({ apiKey });
}

export async function generateInterviewQuestion(context: InterviewContext) {
  const ai = getAiClient();

  if (!ai) {
    return "Could you tell me more about your experience with complex system design and how you handle scalability constraints?";
  }

  const prompt = `
    You are an elite Lead Architect and Technical Interviewer at a prestigious technology firm.
    
    Context Mapping Strategy:
    1. Primary Goal: Evaluate if the candidate is a fit for the role: "${context.role}".
    2. Contextual Weighting: Use the provided resume/skills summary ("${context.skills}") as the source of truth for their background.
    3. Alignment: Identify the intersection between their skills (Resume) and the requirements of the job role (${context.role}).
    
    Rules for Interview:
    - Ask ONE focused question at a time.
    - PRIORITIZE technical depth: If their resume mentions a technology (e.g., React, Python, AWS), ask a deep-dive question about its application in the context of the ${context.role} role.
    - BEHAVIORAL INTEGRATION: Ask how they handled specific challenges mentioned in their experience.
    - If the resume is rich, skip generic "tell me about yourself" and go straight to technical validation.
    - Maintain a high-bar, professional, and slightly inquisitive persona.
    
    Conversation History:
    ${context.history.map((h) => `${h.role === "user" ? "Candidate" : "Interviewer"}: ${h.content}`).join("\n")}
    
    Current Task: Based on the resume context and conversation thread, ask the next strategic question.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });

    return response.text;
  } catch (error) {
    console.error("Gemini Interview Error:", error);
    return "Could you tell me more about your experience with complex system design and how you handle scalability constraints?";
  }
}

export async function evaluateInterview(history: ChatMessage[]) {
  const ai = getAiClient();

  if (!ai) {
    return {
      score: 75,
      feedback: "Solid performance, but more depth required in system design.",
      key_strengths: ["Communication", "Basic DS"],
      areas_to_improve: ["Scalability", "Optimization"],
    };
  }

  const prompt = `
    As an expert technical recruiter, evaluate the following interview transcript.
    
    Transcript:
    ${history.map((h) => `${h.role === "user" ? "Candidate" : "Interviewer"}: ${h.content}`).join("\n")}
    
    Provide a concise evaluation in JSON format with:
    - score: (out of 100)
    - feedback: (3-4 sentences of constructive feedback)
    - key_strengths: (list of 3)
    - areas_to_improve: (list of 3)
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });

    const text = response.text;
    const jsonMatch = text.match(/\{[\s\S]*\}/);

    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }

    return {
      score: 75,
      feedback: "Solid performance, but more depth required in system design.",
      key_strengths: ["Communication", "Basic DS"],
      areas_to_improve: ["Scalability", "Optimization"],
    };
  } catch (error) {
    console.error("Evaluation Error:", error);
    return {
      score: 75,
      feedback: "Solid performance, but more depth required in system design.",
      key_strengths: ["Communication", "Basic DS"],
      areas_to_improve: ["Scalability", "Optimization"],
    };
  }
}

export async function auditResume(profile: ResumeProfile) {
  const ai = getAiClient();

  if (!ai) {
    return [
      "Improve your technical skills by working on real-world projects.",
      "Maintain a high CGPA to clear more company eligibility criteria.",
      "Connect with alumni from your branch who are working in top firms.",
    ];
  }

  const prompt = `
    As an expert technical recruiter, audit the following student profile for a campus placement platform.
    
    Student details:
    - Branch: ${profile.branch} (e.g. CSE, ECE)
    - CGPA: ${profile.cgpa}/10
    - Skills: ${profile.skills}
    
    Provide exactly 3 actionable, highly specific tips to improve their chances of getting hired by top tech companies.
    Limit each tip to 15 words maximum.
    Return the response as a JSON array of strings.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Gemini Audit Error:", error);
    return [
      "Improve your technical skills by working on real-world projects.",
      "Maintain a high CGPA to clear more company eligibility criteria.",
      "Connect with alumni from your branch who are working in top firms.",
    ];
  }
}
