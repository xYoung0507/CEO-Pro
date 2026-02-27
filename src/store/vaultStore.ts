import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { Experience, JobDescription, InterviewPrep, InterviewReview, UserProfile, JobApplication } from '../types'

interface VaultState {
    profile: UserProfile;
    experiences: Experience[];
    jds: JobDescription[];
    preps: InterviewPrep[];
    reviews: InterviewReview[];
    applications: JobApplication[];

    // Actions
    updateProfile: (profile: Partial<UserProfile>) => void;
    addExperience: (exp: Experience) => void;
    updateExperience: (id: string, exp: Partial<Experience>) => void;
    addJD: (jd: JobDescription) => void;
    addPrep: (prep: InterviewPrep) => void;
    updatePrep: (id: string, updates: Partial<InterviewPrep>) => void;
    addReview: (review: InterviewReview) => void;
    updateReview: (id: string, updates: Partial<InterviewReview>) => void;
    addApplication: (app: JobApplication) => void;
    updateApplication: (id: string, updates: Partial<JobApplication>) => void;
    updateApplicationRole: (oldRole: string, newRole: string) => void;
    deleteApplication: (id: string) => void;
    setApplications: (apps: JobApplication[]) => void;
    clearVault: () => void;
}

const defaultProfile: UserProfile = {
    userName: '',
    userAvatar: '🧑‍💻',
    aiCoachName: 'AI Coach (资深HR)',
    aiCoachAvatar: '🤖',
    targetRole: '',
    onboardingStatus: 'new'
}

export const useVaultStore = create<VaultState>()(
    persist(
        (set) => ({
            profile: defaultProfile,
            experiences: [],
            jds: [],
            preps: [],
            reviews: [],
            applications: [
                { id: '1', company: '字节跳动', role: '产品运营', updatedAt: new Date().toISOString() },
                { id: '2', company: '腾讯', role: '用户运营', updatedAt: new Date().toISOString() }
            ],

            updateProfile: (updates) => set((state) => ({
                profile: { ...state.profile, ...updates }
            })),

            addExperience: (exp) => set((state) => ({
                experiences: [...state.experiences, exp]
            })),

            updateExperience: (id, updates) => set((state) => ({
                experiences: state.experiences.map(e => e.id === id ? { ...e, ...updates } : e)
            })),

            addJD: (jd) => set((state) => ({
                jds: [...state.jds, jd]
            })),

            addPrep: (prep) => set((state) => ({
                preps: [...state.preps, prep]
            })),

            updatePrep: (id, updates) => set((state) => ({
                preps: state.preps.map(p => p.id === id ? { ...p, ...updates } : p)
            })),

            addReview: (review) => set((state) => ({
                reviews: [...state.reviews, review]
            })),

            updateReview: (id, updates) => set((state) => ({
                reviews: state.reviews.map(r => r.id === id ? { ...r, ...updates } : r)
            })),

            addApplication: (app) => set((state) => ({
                applications: [...state.applications, app]
            })),

            updateApplication: (id, updates) => set((state) => ({
                applications: state.applications.map(a => a.id === id ? { ...a, ...updates } : a)
            })),

            updateApplicationRole: (oldRole, newRole) => set((state) => ({
                applications: state.applications.map(a => a.role === oldRole ? { ...a, role: newRole } : a)
            })),

            deleteApplication: (id) => set((state) => ({
                applications: state.applications.filter(a => a.id !== id)
            })),

            setApplications: (apps) => set({ applications: apps }),

            clearVault: () => set({ profile: defaultProfile, experiences: [], jds: [], preps: [], reviews: [], applications: [] })
        }),
        {
            name: 'ceo-pro-vault-storage', // Key for localStorage
        }
    )
)
