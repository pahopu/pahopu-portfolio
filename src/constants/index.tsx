import { Variants } from "framer-motion";
import { Github, Linkedin, Mail } from "lucide-react";

/* --- SECTION: NAVIGATION LINKS --- */
export const NAV_LINKS = [
  { key: "about", label: "About", href: "#about" },
  { key: "skills", label: "Skills", href: "#skills" },
  { key: "projects", label: "Projects", href: "#projects" },
  { key: "experience", label: "Experience", href: "#experience" },
  { key: "contact", label: "Contact", href: "#contact" },
];

/* --- SECTION: HERO ANIMATION & SOCIALS --- */
export const HERO_ANIMATION: Record<string, Variants> = {
  container: {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.3 },
    },
  },
  item: {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 50 } },
  },
};

export const CONTACT_EMAIL = "hoangphucpham.work@gmail.com";

export const HERO_SOCIALS = [
  {
    icon: Github,
    href: "https://github.com/pahopu",
    label: "Github",
  },
  {
    icon: Linkedin,
    href: "https://www.linkedin.com/in/pahopu",
    label: "LinkedIn",
  },
  {
    icon: Mail,
    href: `mailto:${CONTACT_EMAIL}`,
    label: "Email",
  },
];

/* --- SECTION: PROJECTS DATA --- */

/** Facts shown in the case-study dialog (info strip + subtitle). Text is translated in messages/*.json. */
export interface ProjectMeta {
  /** Work role (company projects). Academic projects show the team instead. */
  role?: "frontend";
  /** A second role held on the same project, shown under `role`. */
  roleExtra?: "lead_a11y";
  /** Known team size: a number, or "solo". */
  team?: number | "solo";
  /** "YYYY-MM" or "YYYY"; no `end` means ongoing. */
  period: { start: string; end?: string };
  status: "private" | "unreleased" | "academic";
  /** Main stack, in display order. */
  stack: string[];
}

