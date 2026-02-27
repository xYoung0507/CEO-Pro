export interface Experience {
    id: string;
    title: string;
    company: string;
    startDate: string;
    endDate: string;
    description: string;
    tags: string[];
    highlights: Highlight[];
}

export interface Highlight {
    id: string;
    text: string;
    starResponse?: string; // Situation, Task, Action, Result formatted response
}

export interface JobDescription {
    id: string;
    title: string;
    company: string;
    content: string; // Raw JD text
    analyzedRequirements?: string[];
}

export interface InterviewPrep {
    id: string;
    company: string;
    role: string;
    jd: string;
    generatedReport?: string;
    status: 'pending' | 'completed';
    createdAt: string;
}

export interface Question {
    id: string;
    question: string;
    suggestedAnswer?: string;
    userNotes?: string;
    linkedExperienceId?: string;
}

export interface InterviewReview {
    id: string;
    company: string;
    role: string;
    content: string | File; // The raw audio file or drafted text notes
    timeline?: InterviewReviewTimelineItem[];
    status: 'pending' | 'completed';
    createdAt: string;
}

export interface InterviewReviewTimelineItem {
    id: string;
    question: string;
    userAnswer: string;
    evaluated?: boolean; // True if the AI has evaluated this specific answer
}

export interface UserProfile {
    userName: string;
    userAvatar: string;
    aiCoachName: string;
    aiCoachAvatar: string;
    targetRole?: string;
    onboardingStatus: 'new' | 'completed';
}

export interface JobApplication {
    id: string;
    company: string;
    role: string;
    title?: string;
    updatedAt: string;
    tailoredResume?: string;
    contentHtml?: string;
}

export interface AnalysisResult {
    overallScore: number;
    dimensions: {
        keywordMatch: number;
        starStructure: number;
        dataQuantification: number;
    };
    criticalMissing: string[];
    strengths: string[];
    extractedExperiences: { title: string; duration: string }[];
}

export type ActiveView =
    | { type: 'welcome' }
    | { type: 'resumes' }
    | { type: 'deep_dive' }
    | { type: 'vault' }
    | { type: 'analysis_loading' }
    | { type: 'analysis_report'; data: AnalysisResult; filePayload: { file: File, targetRole: string, jobDescription: string } }
    | { type: 'application'; appId: string }
    | { type: 'interview_prep'; prepId: string }
    | { type: 'interview_review'; reviewId: string };
