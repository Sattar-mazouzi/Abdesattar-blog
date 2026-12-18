import { ProfileData } from '../types/content';
import { EDITORIAL_ASSETS } from './assets';
import { resolveAboutImage } from './contentImages';
import { parseFrontmatter } from '../utils/frontmatter';
import { sanitizeHref } from '../utils/security';

const aboutModules = import.meta.glob<string>('../../content/about/about.md', {
  eager: true,
  query: '?raw',
  import: 'default'
});

const rawAboutMarkdown = Object.values(aboutModules)[0] ?? '';
const parsedAbout = parseFrontmatter(rawAboutMarkdown);
const aboutData = parsedAbout.data;

function readString(key: string, fallback: string): string {
  const val = aboutData[key];
  return typeof val === 'string' && val.trim() ? val.trim() : fallback;
}

function readStringArray(key: string, fallback: string[]): string[] {
  const val = aboutData[key];
  if (Array.isArray(val) && val.length > 0) {
    return val.map((item) => String(item).trim()).filter(Boolean);
  }
  return fallback;
}

const defaultBioParagraphs = [
  'I am an Embedded Systems Engineer and researcher holding a PhD in Embedded Electronics (2021–2026), with a doctoral focus on energy optimization strategies for fuel-cell and parallel hybrid electric vehicles using Fuzzy Logic, Particle Swarm Optimization, and Genetic Algorithms.',
  'My engineering work bridges theoretical optimal control and resource-constrained hardware: from modeling vehicle powertrains in MATLAB/Simulink, Stateflow, and Simscape and validating Energy Management Systems in real time on dSPACE SCALEXIO at the University of Sussex SVecLab facility, down to bare-metal C/C++, FreeRTOS, and Zephyr RTOS firmware on STM32, ESP32, and ARM Cortex-M targets.',
  'This publication collects engineering essays, step-by-step embedded tutorials, and research dispatches designed to share practical, reproducible architectures across embedded intelligence, control systems, and sustainable mobility.'
];

const aboutMarkdown = parsedAbout.content || defaultBioParagraphs.join('\n\n');
const cvPathCandidate = readString('cvPath', './assets/aistudio/CV_8ba876cf.pdf');
const safeCvPath = sanitizeHref(cvPathCandidate) !== '#'
  ? sanitizeHref(cvPathCandidate)
  : './assets/aistudio/CV_8ba876cf.pdf';

