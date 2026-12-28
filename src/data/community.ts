// Replace this fallback with your full https://www.skool.com/... community URL.
export const SKOOL_COMMUNITY_URL: string = '/#skool-community-link'

export const skoolAccess = {
  review: {
    label: 'Free Skool community access',
    description: 'Apply for ongoing teardowns and checklists. No paid project required.',
  },
  audit: {
    label: 'Starter Skool resource access',
    description: 'Relevant Skool resources, including the Audit Checklist and implementation guides.',
  },
  sprint: {
    label: 'Full Skool community access',
    description: 'Templates, Q&A, and ongoing post-launch feedback and support.',
  },
  addons: {
    label: 'Optional Skool bridge',
    description: 'A website bridge page and LinkedIn-to-Skool onboarding flow, scoped to your offer.',
  },
} as const