export const PROJECTS = [
  /* --- PROJECT 1: DIVA ERP --- */
  {
    id: "erp",
    meta: { role: "frontend", period: { start: "2024-05", end: "2026-02" }, status: "private", stack: ["Vue 3", "Quasar", "TypeScript"] } as ProjectMeta,
    title: "DIVA ERP - Large-scale Enterprise System",
    description:
      "A comprehensive Enterprise Resource Planning ecosystem comprising 3 integrated sites: Admin, POS, and CRM. Designed to manage operations for 2,700+ employees and the data of 19,000+ customers.",
    image: "/images/erp-placeholder.png",
    tags: [
      "Vue 3",
      "TypeScript",
      "Quasar",
      "Pinia",
      "System Architecture",
      "Large-scale",
    ],
    links: {
      demo: null,
      github: null,
    },
    achievements: [
      "HR/Payroll Engine with dynamic salary tables, Excel import/export, and Affiliate Hub with commission tracking and payout verification.",
      "Monorepo-style shared component library with code-splitting that reduced bundle size and improved load times for key modules across 3 integrated sites.",
      "POS: Flexible per-item/per-staff commission assignment, 360° Customer View, and Smart Appointment Calendar with performance optimization.",
    ],
    featured: true,
    caseStudy: {
      type: "complex",
      overview: {
        challenge:
          "The system needed to support 3 different user groups (Admin, Sales, Support) with shared logic but distinct interfaces. The bundle size was becoming too large, causing slow initial loads.",
        solution:
          "Adopted a **Monorepo-like strategy** to share UI components and business logic across 3 sites. Implemented **Code-splitting** to exclude unused modules from specific site bundles.",
        impact:
          "Reduced bundle size and improved load times for key modules, ensured UI consistency, and accelerated development speed for new features.",
      },
      diagram: {
        type: "sites" as const,
        title: "Three sites on one shared library",
        lazyItems: true,
        nodes: [
          { label: "Admin", items: ["Payroll engine", "Affiliate Hub", "Lucky Draw"] },
          { label: "POS", items: ["Commission rules", "360° Customer View", "Appointment Calendar"] },
          { label: "CRM", items: ["Ticket details", "Status flow"] },
        ],
        bases: [{ label: "Shared component library", sub: "UI components and business logic used by all three sites" }],
        note: "Dashed boxes are modules loaded on demand: code splitting keeps each site's bundle to its own modules, and the modules do not depend on each other.",
      },
      modules: [
        {
          id: "admin",
          name: "Admin Portal",
          icon: "LayoutDashboard",
          star: {
            situation:
              "Managing payroll, commissions, and inventory for 2,700+ employees manually was error-prone and slow.",
            task: "Digitize the entire HR and Affiliate Marketing workflow with high precision and transparency.",
            action: [
              "**Payroll Engine:** Built a dynamic payroll table visualizing salary, insurance, and taxes. Added Excel import/export for bulk processing.",
              "**Affiliate Hub:** Created a comprehensive approval workflow for Collaborators, enabling automated commission tracking and payout verification.",
              "**Gamification:** Developed a configurable 'Lucky Draw' event system with tier-based rewards to boost customer engagement.",
            ],
            result:
              "Streamlined payroll processing and expanded the affiliate network with transparent tracking.",
          },
        },
        {
          id: "pos",
          name: "POS System",
          icon: "ShoppingCart",
          star: {
            situation:
              "The sales process was rigid, lacking flexibility in commission assignment and customer insights.",
            task: "Create a flexible Order system that supports complex commission rules and provides a 360-degree customer view.",
            action: [
              "**Flexible Commission:** Implemented logic to configure commission per item or per payment, assigned to specific staff or referrers.",
              "**360° Customer View:** Consolidated order history, rewards, appointments, and interactions into a single dashboard for sales staff.",
              "**Smart Scheduling:** Optimized the Appointment Calendar to render only essential data, solving performance lag on heavy schedule days.",
            ],
            result:
              "Increased sales efficiency and accuracy in commission calculation; eliminated UI lag in the calendar view.",
          },
        },
        {
          id: "crm",
          name: "CRM Tool",
          icon: "Users",
          star: {
            situation:
              "Customer support staff struggled with cluttered ticket interfaces, leading to slow response times.",
            task: "Streamline the ticket management process and reduce cognitive load for support agents.",
            action: [
              "**Tabbed UI:** Redesigned Ticket Details into clear tabs (Notes, Details, History, Logs) for better information organization.",
              "**Workflow Optimization:** Simplified the status transition flow and improved layout density for better tracking.",
            ],
            result:
              "Improved agent productivity and tracking of customer issues.",
          },
        },
      ],
    },
  },

  /* --- PROJECT 2: CARELINK --- */
  {
    id: "carelink",
    meta: { role: "frontend", period: { start: "2026-03" }, status: "private", stack: ["Vue 3", "TypeScript", "Vuetify 3"] } as ProjectMeta,
    title: "CareLink — Healthcare Platform",
    description:
      "Staff-facing B2B healthcare SaaS: 3 Vue 3 portals (Admin, Provider, Doctor) for providers, appointments and clinical data.",
    image: "",
    tags: ["Vue 3", "TypeScript", "Vuetify 3", "AG Grid", "CASL", "Pinia", "UnoCSS", "Firebase"],
    links: { demo: null, github: null },
    achievements: [
      "Statistics dashboards across 3 portals: KPIs, trend charts, PDF/Excel export.",
      "Provider/Facility management with Google Maps and CASL role-based access.",
      "Patient documents with PDF viewer and search; QR-code slip sharing.",
    ],
    featured: false,
    caseStudy: {
      type: "complex",
      overview: {
        challenge:
          "Three distinct user groups (Admins, Doctors, Providers) needed tailored workflows with shared business logic — and the platform was mid-project rebranded from MedLink to CareLink across all portals.",
        solution:
          "Shared architecture with Vuetify 3 + UnoCSS + Pinia across all 3 portals, with CASL-based permission gating per user type. Led the rebrand execution — updating component names, i18n strings, dark mode tokens, and assets across the entire codebase.",
        impact:
          "Delivered a cohesive multi-portal product with consistent UX, permission-aware feature access, and a full-featured Statistics Dashboard as the primary analytical tool for all three user groups.",
      },
      diagram: {
        type: "sites" as const,
        title: "Three portals on one shared base",
        nodes: [
          { label: "Admin Portal", items: ["Statistics dashboard"] },
          { label: "Doctor Portal", items: ["Statistics dashboard"] },
          { label: "Provider Portal", items: ["Statistics dashboard"] },
        ],
        bases: [
          { label: "Permission gating per user type", sub: "CASL" },
          { label: "Shared base", sub: "Vuetify 3 · UnoCSS · Pinia" },
        ],
      },
      modules: [
        {
          id: "statistics",
          name: "Statistics Dashboard",
          icon: "LayoutDashboard",
          star: {
            situation: "All three portals needed analytical dashboards with KPIs, revenue, patient flow, appointment TAT, and commission visibility.",
            task: "Build rich, interactive dashboards with chart visualizations and exportable reports for each portal.",
            action: [
              "KPI Cards & Trend Charts: Chart.js/ApexCharts visualizations for revenue, retention, and TAT metrics tailored per portal.",
              "Smart PDF/Excel Export: Auto page-break pipeline with custom font embedding for high-fidelity report generation.",
              "Provider Dashboard (~10k lines): Built the Provider Statistics module from scratch in a single focused sprint.",
            ],
            result: "Each portal has a fully featured, export-ready dashboard as its primary analytical surface.",
          },
        },
        {
          id: "provider-mgmt",
          name: "Provider & Patient Management",
          icon: "Users",
          star: {
            situation: "Admins needed to manage provider onboarding, facility verification, and patient records across a growing network.",
            task: "Build end-to-end management flows with map integration, file handling, and permission-gated actions.",
            action: [
              "Provider/Facility CRUD: Create, approve, restore, and deactivate providers with Google Maps location picker and multi-file upload.",
              "Patient Documents: Viewer, thumbnail strip, deduplication logic, and search for patient attachments.",
              "Indication Slips: Responsive PDF preview with QR code generation and geocoding for sharing.",
            ],
            result: "Admins and doctors can manage the full provider/patient lifecycle from a single, cohesive interface.",
          },
        },
      ],
    },
  },

  /* --- PROJECT 3: UNI-VOICE WATER PORTAL --- */
  {
    id: "uv-portal",
    meta: { role: "frontend", roleExtra: "lead_a11y", period: { start: "2026-03" }, status: "unreleased", stack: ["Vue 3", "TypeScript", "WebView bridge"] } as ProjectMeta,
    title: "Uni-Voice — Water Portal for Blind Users",
    description:
      "Voice-first portal inside a blind-user mobile app for a water utility: usage, payments and notices read aloud. Not yet released.",
    image: "",
    tags: ["Vue 3", "TypeScript", "WebView bridge", "VoiceOver / TalkBack", "Amazon Polly", "Vite", "Pinia", "Vitest", "AWS Amplify"],
    links: { demo: null, github: null },
    achievements: [
      "Read-aloud portal with a native-app bridge; 20 screens checked on real data.",
      "Text pipeline: a 25,000-character notice fits the speech limits in 27 pieces.",
      "Fixed VoiceOver and TalkBack bugs; 770+ automated tests.",
    ],
    featured: false,
    caseStudy: {
      type: "complex",
      overview: {
        challenge:
          "Blind users needed to check water usage, payments and notices inside an app they already use, without a visual interface, while the speech service limits how much text can be read at once.",
        solution:
          "A Vue 3 portal in a WebView that builds the spoken text from the data, talks to the app through a small message bridge, manages screen-reader focus on both platforms, and cuts long texts into sentence pieces within the service limits.",
        impact:
          "Built and tested a screen-reader-first portal on dev and staging, with Android TalkBack and iPhone VoiceOver. The blind-user entry point is not released yet.",
        impactPoints: [
          "A 28-item screen-reader checklist narrowed to the 20 items that apply.",
          "20 screens checked with real partner data.",
          "Long text: the full terms page went from about 107 pieces to about 11, and a test notice of roughly 25,000 characters now reads.",
          "About 6 to 7 seconds of silence between pieces removed by preparing the next piece while the current one plays.",
        ],
      },
      diagram: {
        type: "pipeline" as const,
        title: "Read-Aloud Pipeline",
        nodes: [
          { label: "Page data" },
          { label: "Spoken text" },
          { label: "Split and merge pieces" },
          { label: "App bridge" },
          { label: "Speech service" },
        ],
        timeline: {
          title: "VoiceOver focus gate",
          steps: [
            { label: "The app places focus on “Read this screen”." },
            { label: "The portal marks the other regions inert and aria-hidden." },
            { label: "The gate is released and the header and Back button are recreated.", time: "About 400 ms later" },
            { label: "Back joins the swipe order." },
          ],
        },
        compare: {
          title: "Pieces to read on the full terms page",
          unit: "pieces",
          rows: [
            { label: "Before", value: 107, text: "about 107" },
            { label: "After", value: 11, text: "about 11" },
          ],
        },
      },
      writeup: "screen-reader-testing-webview",
      lessons: [
        "Test on Android earlier and more. Its focus behaviour differs from iPhone: it often focuses the surrounding box and the outer WebView frame.",
        "Test the VoiceOver timing fix on more than one iPhone. Known limit: tested on one iPhone, with a margin of about 100 ms.",
        "Write down accepted limits as I go. Known limit: on Android, touching the Save button with a finger while the cursor is still in the field shows an error that TalkBack does not read.",
      ],
      modules: [
        {
          id: "a11y-ui",
          name: "Screen-Reader-First UI",
          icon: "Users",
          star: {
            situation: "Focus order, silent areas and overlapping voices behaved differently on iOS and Android, so users lost their place or heard two voices at once.",
            task: "Make every screen usable by VoiceOver and TalkBack without a visual cue, using a 28-item WebView checklist.",
            action: [
              "Focus control: a focus gate and refocus rules after page changes, forms and errors.",
              "Reading control: stop and resume rules tied to screen-reader state, so reading continues when the screen reader is off.",
              "Forms and errors: error messages read once, in order, with the cursor kept in the field.",
            ],
            result: "Narrowed the checklist to the 20 applicable items and verified them on Android TalkBack and iPhone VoiceOver; fixed the swipe-order and focus-stop problems found in testing.",
          },
        },
        {
          id: "long-text",
          name: "Long-Text Read-Aloud Pipeline",
          icon: "Layers",
          star: {
            situation: "Long notices and legal terms failed with a read error because one call can carry only a limited number of sentences and characters.",
            task: "Read any screen reliably without changing how short screens sound.",
            action: [
              "Splitting: a new line is no longer a sentence break; short lines merge into pieces of about 1,000 characters.",
              "Merging: pages with more than 60 pieces merge again, keeping order and text.",
              "Verification: measured every real screen; added tests for the long-text shapes.",
            ],
            result: "A 25,500-character notice went from a read error to 27 pieces; the full terms from about 107 pieces to about 11; short screens unchanged.",
          },
        },
        {
          id: "admin-tools",
          name: "Admin Entry-Point Tooling",
          icon: "LayoutDashboard",
          star: {
            situation: "Operators needed to publish the portal inside the app per municipality, control which apps show it, and set its reading dictionaries.",
            task: "Add the settings to two admin web apps without breaking existing pages.",
            action: [
              "WebView entry: page option and external address with validation and clear messages.",
              "Per-app visibility: three switches (empty means on, so old items stay unchanged).",
              "Dictionaries: one picker in both consoles; the page list replaces the project list.",
              "Portal sites: fixed the edit form crash for imported entries.",
            ],
            result: "Operators publish and control the portal from the admin consoles on dev and staging.",
          },
        },
      ],
    },
  },

  /* --- PROJECT 4: UNI-VOICE HAZARD MAP --- */
  {
    id: "uni-voice",
    meta: { role: "frontend", period: { start: "2026-03" }, status: "private", stack: ["Vue 3", "TypeScript", "Quasar"] } as ProjectMeta,
    title: "Uni-Voice — Hazard Map Admin System",
    description:
      "Admin system for Japanese municipal disaster-response operators to manage hazard maps, shelter locations and evacuation data.",
    image: "",
    tags: ["Vue 3", "TypeScript", "Quasar", "Leaflet", "GeoJSON", "AWS S3", "AWS Amplify", "AG Grid"],
    links: { demo: null, github: null },
    achievements: [
      "Interactive shelter mapping with Leaflet, Google Maps and GeoJSON layers.",
      "Map tile generation jobs with a stepper wizard and an S3-backed pipeline.",
      "Google Translate pipeline for multilingual shelter data; CSV import/export.",
      "Long-term ownership of the admin system across mapping, import and translation.",
    ],
    featured: false,
    caseStudy: {
      type: "complex",
      overview: {
        challenge:
          "Japanese municipal operators needed to manage complex geospatial datasets — shelter locations, hazard zones, evacuation routes — across multiple prefectures, with multilingual output requirements.",
        solution:
          "Vue 3 + Quasar admin backed by AWS S3/Cognito/Amplify, with Leaflet for interactive mapping, AG Grid for bulk data management, and a Google Translate integration for automated multilingual data generation.",
        impact:
          "Delivered a full-featured geospatial admin tool enabling operators to manage, translate, and publish hazard map data without manual GIS tooling.",
      },
      diagram: {
        type: "pipeline" as const,
        title: "Map Tile Pipeline",
        nodes: [
          { label: "Input", sub: "Layer Config" },
          { label: "Wizard", sub: "Stepper UI" },
          { label: "Generate", sub: "S3 Job" },
          { label: "Publish", sub: "Tile Output" },
        ],
      },
      modules: [
        {
          id: "mapping",
          name: "Shelter Mapping",
          icon: "MapPin",
          star: {
            situation: "Operators needed to view and edit hundreds of shelter locations across multiple prefectures on an interactive map.",
            task: "Build a geospatial management UI with clustering, GeoJSON layer support, and inline editing.",
            action: [
              "Interactive Map: Leaflet + Google Maps with GeoJSON polygon layers, marker clustering, and click-to-edit shelter details.",
              "Bulk CSV Import/Export: Prefecture-level CSV pipeline for uploading and downloading shelter datasets.",
              "Translation Pipeline: Google Translate API integration to auto-generate multilingual shelter names and descriptions.",
              "Preview and sync: a location preview dialog, data sync and mobile support for the shelter screens.",
            ],
            result: "Operators can manage the full shelter dataset visually and export translation-ready data for multilingual publications.",
          },
        },
        {
          id: "tile-gen",
          name: "Map Tile Generation",
          icon: "Layers",
          star: {
            situation: "Publishing updated hazard maps required a complex multi-step pipeline — layer ordering, tile generation, S3 upload — with no existing UI.",
            task: "Build a guided wizard UI for the tile generation job system with progress tracking and layer management.",
            action: [
              "Stepper Wizard: Multi-step form guiding operators through layer selection, ordering (drag-and-drop), and job submission.",
              "S3 Pipeline Integration: Connected wizard output to the backend tile generation job with real-time status polling.",
              "Tag Management: Cross-resource tag CRUD with AG Grid mapping and deduplication across the system.",
            ],
            result: "Operators can publish updated hazard maps through a guided UI without needing direct S3 or CLI access.",
          },
        },
      ],
    },
  },

  /* --- PROJECT 5: THIS PORTFOLIO --- */
  {
    id: "portfolio",
    title: "This Portfolio Website",
    description:
      "The site you are reading: a personal project built with Next.js, TypeScript and Tailwind CSS.",
    image: "",
    tags: ["Next.js", "TypeScript", "Tailwind CSS", "next-intl", "Playwright", "axe", "Vercel"],
    links: { demo: null, github: "https://github.com/pahopu/pahopu-portfolio" },
    achievements: [
      "English and Vietnamese, light and dark themes, deployed on Vercel.",
      "Playwright and axe accessibility tests run in CI.",
    ],
    featured: false,
    personal: true,
  },

  /* --- PROJECT 6: IMAGE LENS --- */
  {
    id: "image-lens",
    meta: { team: 4, period: { start: "2023" }, status: "academic", stack: ["Python", "Flask", "OpenCV"] } as ProjectMeta,
    title: "Image Lens - AI Visual Search",
    description:
      "Content-based image retrieval (CBIR): search for similar images from a query photo, with deep-learning feature extraction.",
    image: "/images/image-lens-logo.png",
    tags: ["Python", "Flask", "OpenCV", "Keras (Xception)", "Full-stack"],
    links: {
      demo: null,
      github: "https://github.com/pahopu/CS336_ImageSearch_Project2",
    },
    featured: false,
    academic: true,
    achievements: [
      "Built a complete CBIR system from data collection to frontend.",
      "Implemented feature extraction using Xception model & OpenCV.",
      "Developed a Flask API to serve ranked search results.",
    ],
    caseStudy: {
      type: "simple",
      overview: {
        challenge:
          "Traditional text-based search fails when users want to find visually similar images but lack specific keywords.",
        solution:
          "Developed a **Content-Based Image Retrieval (CBIR)** system using **Transfer Learning (Xception)** to extract image feature vectors and calculate cosine similarity.",
        impact:
          "Enabled accurate retrieval of similar images from the Oxford/Paris datasets with a user-friendly web interface.",
      },
      diagram: {
        type: "pipeline" as const,
        title: "Search Pipeline",
        nodes: [
          { label: "Input", sub: "User Image" },
          { label: "Extraction", sub: "Xception (CNN)" },
          { label: "Indexing", sub: "Feature Vectors" },
          { label: "Ranking", sub: "Cosine Sim." },
        ],
      },
      modules: [
        {
          id: "ai-model",
          name: "AI & Processing",
          icon: "Box",
          star: {
            situation:
              "Raw images are high-dimensional data, making direct comparison computationally expensive and inaccurate.",
            task: "Extract meaningful feature representations from images for efficient comparison.",
            action: [
              "**Data Pipeline:** Automated collection and pre-processing of Oxford/Paris datasets.",
              "**Feature Extraction:** Utilized the **Keras Xception** model (pre-trained on ImageNet) to generate dense feature vectors.",
              "**Similarity Search:** Implemented **OpenCV** and Numpy to calculate distance metrics between query and database images.",
            ],
            result:
              "Achieved high precision in retrieving visually similar landmarks and objects.",
          },
        },
        {
          id: "fullstack",
          name: "Web Application",
          icon: "LayoutDashboard",
          star: {
            situation:
              "The underlying model was powerful but accessible only via command-line scripts.",
            task: "Create an intuitive web interface for end-users to upload and search images.",
            action: [
              "**Backend API:** Built a **Flask** server to handle image uploads, process features, and return ranked results.",
              "**Frontend UI:** Designed a responsive interface using HTML/CSS/JS for drag-and-drop uploads and result grid display.",
            ],
            result:
              "Delivered a complete, usable product that bridges complex AI logic with simple user interaction.",
          },
        },
      ],
    },
  },

  /* --- PROJECT 7: MARIO CLONE --- */
  {
    id: "mario",
    meta: { team: "solo", period: { start: "2023" }, status: "academic", stack: ["C++", "DirectX 10", "Game Engine"] } as ProjectMeta,
    title: "Super Mario Bros 3 - Engine Recreation",
    description:
      "A classic NES game rebuilt from scratch in C++ and DirectX 10: game loop, collision physics and scene management.",
    image: "/images/mario-placeholder.png",
    tags: ["C++", "DirectX 10", "Game Engine", "OOP", "Physics"],
    links: {
      demo: null,
      github: "https://github.com/pahopu/SE102_SuperMarioBros3",
    },
    featured: false,
    academic: true,
    achievements: [
      "Engineered a custom Game Engine using DirectX 10 & C++.",
      "Implemented Grid-based Collision Detection (Swept AABB).",
      "Successfully rendered Intro, Grass Land Map, and World 1-1.",
    ],
    caseStudy: {
      type: "simple",
      overview: {
        challenge:
          "Building a game without a commercial engine requires handling low-level graphics, memory management, and physics manually.",
        solution:
          "Constructed a custom 2D Game Engine using **DirectX 10** and **C++**, implementing design patterns like Singleton and Component-based architecture.",
        impact:
          "Successfully recreated the gameplay feel of the original title with stable 60FPS performance and accurate physics.",
      },
      diagram: {
        type: "layers" as const,
        title: "Engine Architecture",
        nodes: [
          { label: "Scenes & Objects", sub: "Intro, Map 1, World 1-1" },
          { label: "Game Systems", sub: "Physics, Animation, Camera" },
          { label: "Core / DirectX", sub: "Input, Sprites, Window" },
        ],
      },
      modules: [
        {
          id: "engine",
          name: "Game Engine",
          icon: "LayoutDashboard",
          star: {
            situation:
              "DirectX provides raw graphics power but lacks high-level game abstractions.",
            task: "Build a reusable engine core to manage game loops, rendering, and assets.",
            action: [
              "**Sprite System:** Developed a sprite handler for loading textures and managing animation frames.",
              "**Scene Management:** Implemented a system to switch seamlessly between the **Intro Sequence**, **Grass Land Map**, and **World 1-1**.",
              "**Camera Control:** Created a side-scrolling camera that follows the player with smooth tracking.",
            ],
            result:
              "Created a solid foundation allowing for easy addition of new levels and objects.",
          },
        },
        {
          id: "physics",
          name: "Physics & Logic",
          icon: "Box",
          star: {
            situation:
              "Platformers require precise collision detection to prevent falling through floors or getting stuck in walls.",
            task: "Implement a robust physics system similar to the NES original.",
            action: [
              "**Collision Detection:** Implemented **Swept AABB** (Axis-Aligned Bounding Box) for precise continuous collision detection.",
              "**Grid Partitioning:** Optimized collision checks using a spatial grid (Quadtree-like) to reduce calculation overhead.",
              "**Entity Logic:** Programmed state machines for Mario (Small, Big, Raccoon) and enemies (Goomba, Koopa) with distinct behaviors.",
            ],
            result:
              "Achieved bug-free movement and interactions, replicating the 'tight' control feel of the original game.",
          },
        },
      ],
    },
  },
];

