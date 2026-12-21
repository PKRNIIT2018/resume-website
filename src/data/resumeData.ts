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
    challenge?: string;
    result?: string;
    clients?: string[];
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
    targetRole: "Senior Technical Business Analyst",

    personalInfo: {
        name: "Prasanth Kunnumal Ramesh",
        title: "Senior Technical Business Analyst | Enterprise Applications | Project Management | PMP®",
        location: "Bratislava, Slovakia",
        email: "prasanth.k.ramesh@gmail.com",
        linkedin: "linkedin.com/in/prasanthkr",
        website: "https://resume-prasanthkr.vercel.app",
        workAuthorization: "Permanent resident in Slovakia; authorized to work without employer sponsorship",
        noticePeriod: "2 months (negotiable)",
        availability: "Open to Senior Technical BA, Senior BA and IT Project Manager roles (Bratislava, hybrid or remote)"
    },

    hero: {
        highlightLine: "20+ years in enterprise IT delivery and business analysis",
        description: "I turn business requirements into clear, buildable specifications, working with stakeholders, product teams and engineers on API integrations, financial workflows and Agile delivery.",
    },

    executiveSummary:
        "IT professional with over 20 years of international experience in software delivery, business analysis, project management and technical consulting. I am PMP®-certified and combine structured project delivery with Agile ways of working.\n\nAt IBM, I work on enterprise invoicing and financial applications, covering cross-system integrations, API requirements, backlog management, acceptance criteria, User Acceptance Testing (UAT) and production support coordination.\n\nEarlier in my career, I managed enterprise document management projects, led cross-functional teams of 30+ people, and held technical training and leadership roles in several countries.",

    coreCompetencies: [
        "Requirements Engineering",
        "Technical Business Analysis",
        "Backlog Management",
        "Enterprise Applications & Systems Integration",
        "API Requirements & Data Mapping",
        "Agile Scrum & Kanban",
        "User Stories & Acceptance Criteria",
        "User Acceptance Testing (UAT) & Production Support Coordination",
        "Stakeholder Management",
        "Financial & Invoicing Workflows",
        "Project Management"
    ],

    skills: [
        {
            category: "Business Analysis & Product Delivery",
            items: [
                "Requirements Engineering",
                "Technical Business Analysis",
                "Agile Methodologies (Scrum & Kanban)",
                "Stakeholder Management",
                "Backlog Refinement & Sprint Planning",
                "User Stories & Acceptance Criteria",
                "User Acceptance Testing (UAT) & Production Support Coordination",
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
                "SQL Server / PostgreSQL / IBM Cloudant",
                "C# .NET / ASP.NET / ADO.NET",
                "IBM Cloud",
                "Arcmate Enterprise & EziFlow / Tarasol",
                "Vulnerability Management",
                "Git & Technical Documentation"
            ]
        },
        {
            category: "AI-Assisted Analysis",
            items: [
                "IBM Bob",
                "IBM watsonx Code Assistant",
                "NotebookLM"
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
                "Performed multiple responsibilities spanning Product Ownership, Technical Business Analysis, application integration, quality assurance, and production support for IBM's global invoice management platform.",
                "Facilitated Agile Scrum ceremonies, including daily stand-ups, sprint planning, sprint reviews, and retrospectives, while managing and prioritizing product backlogs in collaboration with global stakeholders and development teams.",
                "Collaborated with global business stakeholders to gather and analyze requirements, map invoice data enrichment workflows, and translate business needs into technical specifications, functional requirements, and user stories in Jira.",
                "Worked with application owners and cross-functional teams across IBM to standardize data processing, extraction, transformation, and loading workflows across interconnected enterprise systems.",
                "Analyzed structured and semi-structured datasets, including JSON, CSV, and flat files, to validate business rules, investigate data discrepancies, and support monthly and quarterly stakeholder reporting.",
                "Performed technical data analysis using PostgreSQL, IBM Cloudant, and SQL to investigate invoice processing, validate data integrity, reconcile records, and troubleshoot application issues.",
                "Supported enterprise application integrations, including API validation, entitlement management, data reconciliation, and investigation of issues affecting interconnected systems.",
                "Coordinated functional testing, regression testing, and User Acceptance Testing (UAT) to validate application enhancements, identify defects, and ensure alignment with business requirements.",
                "Investigated production incidents through application logs, database queries, API responses, and system analysis, collaborating with development and support teams to identify root causes and coordinate resolutions.",
                "Collaborated with development, operations, and business teams to support application deployments, production readiness, release validation, and post-deployment activities.",
                "Identified opportunities for process optimization, automation, and application enhancements to improve operational efficiency, data accuracy, and overall system reliability.",
                {
                    title: "AI-assisted work:",
                    items: [
                        "Used IBM Bob and IBM watsonx Code Assistant to understand legacy system logic and document it as business requirements, with subject matter expert review.",
                        "Used NotebookLM to summarize public technical standards and whitepapers into reference material.",
                        "Explored AI-assisted workflows for documentation and analysis, with human review and appropriate data protection measures."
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
                "Led a team of 30+ developers, QA engineers and support staff on document digitalization projects for King Fahad Medical University, Saudi Border Guards, FlyNas, SAAB Bank and NCB Bank.",
                "Ran each project from planning to delivery: resource allocation, KPI tracking and risk management, with regular updates to internal teams and client stakeholders.",
                "Managed vendor relationships and negotiated with suppliers.",
                "Set up delivery workflows, technical documentation, and document control and traceability for the Arcmate and Tarasol platforms.",
                "Delivered digitalization using Arcmate, Tarasol, document capture software and Kodak scanners, and supported archiving projects as a certified Arcmate administrator and Kodak scanner maintenance specialist."
            ]
        },

        {
            company: "Aptech Europe",
            location: "Bratislava, Slovakia",
            role: "Training Manager",
            period: "08/2010 – 04/2012",
            achievements: [
                "Designed and delivered training in the software development lifecycle (SDLC), programming languages and project management.",
                "Managed a team of certified trainers at the Bratislava center, including technical mentoring and assessment.",
                "Managed training budgets and maintained corporate and academic partnerships to match training to the European IT job market."
            ]
        },

        {
            company: "Aptech Qatar",
            location: "Doha, Qatar",
            role: "Assistant Academic Head",
            period: "08/2008 – 06/2010",
            achievements: [
                "Led a team of 7 certified trainers and managed academic operations, recruitment, technical interviews and instructional quality.",
                "Led the Electronic Course Management (ECM) department and carried out Training Needs Analysis (TNA) for online and blended learning.",
                "Developed software engineering training programs and received the \"Best Trainer of Aptech Qatar\" award for 2008–2009."
            ]
        },

        {
            company: "SYNERGETICS IT Services Ltd.",
            location: "Karnataka, India",
            role: "Senior Executive Trainer",
            period: "01/2008 – 08/2008",
            achievements: [
                "Gave technical advice, code reviews and software design guidance to teams building enterprise .NET applications (C#, ASP.NET, ADO.NET).",
                "Worked with development teams to align front-end requirements with back-end functionality, and delivered technical training.",
                "Ran skills gap analyses and SDLC workshops for corporate engineering teams."
            ]
        },

        {
            company: "Expert Information Technology (EIT Corp, Licensee of NIIT Ltd)",
            location: "Thrissur, Kerala, India",
            role: "Technical Trainer",
            period: "01/2004 – 08/2006",
            achievements: [
                "Delivered software engineering training and supervised student development projects.",
                "Administered Electronic Course Management (ECM) software, reviewed training materials and improved how student progress was tracked.",
                "Was the main contact between the local branch and Head Office, coordinating curriculum delivery and operational requirements."
            ]
        },

        {
            company: "NIIT – Cochin Ravipuram Centre",
            location: "Kochi, Kerala, India",
            role: "Trainer",
            period: "2004 – 2006",
            achievements: [
                "Mentored students in software engineering principles, project architecture and debugging.",
                "Supported students' career development and preparation for professional IT roles."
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
        "Certified Arcmate Administrator (7.2, 8 Enterprise, Capture 2.0, EziFlow)",
        "Certified Kodak Scanner Maintenance Specialist",
        "Toastmasters International – Competent Leader (CL), Competent Communicator (CC), VP Membership (2008–2010)",
        "Scrum Fundamentals – certification preparation"
    ],

    languages: [
        { language: "English", level: "Native or Bilingual" },
        { language: "Malayalam", level: "Full Professional" },
        { language: "Hindi", level: "Professional Working" },
        { language: "Slovak", level: "Elementary" }
    ],

    keywords: [
        "Senior Technical Business Analyst",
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
            tags: ["IBM Bob", "IBM watsonx", "NotebookLM", "Prompt Engineering"],
            featured: true,
            category: "innovation",
            metric: "AI Workflow Exploration",
        },
        {
            id: 1,
            title: "IBM Global Invoice Access Application",
            role: "Senior Technical Business Analyst",
            description: "Turned business needs into user stories in Jira, mapped how invoice data is enriched and passed between systems, and kept the backlog in priority order with global stakeholders and developers.",
            challenge: "Invoice data came from many systems and business units in JSON, CSV and flat files. It had to be processed the same way across several connected systems.",
            result: "Clear user stories developers could build from, enhancements checked through functional, regression and user acceptance testing, and reporting data checked against business rules. Production issues were traced to their cause with the development and support teams.",
            icon: "🌍",
            gradient: "from-blue-500 to-cyan-500",
            tags: ["Technical BA", "Backlog Management", "API Integrations", "IBM Cloud", "Agile/Scrum", "UAT"],
            featured: true,
            category: "enterprise",
            metric: "Global IBM application",
        },
        {
            id: 2,
            title: "Enterprise Document Management System",
            role: "Account Project Manager / Team Lead",
            description: "Led document digitalization projects in Saudi Arabia for King Fahad Medical University, Saudi Border Guards, FlyNas, SAAB Bank and NCB Bank, using Arcmate, Tarasol, capture software and Kodak scanners.",
            challenge: "Government, healthcare, airline and banking clients needed paper records digitalized, with reliable document control and traceability, using a team of 30+ developers, QA engineers and support staff.",
            result: "Digitalization projects delivered for five clients, with delivery workflows, documentation and traceability in place for the Arcmate and Tarasol platforms.",
            icon: "🗂️",
            gradient: "from-emerald-500 to-teal-600",
            tags: ["Arcmate Enterprise", "Tarasol", "Kodak Scanners", "Document Capture", "Team Leadership", "Project Management"],
            featured: true,
            category: "enterprise",
            metric: "Team of 30+ people",
            clients: ["King Fahad Medical University", "Saudi Border Guards", "FlyNas", "SAAB Bank", "NCB Bank"],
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
