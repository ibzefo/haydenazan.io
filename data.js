// Factual portfolio content transcribed from the résumé provided by Hayden.
// Personal interests and writing can be added here once supplied.
export const data = {
  person: {
    name: 'Hayden Azan',
    firstName: 'Hayden',
    email: 'hayden.azan@gmail.com',
    linkedin: 'https://www.linkedin.com/in/haydenaa/',
    intro: 'I’m Hayden, a Management Engineering student at Waterloo. I turn customer conversations into thoughtful products, with experience at Microsoft and BitGo.',
    plainIntro: 'Management Engineering student at Waterloo, with product experience at Microsoft and BitGo. I work on customer research, data analysis, and software prototypes.',
    education: 'BASc, Management Engineering · University of Waterloo · 2023–2028',
  },
  projects: [
    {
      id: 'tradeproof',
      title: 'TradeProof',
      kicker: 'Training and jobs for skilled workers',
      description: 'Helping skilled workers train, demonstrate their abilities, and connect with jobs.',
      tags: ['Customer research', 'AI', 'Prototyping'],
      technicalSummary: 'Built a platform with OpenAI Codex to train and evaluate skilled workers and connect them with jobs.',
      stack: ['OpenAI Codex'],
      result: '3 paying customers at $50 each and 8 customer interviews in 48 hours.',
      award: 'TreeHacks · YC Track Winner',
      summary: 'Built at TreeHacks at Stanford, TradeProof is a platform to train, evaluate, and connect blue collar workers with jobs using OpenAI’s Codex.',
      outcomes: [
        ['YC Track Winner', 'At TreeHacks, a hackathon with 1,100 competitors.'],
        ['3 paying customers', 'At $50 per customer, within 48 hours.'],
        ['8 customer interviews', 'Gathered feedback during the same 48-hour build.'],
      ],
      reflection: 'A project that brought customer discovery, rapid building, and early commercial validation into the same weekend.',
      tools: ['OpenAI Codex', 'Customer interviews', 'Rapid prototyping'],
    },
    {
      id: 'traint',
      title: 'traint',
      kicker: 'AI training for customer service teams',
      description: 'An AI training game that helps customer service teams build confidence through practice.',
      tags: ['Conversational AI', 'Learning', 'Prototyping'],
      technicalSummary: 'Integrated Genesys, Voiceflow, and Groq APIs to automate customer service training and management.',
      stack: ['Genesys API', 'Voiceflow API', 'Groq API'],
      result: '1st place at Hack the North, among 840 competitors.',
      award: 'Hack the North · 1st Place',
      summary: 'An automated AI training game for customer service teams, built with Genesys, Voiceflow, and Groq APIs to support training and management.',
      outcomes: [
        ['1st place', 'At Hack the North, a hackathon with 840 competitors.'],
        ['Three API integrations', 'Connected Genesys, Voiceflow, and Groq to power the experience.'],
      ],
      reflection: 'Exploring how conversational AI can make customer service training more practical and interactive.',
      tools: ['Genesys', 'Voiceflow', 'Groq'],
    },
  ],
  experience: [
    {
      company: 'BitGo', role: 'Product Manager Intern', period: 'May – Aug 2026', location: 'Toronto, ON',
      shortDescription: 'Led a referral feature into development and secured $100K+ in funding. Prototyped referral flows in Figma and analyzed 100+ customer conversations for an estate planning feature.',
      tools: ['Figma', 'Enterpret', 'Customer research'],
      description: 'Led a referral feature from concept into development, securing $100K+ in funding and aligning design, marketing, and engineering. Analyzed 100+ customer conversations to build the case for estate planning.',
    },
    {
      company: 'Microsoft', role: 'Product Manager', period: 'Dec 2025 – Apr 2026', location: 'Redmond, WA',
      shortDescription: 'Defined product metrics using SQL, R, and Tableau for 1,000+ stakeholders. Led a reporting tool that saved account managers 7+ hours per account.',
      tools: ['SQL', 'R', 'Tableau'],
      description: 'Used 50+ customer interviews to secure support for a new Copilot feature. Led a reporting tool that saved account managers 7+ hours per account.',
    },
    {
      company: 'Microsoft', role: 'Product Marketing Manager Intern', period: 'Jan – Dec 2025', location: 'Toronto, ON',
      shortDescription: 'Built a customer adoption program that generated $60M+ in new pipeline. Tested an AI reporting agent and estimated savings of 138+ hours per user annually.',
      tools: ['A/B testing', 'Customer research', 'AI agents'],
      description: 'Built an executive adoption program that drove $60M+ in new pipeline and a 96% recommendation rate. Synthesized feedback from 150+ customers to inform Copilot positioning.',
    },
    {
      company: 'Jobby Inc.', role: 'Digital Strategy Consultant Intern', period: 'Mar – Sep 2024', location: 'Toronto, ON',
      shortDescription: 'Implemented HubSpot systems that reduced annual costs by $90K. Built an Excel tool to track product metrics using Looker and Zapier.',
      tools: ['HubSpot', 'Power BI', 'Excel', 'Looker', 'Zapier'],
      description: 'Implemented systems that reduced annual costs by $90K and used funnel analysis to refine go-to-market strategy, increasing clients by 25%.',
    },
  ],
  skills: [
    { title: 'Technical', items: ['SQL', 'Python', 'R', 'Java', 'HTML', 'Tableau', 'Power BI', 'Looker'] },
    { title: 'Product', items: ['Customer interviews', 'Prototyping', 'Product metrics', 'A/B testing', 'Feature planning'] },
    { title: 'Tools', items: ['Figma', 'Codex', 'GitHub', 'Jira', 'Confluence', 'HubSpot', 'Zapier'] },
  ],
  communities: ['UW Data Science Club Executive', 'UW Velocity Incubator', 'Consulting Club', 'Product Club'],
};