/* --- SECTION: SKILLS --- */
// Mirrors the CV. `core` is rendered larger; `labelKey` (optional) points at skills.items.* for chips that need a translation.
export const SKILLS = [
  {
    id: "core",
    core: true,
    items: [
      { name: "Vue 3", icon: "vuedotjs" },
      { name: "TypeScript", icon: "typescript" },
      { name: "React", icon: "react" },
      { name: "Accessibility testing", labelKey: "a11y_testing", icon: null },
    ],
  },
  {
    id: "frontend",
    items: [
      { name: "JavaScript (ES6+)", icon: "javascript" },
      { name: "Next.js", icon: "nextdotjs" },
      { name: "Pinia", icon: "pinia" },
      { name: "Vuetify", icon: "vuetify" },
      { name: "Quasar", icon: "quasar" },
      { name: "Tailwind CSS / UnoCSS", icon: "tailwindcss" },
      { name: "AG Grid", icon: null },
      { name: "Vite", icon: "vite" },
      { name: "GraphQL", icon: "graphql" },
    ],
  },
  {
    id: "engineering",
    items: [
      { name: "CASL (RBAC)", icon: null },
      { name: "socket.io", icon: "socketdotio" },
      { name: "i18n", icon: "i18next" },
      { name: "Code splitting", icon: null },
      { name: "Git, GitHub, CI", icon: "github" },
    ],
  },
  {
    id: "a11y",
    items: [
      { name: "Android TalkBack", icon: "android" },
      { name: "iPhone VoiceOver", icon: "apple" },
      { name: "Amazon Polly read-aloud", icon: null },
      { name: "Vitest", icon: "vitest" },
      { name: "Playwright", icon: null },
    ],
  },
  {
    id: "cs",
    items: [
      { name: "Python", icon: "python" },
      { name: "OpenCV", icon: "opencv" },
      { name: "Keras", icon: "keras" },
      { name: "C/C++", icon: "cplusplus" },
      { name: "MS SQL Server", icon: null },
      { name: "Figma", icon: "figma" },
    ],
  },
];

