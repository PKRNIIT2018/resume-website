export interface SkillCategory {
    category: string;
    items: string[];
}

export interface AchievementGroup {
    title: string;
    items: string[];
}

export type Achievement = string | AchievementGroup;

export interface Experience {
    company: string;
    location: string;
    role: string;
    period: string;
    achievements: Achievement[];
}

export interface Education {
    degree: string;
    institution: string;
    year: string;
}

export interface Language {
    language: string;
    level: string;
}

export interface Project {
    id: number;
    title: string;
    role: string;
    description: string;
    icon: string;
    gradient: string;
    tags: string[];
    featured: boolean;
    category: string;
    metric: string;
    link?: string;
}

export interface ResumeData {
    targetRole: string;
    personalInfo: {
        name: string;
        title: string;
        location: string;
        email: string;
        linkedin: string;
        website: string;
        workAuthorization: string;
        noticePeriod: string;
        availability: string;
    };
    hero: {
        highlightLine: string;
        description: string;
    };
    executiveSummary: string;
    coreCompetencies: string[];
    skills: SkillCategory[];
    experience: Experience[];
    education: Education[];
    certifications: string[];
    languages: Language[];
    keywords: string[];
    projects: Project[];
}

export const resumeData: ResumeData = {
    targetRole: "Senior Technical Business Analyst | Product Owner",

    personalInfo: {
        name: "Prasanth Kunnumal Ramesh",
        title: "Senior Technical Business Analyst | Product Owner | PMP®",
        location: "Bratislava, Slovakia",
        email: "prasanth.k.ramesh@gmail.com",
        linkedin: "linkedin.com/in/prasanthkr",
        website: "https://resume-prasanthkr.vercel.app",
        workAuthorization: "Permanent resident in Slovakia; authorized to work without employer sponsorship",
        noticePeriod: "2 Months (Negotiable)",
        availability: "Open to Senior Technical BA, Senior BA, Product Owner, and IT Project Manager roles (Bratislava, hybrid, or remote)"
    },

    hero: {
        highlightLine: "20+ Years in Enterprise IT Delivery and Business Analysis",
        description: "I translate complex business requirements into practical, technically feasible enterprise solutions—bridging stakeholders, product teams, architects, and engineers across API integrations, financial workflows, and Agile delivery.",
    },

    executiveSummary:
        "IT professional with 20+ years of international experience across enterprise software delivery, technical business analysis, project management, product ownership, and technical consulting. At IBM, experience spans enterprise invoicing and financial application workflows, cross-system integrations, API requirements, backlog management, acceptance criteria, user acceptance testing (UAT), and production support coordination. Earlier in my career, managed enterprise document management projects, coordinated cross-functional teams of 30+ people, and held technical training and leadership roles internationally. PMP®-certified, combining structured project delivery with Agile ways of working and practical AI-assisted analysis under human review and security controls.",

    coreCompetencies: [
        "Requirements Engineering",
        "Technical Business Analysis",
        "Product Ownership & Backlog Management",
        "Enterprise Applications & Systems Integration",
        "API Requirements & Data Mapping",
        "Agile Scrum & Kanban",
        "User Stories & Acceptance Criteria",
        "UAT & Production Support Coordination",
        "Stakeholder Management",
        "Financial & Invoicing Workflows",
        "AI-Assisted Analysis & Process Improvement"
    ],

    skills: [
        {
            category: "AI-Assisted Analysis & Automation",
            items: [
                "IBM BOB",
                "IBM watsonx Code Assistant",
                "NotebookLM (Research & Synthesis)",
                "Perplexity",
                "Google Gemini",
                "Claude",
                "Codex",
                "Microsoft Copilot",
                "Ollama (Local LLMs)",
                "Agentic AI Workflows (AntiGravity)",
                "Prompt Engineering"
            ]
        },
        {
            category: "Business Analysis & Product Delivery",
            items: [
                "Requirements Engineering",
                "Technical Business Analysis",
                "Product Ownership",
                "Agile Methodologies (Scrum & Kanban)",
                "Stakeholder Management",
                "Backlog Grooming & Sprint Planning",
                "User Stories & Acceptance Criteria",
                "UAT & Production Support Coordination",
                "Data Mapping & Process Analysis",
                "Jira & Confluence",
                "Software Development Life Cycle (SDLC)",
                "Enterprise Architecture"
            ]
        },
        {
            category: "Technical & Enterprise Systems",
            items: [
                "API & Cross-System Integrations",
                "JSON, CSV & Flat-File Data Analysis",
                "Python (Pandas, Jupyter)",
                "SQL Server / PostgreSQL",
                "C# .NET / ASP.NET / ADO.NET",
                "IBM Cloud",
                "Arcmate Enterprise & EziFlow / Tarasol",
                "Vulnerability Management",
                "Git & Technical Documentation"
            ]
        }
    ],

    experience: [
        {
            company: "IBM",
            location: "Bratislava, Slovakia",
            role: "Senior Technical Business Analyst",
            period: "04/2019 – Present",
            achievements: [
                "Facilitated daily Scrum ceremonies, sprint planning, reviews, and retrospectives while managing complex product backlogs across global IBM business units.",
                "Collaborated with global stakeholders to map invoice data enrichment workflows, translating complex business needs into Jira technical specifications and developer-ready user stories.",
                "Liaised with application owners worldwide to standardize data processing, extraction, and loading procedures across the IBM ecosystem.",
                "Analyzed large datasets in JSON, CSV, and flat-file formats to validate processing logic against business objectives and support monthly and quarterly stakeholder insights.",
                "Supported release quality through acceptance criteria, user acceptance testing (UAT), production support coordination, and application/infrastructure vulnerability assessments.",
                {
                    title: "AI-Enhanced Productivity:",
                    items: [
                        "Leveraged IBM BOB and IBM watsonx Code Assistant to analyze legacy system logic and support the translation of code into clear business requirements alongside SME review.",
                        "Utilized NotebookLM to synthesize public technical standards and industry whitepapers into structured reference material.",
                        "Applied Perplexity and Google Gemini for research into global data trends and public compliance frameworks.",
                        "Explored agentic workflows and AI-assisted documentation with human review, confidentiality safeguards, and measurable business value."
                    ]
                }
            ]
        },

        {
            company: "New Vision Systems (NVSSoft)",
            location: "Riyadh, Saudi Arabia",
            role: "Account Project Manager / Team Lead",
            period: "06/2013 – 05/2018",
            achievements: [
                "Directed and developed cross-functional teams of 30+ members across development, QA, and support for enterprise Document Management Systems (DMS).",
                "Orchestrated end-to-end project lifecycles—encompassing strategic planning, resource allocation, KPI monitoring, and proactive risk mitigation—for government and tier-1 enterprise clients.",
                "Managed high-value vendor relationships, complex supplier negotiations, and transparent communication with internal teams and external stakeholders.",
                "Implemented delivery workflows, high-quality technical documentation, and rigorous document control and traceability frameworks for Arcmate and Tarasol platforms.",
                "Certified Arcmate Administrator (7.2, 8 Enterprise, Capture 2.0, EziFlow) and Certified Kodak Scanner Maintenance Specialist supporting large-scale archiving projects."
            ]
        },

        {
            company: "Aptech Europe",
            location: "Bratislava, Slovakia",
            role: "Training Manager",
            period: "08/2010 – 04/2012",
            achievements: [
                "Directed the design and delivery of advanced training modules covering the software development lifecycle (SDLC), programming languages, and project management methodologies.",
                "Managed a multidisciplinary team of certified trainers at the Bratislava center (Palisády 33), overseeing technical mentorship and rigorous assessment frameworks.",
                "Managed training budgets and cultivated corporate and academic partnerships to align curricula with European IT labor market needs."
            ]
        },

        {
            company: "Aptech Qatar",
            location: "Doha, Qatar",
            role: "Assistant Academic Head",
            period: "08/2008 – 06/2010",
            achievements: [
                "Directed a team of 7 certified trainers, overseeing daily academic operations, end-to-end faculty recruitment, technical interviewing, and instructional quality control.",
                "Led the Electronic Course Management (ECM) department and conducted Training Needs Analysis (TNA) to support online and blended learning delivery.",
                "Engineered software engineering curricula and was awarded \"Best Trainer of Aptech Qatar\" (2008–2009), alongside Toastmasters CL and CC certifications."
            ]
        },

        {
            company: "SYNERGETICS IT Services Ltd.",
            location: "Karnataka, India",
            role: "Senior Executive Trainer",
            period: "01/2008 – 08/2008",
            achievements: [
                "Provided technical advisory, code review, and software design-pattern guidance to teams building enterprise .NET applications (C#, ASP.NET, ADO.NET).",
                "Bridged front-end requirements and back-end logic during web application delivery while designing and delivering corporate technical training.",
                "Conducted skill gap analyses and SDLC best-practice workshops for corporate engineering teams."
            ]
        },

        {
            company: "Expert Information Technology (EIT Corp, Licensee of NIIT Ltd)",
            location: "Thrissur, Kerala, India",
            role: "Technical Trainer",
            period: "01/2004 – 08/2006",
            achievements: [
                "Delivered specialized technical instruction in software engineering foundations and supervised student development projects aligned with industry standards.",
                "Administered Electronic Course Management (ECM) software, audited training materials, and streamlined student progress tracking workflows.",
                "Acted as primary liaison between the local branch and Head Office to synchronize curriculum delivery and operational goals."
            ]
        },

        {
            company: "NIIT – Cochin Ravipuram Centre",
            location: "Kochi, Kerala, India",
            role: "Trainer",
            period: "2004 – 2006",
            achievements: [
                "Coached and mentored students in core software engineering principles, clean-code project architecture, and debugging workflows.",
                "Guided students through career pathing and industry readiness to bridge academic theory and professional IT roles."
            ]
        }
    ],

    education: [
        {
            degree: "Bachelor of Computer Applications (BCA), Computer Science",
            institution: "Madurai Kamaraj University",
            year: "2001 – 2003"
        },
        {
            degree: "GNIIT Certified Professional, Software Development Diploma",
            institution: "National Institute of Information Technology (NIIT)",
            year: "2002 – 2004"
        },
        {
            degree: "High School, Accounting and Finance",
            institution: "BVB",
            year: "1989 – 2001"
        }
    ],

    certifications: [
        "Project Management Professional (PMP®) – Project Management Institute",
        "Microsoft Certified Trainer (MCT)",
        "Microsoft Certified Technology Specialist (MCTS)",
        "Microsoft Certified Application Developer for Microsoft .NET (MCAD)",
        "Scrum Fundamentals Certified Prep",
        "Certified Arcmate Administrator (7.2, 8 Enterprise, Capture 2.0, EziFlow)",
        "Certified Kodak Scanner Maintenance Specialist",
        "Toastmasters International – Competent Leader (CL), Competent Communicator (CC), VP Membership (2008–2010)"
    ],

    languages: [
        { language: "English", level: "Native or Bilingual" },
        { language: "Malayalam", level: "Full Professional" },
        { language: "Hindi", level: "Professional Working" },
        { language: "Slovak", level: "Elementary" }
    ],

    keywords: [
        "Senior Technical Business Analyst",
        "Product Owner",
        "PMP",
        "Requirements Engineering",
        "API Integrations",
        "Agile Scrum",
        "SDLC",
        "User Stories",
        "Backlog Management",
        "UAT",
        "Enterprise Applications",
        "AI-Assisted Analysis",
        "IBM"
    ],

    projects: [
        {
            id: 6,
            title: "Indians In Slovakia",
            role: "Founder & Lead Developer",
            description: "A comprehensive community platform for Indians in Slovakia, featuring integration guides, legal resources, and community networking. Built with Astro, Tailwind CSS, and MDX.",
            icon: "🇸🇰",
            gradient: "from-blue-600 to-red-600",
            tags: ["Astro", "Tailwind CSS", "MDX", "Community", "React"],
            featured: true,
            category: "innovation",
            metric: "Community Platform",
            link: "https://ins-pearl.vercel.app",
        },
        {
            id: 0,
            title: "AI-Augmented Requirement Analysis",
            role: "AI Strategy & Implementation",
            description: "Explored AI-assisted workflows for requirements synthesis, technical documentation, data mapping, and system understanding. Human review remains part of the process.",
            icon: "🤖",
            gradient: "from-violet-500 to-purple-600",
            tags: ["AntiGravity", "IBM watsonx", "Prompt Engineering", "Ollama", "AI Agents"],
            featured: true,
            category: "innovation",
            metric: "AI Workflow Exploration",
        },
        {
            id: 1,
            title: "IBM Global Invoice Access Application",
            role: "Senior Technical Business Analyst",
            description: "Mapped invoice data enrichment workflows, cross-system integration requirements, and JSON/CSV/flat-file data processing across global IBM business units alongside backlog grooming and acceptance criteria.",
            icon: "🌍",
            gradient: "from-blue-500 to-cyan-500",
            tags: ["Technical BA", "Product Ownership", "API Integrations", "IBM Cloud", "Agile/Scrum"],
            featured: true,
            category: "enterprise",
            metric: "Global Scale Delivery",
        },
        {
            id: 2,
            title: "Enterprise Document Management System",
            role: "Account Project Manager / Team Lead",
            description: "Led end-to-end implementation of Arcmate and Tarasol enterprise document management solutions in Saudi Arabia, directing cross-functional teams of 30+ members and document traceability frameworks.",
            icon: "🗂️",
            gradient: "from-emerald-500 to-teal-600",
            tags: ["Arcmate Enterprise", "Tarasol", "Team Leadership", "Project Management", "Document Control"],
            featured: true,
            category: "enterprise",
            metric: "30+ Resource Management",
        },
        {
            id: 3,
            title: "Data Analytics & KPI Dashboard",
            role: "Technical Analyst",
            description: "Explored analytics and reporting workflows using Python, Pandas, and Jupyter Notebooks; implementation details and production usage require verification.",
            icon: "📊",
            gradient: "from-orange-500 to-amber-500",
            tags: ["Python", "Pandas", "Jupyter", "PostgreSQL", "Data Visualization"],
            featured: true,
            category: "analytics",
            metric: "Analytics Exploration",
        },
        {
            id: 4,
            title: "Agile Transformation Initiative",
            role: "Agile Delivery Contributor",
            description: "Supported Agile delivery practices, backlog management, coordination, and continuous improvement with cross-functional teams.",
            icon: "🔄",
            gradient: "from-pink-500 to-rose-500",
            tags: ["Agile/Scrum", "Change Management", "Team Leadership", "Process Improvement"],
            featured: false,
            category: "leadership",
            metric: "Agile Delivery",
        },
        {
            id: 5,
            title: "Technical Training Program",
            role: "Training Manager",
            description: "Designed and delivered comprehensive technical training programs for .NET, C#, and project management. Managed team of 7 trainers and achieved 'Best Trainer' recognition.",
            icon: "🎓",
            gradient: "from-indigo-500 to-blue-600",
            tags: [".NET", "C#", "Training Management", "Curriculum Design"],
            featured: false,
            category: "training",
            metric: "Best Trainer Award",
        },
    ],
};
