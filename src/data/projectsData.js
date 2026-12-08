import quizforgeDashboard from '../assets/quizforge-dashboard.png';
import quizforgeLogin from '../assets/quizforge-login.png';
import residenciaDashboard from '../assets/residencia-dashboard.png';
import residenciaLogin from '../assets/residencia-login.png';

export const CASE_STUDIES = [
  {
    id: 'quizforge',
    altSection: false,
    status: 'Featured project · In development',
    name: 'QuizForge',
    subtitle: 'AI-driven exam generation and assessment platform.',
    description:
      'A web platform designed to help teachers generate assessments from uploaded learning materials using Retrieval-Augmented Generation.',
    features: [
      'PDF and DOCX learning material uploads',
      'AI-assisted exam generation (RAG)',
      'Retrieval-Augmented Generation',
      'Teacher-generated access codes',
    ],
    builtWith: 'React, Vite, Express.js, Node.js, PostgreSQL, Neon, Groq API, RAG',
    stages: [
      {
        type: 'shot',
        src: quizforgeDashboard,
        alt: 'QuizForge editor: a PDF on the left and the question generator on the right',
        width: 1024,
        height: 467,
      },
      {
        type: 'flow',
        label: 'RAG assessment architecture',
        steps: [
          { title: 'Course upload', detail: 'PDF and DOCX parsing and chunking.' },
          { title: 'RAG context', detail: 'Grounded text embeddings.' },
          { title: 'Groq Llama-3', detail: 'JSON-validated exam items.' },
          { title: 'Code portal', detail: 'Timed entry and auto-scoring.' },
        ],
        caption: 'An end-to-end grounded question generation flow.',
      },
      {
        type: 'shot',
        src: quizforgeLogin,
        alt: 'ExamGen login screen',
        width: 1024,
        height: 468,
      },
    ],
  },
  {
    id: 'residencia',
    altSection: true,
    status: 'Project #2 · Developed',
    name: 'Residencia',
    subtitle: 'Barangay population monitoring system.',
    description:
      'An AI-capable resident and household management system designed for Barangay San Francisco, Bulusan, Sorsogon.',
    features: [
      'Resident and household management',
      'Population monitoring dashboard',
      'AI chatbot and automated report narratives',
      'Household summaries and age grouping',
    ],
    builtWith: 'Laravel, PHP, MySQL, Groq API, Chart.js, Blade',
    stages: [
      {
        type: 'shot',
        src: residenciaDashboard,
        alt: 'Residencia population dashboard with resident, voter and household counts',
        width: 1024,
        height: 467,
      },
      {
        type: 'shot',
        src: residenciaLogin,
        alt: 'Residencia sign-in screen',
        width: 1024,
        height: 467,
      },
    ],
  },
];