/* --- SECTION: EXPERIENCE --- */
export const EXPERIENCE = [
  {
    company: "Spring Knowledge Global",
    role: "Front-End Developer",
    period: "Mar 2026 – Present",
    current: true,
    highlights: [
      "Built a voice-first water-utility portal for blind users (Vue 3, WebView bridge, Amazon Polly) with screen-reader focus handling on iOS and Android.",
      "Tested it with Android TalkBack and iPhone VoiceOver: a 28-item checklist narrowed to 20, checked on 20 screens with real partner data.",
      "Built a long-text read-aloud pipeline: 25,000-character notices and legal texts now fit speech-API limits.",
      "Built CareLink, a B2B healthcare SaaS: 3 Vue 3 portals (Admin, Provider, Doctor) with statistics dashboards, Provider management and PDF/Excel export.",
      "Led the MedLink → CareLink rebrand across all 3 portals: i18n, dark mode and shared components.",
      "Extended two admin web apps (WebView entry points, per-app visibility, dictionaries) and maintained a hazard-map admin system.",
    ],
  },
  {
    company: "DVA Holdings",
    role: "Front-End Developer",
    period: "May 2024 – Feb 2026",
    current: false,
    highlights: [
      "Built DIVA ERP, a large-scale enterprise system (Admin, POS, CRM) with a shared component library and code-splitting optimizations.",
      "Owned 4 core modules end-to-end: Payroll Engine, Affiliate Hub, 360° Customer View and Smart Appointment Calendar.",
      "Delivered the Lucky Draw gamification system with tier-based rewards and configurable events.",
    ],
  },
];