export const PROFILE: ProfileData = {
  name: readString('name', 'Abdesattar Mazouzi'),
  publicationName: readString('publicationName', 'Abdesattar Mazouzi'),
  role: readString('role', 'Researcher & Embedded Systems Engineer · PhD'),
  location: readString('location', 'Algeria & United Kingdom'),
  email: readString('email', 'sattarmazouzi@outlook.com'),
  phone: readString('phone', '+213 798 676 463'),
  cvPath: safeCvPath,
  portraitImage: resolveAboutImage(
    typeof aboutData.portraitImage === 'string' ? aboutData.portraitImage : undefined,
    EDITORIAL_ASSETS.authorPortrait
  ),
  heroImage: resolveAboutImage(
    typeof aboutData.heroImage === 'string' ? aboutData.heroImage : undefined,
    EDITORIAL_ASSETS.heroStudio
  ),
  aboutHeadline: readString(
    'aboutHeadline',
    'Advancing sustainable energy through embedded intelligence and R&D'
  ),
  tagline: readString(
    'tagline',
    'Embedded intelligence, real-time control, and energy optimization.'
  ),
  heroSummary: readString(
    'heroSummary',
    'PhD in Embedded Electronics specializing in Energy Management Systems for hybrid electric vehicles, FreeRTOS and Zephyr firmware, mathematical optimization, and Edge AI.'
  ),
  shortBio: readString(
    'shortBio',
    'I publish technical articles, hands-on embedded systems tutorials, and research notes on fuel-cell hybrid powertrain optimization, real-time RTOS firmware, and hardware-in-the-loop simulation.'
  ),
  fullBio: aboutMarkdown
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean),
  aboutMarkdown,
  interests: readStringArray('interests', [
    'Embedded Systems',
    'Energy Management Systems (EMS)',
    'Internet of Things (IoT)',
    'Edge AI',
    'Control Systems',
    'Machine Learning (ML)',
    'Mathematical Optimization',
    'Research & Development (R&D)'
  ]),
  languages: readStringArray('languages', [
    'Arabic (Native)',
    'English (Advanced – B2 Certified)',
    'French (Beginner)'
  ]),
  expertise: [
    {
      title: 'Energy Management & Optimal Control',
      description:
        'Fuzzy Logic controllers, BSFC efficiency mapping, multi-objective cost design, and metaheuristic tuning via PSO, Genetic Algorithms, and Gurobi MILP.',
      topics: ['Fuzzy Logic', 'PSO & GA', 'dSPACE SCALEXIO']
    },
    {
      title: 'Embedded Firmware & Real-Time OS',
      description:
        'Deterministic C/C++ firmware, multi-threaded scheduling in FreeRTOS and Zephyr RTOS, hardware-software integration, and KiCad PCB design.',
      topics: ['STM32 & ESP32', 'Zephyr & FreeRTOS', 'CAN / SPI / I2C']
    },
    {
      title: 'Edge AI & System Modeling',
      description:
        'High-fidelity Simulink, Stateflow, and Simscape plant modeling, MATLAB Coder deployment, Python ML pipelines, and vision/sensor fusion on edge SBCs.',
      topics: ['MATLAB Coder', 'Edge AI', 'Python & PyQt5']
    }
  ],
  experience: [
    {
      period: 'May 2025 — Aug 2025',
      role: 'Visiting Researcher',
      organization: 'University of Sussex (SVecLab)',
      location: 'Brighton, United Kingdom',
      summary:
        'Developed and validated an Energy Management System (EMS) algorithm for hybrid electric vehicles on the dSPACE SCALEXIO real-time simulation platform. Designed a Fuzzy Logic-based EMS using the dSPACE ASM model and constructed a real-time BSFC map to benchmark competing control strategies.'
    },
    {
      period: 'Jul 2023 — Oct 2023',
      role: 'Solid Control Operator',
      organization: 'AVA (a Newpark Company)',
      location: 'Ouargla, Algeria',
      summary:
        'Operated and maintained electrical and mechanical equipment on a drilling rig, including electric pumps, centrifugal machinery, and industrial control panels. Diagnosed field malfunctions and delivered daily operational diagnostics.'
    }
  ],
  education: [
    {
      period: '2021 — 2026',
      degree: 'PhD in Embedded Electronics',
      institution: 'Ziane Achour University',
      location: 'Djelfa, Algeria',
      notes:
        'Thesis: Energy optimization strategies for fuel-cell hybrid electric vehicles using Fuzzy Logic.'
    },
    {
      period: '2018 — 2020',
      degree: 'M.Sc. in Embedded Systems',
      institution: 'Kasdi Merbah University',
      location: 'Ouargla, Algeria',
      notes: 'Graduated 1st in class with Highest Honours.'
    },
    {
      period: '2015 — 2018',
      degree: 'B.Sc. in Electronics',
      institution: 'Kasdi Merbah University',
      location: 'Ouargla, Algeria'
    }
  ],
  publications: [
    {
      kind: 'Journal Article',
      year: '2025',
      title:
        'Particle Swarm Optimization of Fuzzy Logic-Based Energy Management System for Enhanced Efficiency in Fuel Cell Hybrid Electric Vehicles',
      venue: 'Sustainable Computing: Informatics and Systems',
      authors: 'Mazouzi A. et al.',
      doi: '10.1016/j.suscom.2025.101239',
      url: 'https://doi.org/10.1016/j.suscom.2025.101239'
    },
    {
      kind: 'Journal Article',
      year: '2024',
      title:
        'Comprehensive Optimization of Fuzzy Logic-Based Energy Management System for Fuel-Cell Hybrid Electric Vehicle Using Genetic Algorithm',
      venue: 'International Journal of Hydrogen Energy',
      authors: 'Mazouzi A. et al.',
      doi: '10.1016/j.ijhydene.2024.07.237',
      url: 'https://doi.org/10.1016/j.ijhydene.2024.07.237'
    },
    {
      kind: 'Conference Paper',
      year: '2025',
      title:
        'Improved Efficiency of the Fuel Cell Vehicle Energy Management System: A Multi-Phase Optimization Approach',
      venue: 'ICAAID 2025',
      doi: '10.1109/ICAAID68975.2025.11358166',
      url: 'https://doi.org/10.1109/ICAAID68975.2025.11358166'
    },
    {
      kind: 'Conference Paper',
      year: '2025',
      title:
        'Enhancing Energy Management in Parallel HEVs Through Fuzzy Logic Optimization: A Simulation-Based Approach',
      venue: 'ICAAID 2025',
      doi: '10.1109/ICAAID68975.2025.11358210',
      url: 'https://doi.org/10.1109/ICAAID68975.2025.11358210'
    },
    {
      kind: 'Conference Paper',
      year: '2023',
      title:
        'Design of Fuzzy Logic Based Energy Management System for Fuel Cell/Battery Hybrid Electric Vehicle',
      venue: 'ICRSEtoSET 2023',
      doi: '10.1109/ICRSEtoSET56772.2023.10525354',
      url: 'https://doi.org/10.1109/ICRSEtoSET56772.2023.10525354'
    }
  ],
  projects: [
    {
      name: 'Tuneable-Fuzzy-Logic',
      year: '2025',
      stack: ['MATLAB', 'FIS', 'PSO / GA'],
      description:
        'Open-source MATLAB library for automated tuning of Fuzzy Inference System (FIS) membership functions and rule bases using metaheuristic optimization.',
      url: 'https://github.com/Sattar-mazouzi/Tuneable-Fuzzy-Logic',
      metrics: 'Open-Source MATLAB Toolbox'
    },
    {
      name: 'Raspberry-Pi-object-colour-tracker',
      year: '2020',
      stack: ['Python', 'Raspberry Pi', 'OpenCV'],
      description:
        'Master’s graduation project implementing real-time colour object detection and closed-loop camera tracking on embedded Linux hardware.',
      url: 'https://github.com/Sattar-mazouzi/Raspberry-Pi-based-object-colour-tracker',
      metrics: 'M.Sc. Honours Project'
    },
    {
      name: 'Automatic-Cargo-Handler-Project',
      year: '2019',
      stack: ['MATLAB', 'Embedded Control', 'Vision'],
      description:
        'Autonomous cargo sorting robot combining image-processing classification pipelines in MATLAB with microcontroller actuation.',
      url: 'https://github.com/Sattar-mazouzi/Automatic-Cargo-Handler-Project',
      metrics: 'Autonomous Robotics'
    },
    {
      name: 'Home-Automation-System',
      year: '2018',
      stack: ['Microcontrollers', 'C', 'Electronics'],
      description:
        'Bachelor’s graduation project designing and implementing a microcontroller-driven home automation node with remote telemetry and relay control.',
      url: 'https://github.com/Sattar-mazouzi',
      metrics: 'B.Sc. Graduation Project'
    }
  ],
  skillGroups: [
    {
      category: 'Embedded Software & RTOS',
      items: [
        'C',
        'C++',
        'FreeRTOS',
        'Zephyr RTOS',
        'Embedded Linux',
        'CMake & Make',
        'Git / GitHub',
        'CI/CD Pipelines'
      ]
    },
    {
      category: 'Microcontrollers & Electronics',
      items: [
        'ARM Cortex-M',
        'STM32',
        'ESP32 (ESP-IDF)',
        'AVR',
        'KiCad PCB Design',
        'Circuit Design',
        'CAN Bus',
        'SPI / I2C / I2S / UART'
      ]
    },
    {
      category: 'Modeling, Control & Optimization',
      items: [
        'MATLAB / Simulink',
        'Stateflow & Simscape',
        'MATLAB Coder',
        'dSPACE SCALEXIO / ASM',
        'Particle Swarm Optimization (PSO)',
        'Genetic Algorithm (GA)',
        'Gurobi MILP'
      ]
    },
    {
      category: 'Python, Edge AI & Tooling',
      items: [
        'Python OOP',
        'Machine Learning',
        'Edge AI',
        'PyQt5',
        'Data Visualization',
        'LaTeX',
        'Obsidian & Zotero',
        'Markdown'
      ]
    }
  ],
  certifications: [
    {
      title: 'Zephyr RTOS Fundamentals',
      issuer: 'Iomico',
      year: '2026',
      details: 'Zephyr kernel internals, device drivers, Devicetree, and embedded application architecture.'
    },
    {
      title: 'Gurobi Optimization 101 & 202',
      issuer: 'Gurobi Optimization',
      year: '2024',
      details: 'Mixed-integer linear programming and multi-objective formulation using Gurobi Optimizer.'
    },
    {
      title: 'MATLAB & Simulink Engineering Suite',
      issuer: 'MathWorks',
      year: '2021 — 2026',
      details: 'Simulink, Simscape, Stateflow, Optimization, and MATLAB Coder Onramp certifications.'
    },
    {
      title: 'Embedded C/C++ & Object-Oriented Design',
      issuer: 'LinkedIn Learning & Educative',
      year: '2023',
      details: 'C Programming for Embedded Applications and Object-Oriented Programming in C++.'
    },
    {
      title: 'AWS Machine Learning Foundations',
      issuer: 'Udacity',
      year: '2021',
      details: 'Deep learning fundamentals, reinforcement learning, and cloud ML workflows.'
    },
    {
      title: 'English Proficiency (B2 Certified)',
      issuer: 'CEIL, Ziane Achour University',
      year: '2024',
      details: 'Certified B2 academic and technical English proficiency.'
    }
  ],
  socials: [
    {
      label: 'GitHub',
      href: 'https://github.com/Sattar-mazouzi',
      handle: 'github.com/Sattar-mazouzi'
    },
    {
      label: 'LinkedIn',
      href: 'https://linkedin.com/in/abdesattar-mazouzi6',
      handle: 'linkedin.com/in/abdesattar-mazouzi6'
    },
    {
      label: 'Portfolio',
      href: 'https://portfolio.abdesattarmazouzi.workers.dev',
      handle: 'portfolio.abdesattarmazouzi.workers.dev'
    },
    {
      label: 'Email',
      href: 'mailto:sattarmazouzi@outlook.com',
      handle: 'sattarmazouzi@outlook.com'
    }
  ]
};
