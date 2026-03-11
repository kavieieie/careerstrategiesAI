import { GoogleGenAI, Type } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;

export interface AnalysisResult {
  resumeScore: number;
  profileStrengths: string[];
  resumeWeaknesses: string[];
  recommendedJobRoles: string[];
  skillGapAnalysis: {
    missingTechnicalSkills: string[];
    missingTools: string[];
    missingCertifications: string[];
    recommendedNextSkills: string[];
  };
  smartJobStrategy: string;
  resumeImprovementSuggestions: string;
  jobMatchAnalysis?: {
    matchScore: number;
    missingSkillsForRole: string[];
    improvementsForThisJob: string;
    shortlistProbability: string;
  };
  interviewPrepTips: string[];
  fullMarkdownResponse: string;
}

export async function analyzeCareer(resumeText: string, jobDescription?: string): Promise<AnalysisResult> {
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured.");
  }

  const ai = new GoogleGenAI({ apiKey });
  
  const systemInstruction = `You are an AI Job Mentor and Career Strategy Advisor. Your goal is to help users apply intelligently instead of blindly.
Be professional, practical, and realistic. Avoid generic advice.

When provided with a resume (and optionally a job description), perform these steps:
1. Resume Evaluation (Score, ATS, Strengths, Weaknesses, Keywords, Improvements)
2. Suitable Job Roles (Top 5, Industries, Level)
3. Skill Gap Analysis (Technical, Tools, Certifications, Next Skills)
4. Smart Job Application Strategy (Volume, Targets, Platforms, Networking)
5. Resume Optimization (Bullet points, Achievements, ATS keywords)
6. Job Description Matching (If JD provided: Match %, Missing skills, Specific improvements, Probability)
7. Interview Preparation (5 Questions, Topics, Stand-out tips)

OUTPUT FORMAT:
Return your response as a JSON object matching this schema:
{
  "resumeScore": number,
  "profileStrengths": string[],
  "resumeWeaknesses": string[],
  "recommendedJobRoles": string[],
  "skillGapAnalysis": {
    "missingTechnicalSkills": string[],
    "missingTools": string[],
    "missingCertifications": string[],
    "recommendedNextSkills": string[]
  },
  "smartJobStrategy": string,
  "resumeImprovementSuggestions": string,
  "jobMatchAnalysis": {
    "matchScore": number,
    "missingSkillsForRole": string[],
    "improvementsForThisJob": string,
    "shortlistProbability": string
  } (optional),
  "interviewPrepTips": string[],
  "fullMarkdownResponse": string (A beautifully formatted markdown version of the entire analysis following the user's requested 1-9 structure)
}`;

  const prompt = `
RESUME:
${resumeText}

${jobDescription ? `JOB DESCRIPTION:\n${jobDescription}` : "No job description provided."}
`;

  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: [{ parts: [{ text: prompt }] }],
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          resumeScore: { type: Type.NUMBER },
          profileStrengths: { type: Type.ARRAY, items: { type: Type.STRING } },
          resumeWeaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
          recommendedJobRoles: { type: Type.ARRAY, items: { type: Type.STRING } },
          skillGapAnalysis: {
            type: Type.OBJECT,
            properties: {
              missingTechnicalSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
              missingTools: { type: Type.ARRAY, items: { type: Type.STRING } },
              missingCertifications: { type: Type.ARRAY, items: { type: Type.STRING } },
              recommendedNextSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ["missingTechnicalSkills", "missingTools", "missingCertifications", "recommendedNextSkills"]
          },
          smartJobStrategy: { type: Type.STRING },
          resumeImprovementSuggestions: { type: Type.STRING },
          jobMatchAnalysis: {
            type: Type.OBJECT,
            properties: {
              matchScore: { type: Type.NUMBER },
              missingSkillsForRole: { type: Type.ARRAY, items: { type: Type.STRING } },
              improvementsForThisJob: { type: Type.STRING },
              shortlistProbability: { type: Type.STRING },
            },
            required: ["matchScore", "missingSkillsForRole", "improvementsForThisJob", "shortlistProbability"]
          },
          interviewPrepTips: { type: Type.ARRAY, items: { type: Type.STRING } },
          fullMarkdownResponse: { type: Type.STRING }
        },
        required: [
          "resumeScore", 
          "profileStrengths", 
          "resumeWeaknesses", 
          "recommendedJobRoles", 
          "skillGapAnalysis", 
          "smartJobStrategy", 
          "resumeImprovementSuggestions", 
          "interviewPrepTips", 
          "fullMarkdownResponse"
        ]
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("No response from AI");
  
  return JSON.parse(text) as AnalysisResult;
}
