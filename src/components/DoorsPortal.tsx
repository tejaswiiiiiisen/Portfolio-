"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import Lenis from "lenis";
import { motion, AnimatePresence } from "framer-motion";
import { DarkRevealItem } from "@/components/DarkReveal";
import MagicalFoliage from "@/components/MagicalFoliage";
import HoldButton from "@/components/HoldButton";
import LaserFlow from "@/components/LaserFlow";
import SpecularButton from "@/components/SpecularButton";
import { DOOR_TRANSITION_TIMING, useDoorTransition } from "@/hooks/useDoorTransition";
import { asset } from "@/lib/assetPath";
import {
  ArrowLeft,
  Briefcase,
  GraduationCap,
  ChevronRight,
  Clock,
  Layers,
  Github,
  ArrowUpRight,
} from "lucide-react";

export interface TimelineMilestone {
  id: string;
  year: string;
  dateRange: string;
  stepNumber: string;
  role: string;
  company: string;
  watermarkYear: string;
  description?: string;
  bullets: string[];
  image?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  liveUrl?: string;
  youtubeUrl?: string;
  modules?: { title: string; desc: string }[];
}

export interface DoorCategory {
  id: string;
  name: string;
  doorColor: string;
  lightAccent: string;
  shadowColor: string;
  subtitle: string;
  skills: string[];
  milestones: TimelineMilestone[];
}

export const doorCategories: DoorCategory[] = [
  {
    id: "projects",
    name: "Projects",
    doorColor: "#c2590c", // Fiery Orange-Gold
    lightAccent: "#fbbf24",
    shadowColor: "rgba(245, 158, 11, 0.55)",
    subtitle: "Enterprise full-stack applications, scalable SaaS systems, and bespoke digital platforms.",
    skills: ["10 Production Deployments", "Next.js, WebGL & Microservices", "Full-Stack, FinTech & Real-Time AI"],
    milestones: [
      {
        id: "proj-hrms",
        year: "2026",
        watermarkYear: "2026",
        dateRange: "2026 — PRESENT",
        stepNumber: "01",
        role: "HRMS",
        company: "CENTRALIZED HR MANAGEMENT PLATFORM // FULL-STACK",
        image: "/images/projects/hrms-preview.jpg",
        githubUrl: "https://github.com/tejaswiiiiiisen",
        liveUrl: "https://tejaswiiiiiisen.github.io/HRMS-project-/",
        description:
          "A comprehensive Human Resource Management System designed to simplify and automate everyday HR operations. The platform helps organizations manage employee information, attendance, leave requests, performance records, and daily workforce activities. It provides role-based access for administrators, HR managers, and employees, making employee management more organized, transparent, and efficient through a centralized dashboard.",
        bullets: [
          "Employee Management System",
          "Attendance Tracking System",
          "Leave Request Management",
          "Role Based Access",
          "Performance Monitoring Dashboard",
        ],
      },
      {
        id: "proj-whitelabeling",
        year: "2026",
        watermarkYear: "2026",
        dateRange: "2026 — PRESENT",
        stepNumber: "02",
        role: "White-Labeling Platform",
        company: "WHITE-LABEL CMS & NO-CODE ENGINE // FULL-STACK",
        image: "/images/projects/whitelabeling-preview.jpg",
        githubUrl: "https://github.com/tejaswiiiiiisen",
        liveUrl: "https://tejaswiiiiiisen.github.io/WhiteLabeling/",
        description:
          "A flexible and scalable white-labeling platform designed to help businesses launch customized digital products under their own brand identity. It supports multiple client projects with customizable branding, logos, colors, domains, and platform configurations. The system provides both code-based and no-code customization approaches, allowing businesses to manage different client requirements efficiently while maintaining a centralized platform for project management and deployment.",
        bullets: [
          "Multi Client Management",
          "Custom Brand Configuration",
          "Flexible Platform Customization",
          "Domain Management System",
          "Scalable Business Solutions",
        ],
      },
      {
        id: "proj-hotel",
        year: "2026",
        watermarkYear: "2026",
        dateRange: "2026 — PRESENT",
        stepNumber: "03",
        role: "Hotel Management",
        company: "CENTRALIZED MULTI-HOTEL PLATFORM // FULL-STACK",
        image: "/images/projects/hotel-team.jpg",
        githubUrl: "https://github.com/tejaswiiiiiisen",
        liveUrl: "https://tejaswiiiiiisen.github.io/Hotel-Management-System/#/login",
        description:
          "A centralized multi-hotel management platform designed to manage multiple hotel properties under a single organization. It allows administrators to monitor room availability, customer bookings, check-ins, check-outs, revenue, and employee activities. The system supports different hotel departments, including housekeeping, kitchen, and accounting, while maintaining separate hotel records through unique hotel IDs for better data organization and management.",
        bullets: [
          "Multi Hotel Management",
          "Room Booking System",
          "Customer Record Management",
          "Revenue Tracking Dashboard",
          "Staff Activity Monitoring",
        ],
      },
      {
        id: "proj-smart-salon",
        year: "2026",
        watermarkYear: "2026",
        dateRange: "2026 — PRESENT",
        stepNumber: "04",
        role: "Smart Salon Management",
        company: "SALON OPERATIONS & APPOINTMENT SCHEDULER // FULL-STACK",
        image: "/images/projects/smart-salon-preview.jpg",
        githubUrl: "https://github.com/tejaswiiiiiisen",
        liveUrl: "https://tejaswiiiiiisen.github.io/Nexora-Hair-Studio/",
        description:
          "A modern salon management platform designed to digitize and simplify salon operations. Customers can explore available services, check pricing, and book appointments conveniently. The system helps salon owners manage customer profiles, appointment schedules, staff availability, and service records. It provides an organized solution for improving customer experience, managing daily activities, and maintaining smooth salon operations.",
        bullets: [
          "Online Appointment Booking",
          "Salon Service Management",
          "Customer Profile Management",
          "Staff Schedule Management",
          "Digital Payment Integration",
        ],
      },
      {
        id: "proj-bookstore",
        year: "2026",
        watermarkYear: "2026",
        dateRange: "2026 — PRESENT",
        stepNumber: "05",
        role: "Book Store Management",
        company: "E-COMMERCE & DIGITAL BOOKSTORE // FULL-STACK",
        image: "/images/projects/bookstore-preview.jpg",
        githubUrl: "https://github.com/tejaswiiiiiisen",
        liveUrl: "https://tejaswiiiiiisen.github.io/BookStore/",
        description:
          "An interactive online bookstore designed to provide users with a smooth and convenient book-shopping experience. The platform allows customers to explore different book categories, discover available collections, view detailed product information, and browse books with their pricing and descriptions. It also focuses on organized product management, inventory tracking, and a user-friendly shopping experience that makes discovering and purchasing books easier.",
        bullets: [
          "Online Book Discovery",
          "Product Information Management",
          "Book Inventory Tracking",
          "Shopping Cart Management",
          "Secure Order Processing",
        ],
      },
      {
        id: "proj-laptop-assistant",
        year: "2026",
        watermarkYear: "2026",
        dateRange: "2026 — PRESENT",
        stepNumber: "06",
        role: "AI Laptop Assistant",
        company: "INTELLIGENT DESKTOP AUTOMATION // AI & PYTHON",
        image: "/images/projects/laptop-assistant-preview.jpg",
        githubUrl: "https://github.com/tejaswiiiiiisen",
        liveUrl: "https://tejaswisen.dev",
        youtubeUrl: "https://youtu.be/mbvlXdWlE0U",
        description:
          "An intelligent AI-powered desktop assistant designed to automate everyday computer operations and simplify digital workflows. It aims to handle tasks such as sending WhatsApp messages, composing and managing emails, assisting with calls, and controlling different laptop operations through simple voice or text commands. The assistant focuses on reducing repetitive manual work, improving productivity, and bringing multiple everyday tasks together into one smart interface.",
        bullets: [
          "Smart Desktop Automation",
          "WhatsApp Message Handling",
          "Email Communication Management",
          "Voice Command Execution",
          "Intelligent Task Automation",
        ],
      },
      {
        id: "proj-malik-brothers",
        year: "2026",
        watermarkYear: "2026",
        dateRange: "OCT 2025 — PRESENT",
        stepNumber: "07",
        role: "Malik Brothers",
        company: "FOOD DELIVERY & HOME SERVICES // MULTI-SERVICE PLATFORM",
        image: "/images/projects/malik-brothers-preview.jpg",
        githubUrl: "https://github.com/tejaswiiiiiisen/Malik-brothers",
        liveUrl: "https://tejaswiiiiiisen.github.io/Malik-brothers/",
        description:
          "An all-in-one digital service platform designed to connect customers with convenient food delivery and home service solutions. Users can explore different service categories, order food, request household services, and manage their service requirements through a single platform. It aims to simplify everyday needs by bringing multiple services together, providing an easy ordering experience, organized request management, and a convenient connection between customers and service providers.",
        bullets: [
          "Online Food Delivery",
          "Home Service Booking",
          "Multiple Service Categories",
          "Order Management System",
          "Customer Support Management",
        ],
      },
      {
        id: "proj-netflix",
        year: "2026",
        watermarkYear: "2026",
        dateRange: "2026 — PRESENT",
        stepNumber: "08",
        role: "Netflix Streaming Platform",
        company: "MOVIES & SERIES // STREAMING EXPERIENCE",
        image: "/images/projects/netflix-preview.svg",
        githubUrl: "https://github.com/tejaswiiiiiisen",
        liveUrl: "https://tejaswiiiiiisen.github.io/Netflixx-/",
        description:
          "A modern entertainment streaming platform inspired by popular OTT applications, designed to provide an engaging movie and web-series browsing experience. Users can explore different entertainment categories, discover movies, view posters, descriptions, and other content details through an interactive interface. The platform focuses on visually appealing layouts, organized content discovery, responsive design, and a smooth browsing experience across different screen sizes.",
        bullets: [
          "Movie Browsing Experience",
          "Dynamic Content Categories",
          "Personalized Content Discovery",
          "Movie Details Display",
          "Responsive Streaming Interface",
        ],
      },
      {
        id: "proj-03",
        year: "2025",
        watermarkYear: "2025",
        dateRange: "MAY 2025 — JUL 2025",
        stepNumber: "09",
        role: "AI Chatbot",
        company: "INTELLIGENT CONVERSATIONAL ASSISTANT",
        image: "https://mir-s3-cdn-cf.behance.net/project_modules/fs/298982144900743.6294f733cde9c.jpg",
        githubUrl: "https://github.com/tejaswiiiiiisen/devconnect-ai",
        liveUrl: "https://tejaswiiiiiisen.github.io/Ai-chatbot/",
        description:
          "An intelligent AI-powered chatbot designed to provide interactive and human-like conversational experiences. It understands user queries, processes natural language, and generates relevant responses to different questions and requests. The platform aims to provide instant assistance, reduce repetitive manual communication, and make information accessible through a simple conversational interface. It can be used for customer support, general assistance, and automated query handling.",
        bullets: [
          "Intelligent Chat Experience",
          "Smart Query Understanding",
          "Instant Response Generation",
          "Natural Language Processing",
          "Automated User Assistance",
        ],
      },
      {
        id: "proj-hostel-management",
        year: "2026",
        watermarkYear: "2026",
        dateRange: "2026 — PRESENT",
        stepNumber: "10",
        role: "Hostel Management",
        company: "CENTRALIZED HOSTEL OPERATIONS // MANAGEMENT PLATFORM",
        image: "/images/projects/hostel.jpg",
        description:
          "A smart and organized Hostel Management System developed to simplify hostel administration and student accommodation management. It enables administrators to manage student admissions, personal records, room allocation, attendance, fee payments, and pending dues. The platform provides a centralized dashboard to monitor hostel activities, maintain accurate student information, and make everyday administrative operations faster and more efficient.",
        bullets: [
          "Student Record Management",
          "Room Allocation System",
          "Fee Payment Tracking",
          "Attendance Monitoring System",
          "Hostel Administration Dashboard",
        ],
      },
    ],
  },
  {
    id: "certificates",
    name: "Certificates",
    doorColor: "#141519", // Deep Dark Charcoal
    lightAccent: "#f97316",
    shadowColor: "rgba(249, 115, 22, 0.45)",
    subtitle: "Verified industry credentials, engineering simulations, and technical accreditations.",
    skills: [
      "JPMorgan Chase & Co.",
      "Walmart Global Tech",
      "Commonwealth Bank",
      "Deloitte Analytics",
      "Google Cloud MLOps",
      "AWS Prompt Engineering",
      "Datacom Cloud",
      "Macenza Internship",
      "WordCamp Rajasthan",
    ],
    milestones: [
      {
        id: "cert-01",
        year: "2026",
        watermarkYear: "2026",
        dateRange: "JUN 2026",
        stepNumber: "01",
        role: "JPMorgan Chase & Co.",
        company: "JPMORGAN CHASE & CO. // FORAGE VERIFIED",
        bullets: [
          "Completed hands-on enterprise tasks: Project Setup, Kafka real-time streaming, and in-memory H2 database integration.",
          "Engineered REST API controllers and optimized data serialization pipeline for high-volume financial transactions.",
          "Credential ID: 2AnFWEwWqB5LT73Zp // Issued by Forage.",
        ],
        image: "/images/certificates/jpmorgan-swe.png",
        linkedinUrl: "https://www.linkedin.com/feed/foryou/",
        liveUrl: "/images/certificates/jpmorgan-swe.png",
      },
      {
        id: "cert-02",
        year: "2026",
        watermarkYear: "2026",
        dateRange: "JUN 2026",
        stepNumber: "02",
        role: "Walmart Global Tech",
        company: "WALMART GLOBAL TECH // FORAGE VERIFIED",
        bullets: [
          "Mastered advanced data structures, algorithmic performance benchmarking, and complex software architecture paradigms.",
          "Designed resilient relational database schemas and automated data munging pipelines for high-throughput retail inventory.",
          "Credential ID: 3cM8MmrSongftMEXq // Issued by Forage.",
        ],
        image: "/images/certificates/walmart-advanced-swe.jpg",
        linkedinUrl: "https://www.linkedin.com/feed/foryou/",
        liveUrl: "/images/certificates/walmart-advanced-swe.jpg",
      },
      {
        id: "cert-03",
        year: "2026",
        watermarkYear: "2026",
        dateRange: "JUN 2026",
        stepNumber: "03",
        role: "Commonwealth Bank",
        company: "COMMONWEALTH BANK // FORAGE VERIFIED",
        bullets: [
          "Modified and scaled production-grade .NET backend services and React/Redux interactive banking frontend.",
          "Executed rigorous unit testing (Cover Your Code!), refined client requests, and authored standard pull requests.",
          "Credential ID: 9XmNTWMF85sGxbobc // Issued by Forage.",
        ],
        image: "/images/certificates/commonwealth-bank-swe.png",
        linkedinUrl: "https://www.linkedin.com/feed/foryou/",
        liveUrl: "/images/certificates/commonwealth-bank-swe.png",
      },
      {
        id: "cert-04",
        year: "2026",
        watermarkYear: "2026",
        dateRange: "JUN 2026",
        stepNumber: "04",
        role: "Deloitte Analytics",
        company: "DELOITTE // FORAGE VERIFIED",
        bullets: [
          "Spearheaded enterprise data analytics, forensic data investigation, and client-ready telemetry dashboards.",
          "Analyzed high-dimensional business data to identify statistical anomalies and compliance risk indicators.",
          "Credential ID: BjwAXGAKpXQqzdu8 // Issued by Forage.",
        ],
        image: "/images/certificates/deloitte-data-analytics.png",
        linkedinUrl: "https://www.linkedin.com/feed/foryou/",
        liveUrl: "/images/certificates/deloitte-data-analytics.png",
      },
      {
        id: "cert-05",
        year: "2026",
        watermarkYear: "2026",
        dateRange: "JUL 2026",
        stepNumber: "05",
        role: "Google Cloud MLOps",
        company: "GOOGLE CLOUD ACCREDITATION",
        bullets: [
          "Earned official Google Cloud Completion Badge for Machine Learning Operations (MLOps) and Agent Platform pipelines.",
          "Implemented model evaluation benchmarks, bias detection, and production latency optimization.",
          "Credential Verified: Public Google Cloud Profile for Tejaswi Sen.",
        ],
        image: "/images/certificates/google-cloud-mlops.png",
        linkedinUrl: "https://www.linkedin.com/feed/foryou/",
        liveUrl: "/images/certificates/google-cloud-mlops.png",
      },
      {
        id: "cert-06",
        year: "2026",
        watermarkYear: "2026",
        dateRange: "JUL 2026",
        stepNumber: "06",
        role: "AWS Prompt Engineering",
        company: "AMAZON WEB SERVICES (AWS)",
        bullets: [
          "Mastered generative AI prompting strategies, few-shot contextual steering, and zero-shot reasoning frameworks.",
          "Architected token-efficient agent workflows across state-of-the-art foundation models on AWS Bedrock.",
          "Credential Verified: AWS Training & Certification Directorate.",
        ],
        image: "/images/certificates/aws-prompt-engineering.jpg",
        linkedinUrl: "https://www.linkedin.com/feed/foryou/",
        liveUrl: "/images/certificates/aws-prompt-engineering.jpg",
      },
      {
        id: "cert-07",
        year: "2026",
        watermarkYear: "2026",
        dateRange: "JUN 2026",
        stepNumber: "07",
        role: "Datacom Cloud",
        company: "DATACOM // FORAGE VERIFIED",
        bullets: [
          "Registered and deployed cloud applications with zero-trust networking and automated IAM permissions.",
          "Constructed GitHub Action CI/CD deployment workflows with multi-stage automated build checks.",
          "Credential ID: gwSbQz9taYDgdM42q // Issued by Forage.",
        ],
        image: "/images/certificates/datacom-cloud.jpg",
        linkedinUrl: "https://www.linkedin.com/feed/foryou/",
        liveUrl: "/images/certificates/datacom-cloud.jpg",
      },
      {
        id: "cert-08",
        year: "2026",
        watermarkYear: "2026",
        dateRange: "2026",
        stepNumber: "08",
        role: "Macenza Internship",
        company: "MACENZA // LEADERSHIP & CLIENT OPS",
        bullets: [
          "Successfully completed intensive 90-days leadership internship demonstrating team management and client-facing skills.",
          "Actively led operational workflows, coordinated cross-functional meetings, and maintained stellar communications.",
          "Certificate No.: MAC/CET/2026/26 // Signed by HR Manager Divya Gahlot.",
        ],
        image: "/images/certificates/macenza-internship.jpg",
        linkedinUrl: "https://www.linkedin.com/feed/foryou/",
        liveUrl: "/images/certificates/macenza-internship.jpg",
      },
      {
        id: "cert-09",
        year: "2026",
        watermarkYear: "2026",
        dateRange: "OCT 2026",
        stepNumber: "09",
        role: "WordCamp Rajasthan",
        company: "WORDCAMP RAJASTHAN // RIC JAIPUR",
        bullets: [
          "Attended first-ever WordCamp Rajasthan held at Rajasthan International Centre (RIC), Jaipur.",
          "Engaged in advanced sessions covering full-site editing, modern PHP/Gutenberg architectures, and open-source contributions.",
          "Awarded with appreciation by Lead Organizer Anand Upadhyay.",
        ],
        image: "/images/certificates/wordcamp-rajasthan.jpg",
        linkedinUrl: "https://www.linkedin.com/feed/foryou/",
        liveUrl: "/images/certificates/wordcamp-rajasthan.jpg",
      },
    ],
  },
  {
    id: "experience",
    name: "Experience",
    doorColor: "#9a3412", // Deep Rust-Orange
    lightAccent: "#fb923c",
    shadowColor: "rgba(234, 88, 12, 0.5)",
    subtitle: "Professional engineering trajectory, tech leadership roles, and client milestones.",
    skills: ["Full Stack Web Applications", "HRMS & Hotel Management Systems", "E-Commerce & Admin Dashboards", "REST APIs & Database Architecture"],
    milestones: [
      {
        id: "exp-macenza",
        year: "2026",
        watermarkYear: "2026",
        dateRange: "JUL 2026 – OCT 2026",
        stepNumber: "01",
        role: "Full Stack Developer Intern (90 Days)",
        company: "MACENZA // ENTERPRISE SOFTWARE & WEB",
        bullets: [
          "Worked as a Full Stack Developer Intern at Macenza for 3 months (90 days), from July 2026 to October 2026. During this internship, I gained hands-on experience in developing real-world web applications and working on various software development projects, including an HRMS (Human Resource Management System) and a Hotel Management System.",
          "I also worked on E-commerce Development, Admin Dashboard Development, REST API Development, Database Management, User Authentication & Authorization, and Responsive Web Design. My responsibilities involved developing frontend interfaces, implementing backend functionality, integrating APIs, managing databases, handling user roles and permissions, and troubleshooting technical issues.",
          "I gained practical exposure to the software development lifecycle, project structuring, debugging, and understanding business requirements. This internship helped me strengthen my technical knowledge, improve my problem-solving abilities, and gain experience in building functional, scalable, and user-friendly web applications.",
        ],
        image: "/images/experience/macenza-internship-ceremony.jpg",
        linkedinUrl: "https://www.linkedin.com/feed/foryou/",
        liveUrl: "/images/certificates/macenza-internship.jpg",
      },
      {
        id: "exp-macenza-modules",
        year: "2026",
        watermarkYear: "2026",
        dateRange: "JUL 2026 – OCT 2026 (90 DAYS)",
        stepNumber: "02",
        role: "Full Stack Developer Intern – Macenza",
        company: "DETAILED APPLICATION MODULES & SDLC BREAKDOWN",
        bullets: [
          "1. HRMS (Human Resource Management System): Automated employee operations, records, Super Admin/Admin/Employee RBAC, attendance & leave records, and workflow dashboards.",
          "2. Hotel Management System: Digital operations for room management, bookings, customer records, check-in/out pipelines, and frontend/backend integration.",
          "3. E-commerce Development & Admin Dashboards: Product catalogs, administrative tools, dynamic metrics, and responsive interfaces.",
          "4. REST APIs, Databases & Auth: Node.js/Express.js CRUD endpoints, relational schema design, secure sessions, and role-based access control.",
        ],
        modules: [
          {
            title: "1. HRMS (Human Resource Management System)",
            desc: "Worked on developing an HRMS application designed to simplify and automate human resource operations. My role involved developing employee management features, handling employee records, implementing role-based access for Super Admin, Admin, and Employees, managing attendance and leave records, and working on dashboard functionalities. I also contributed to backend operations, database management, and improving the overall application workflow.",
          },
          {
            title: "2. Hotel Management System",
            desc: "Contributed to the development of a Hotel Management System focused on managing hotel operations digitally. My responsibilities included developing modules for room management, booking management, customer records, check-in and check-out operations, and user role management. I also worked on backend functionality, database operations, form handling, and connecting frontend interfaces with server-side features.",
          },
          {
            title: "3. E-commerce Development",
            desc: "Worked on e-commerce application functionality, including product listing, product information management, category organization, and shopping-related features. My role involved implementing application logic, handling product data, managing database operations, and developing responsive interfaces for a better user experience.",
          },
          {
            title: "4. Admin Dashboard Development",
            desc: "Developed and improved administrative dashboard interfaces for managing application data and operations. Worked on displaying dynamic information, organizing management sections, handling user-related data, and implementing dashboard functionalities to make administrative tasks easier and more efficient.",
          },
          {
            title: "5. REST API Development",
            desc: "Worked on developing and integrating RESTful APIs using Node.js and Express.js. My responsibilities included creating API endpoints, handling HTTP requests and responses, implementing CRUD operations, processing JSON data, managing routes, and connecting backend services with frontend applications.",
          },
          {
            title: "6. Database Management",
            desc: "Worked with database operations, including designing data structures, storing and retrieving records, updating information, and managing application data. Focused on maintaining organized data, implementing CRUD functionality, and ensuring smooth communication between backend applications and databases.",
          },
          {
            title: "7. Authentication & Authorization",
            desc: "Worked on user authentication and authorization functionality, including login and registration workflows, handling user credentials, managing sessions or authentication mechanisms, and implementing role-based access control to ensure users could access the appropriate application features.",
          },
        ],
        linkedinUrl: "https://www.linkedin.com/feed/foryou/",
        liveUrl: "/images/certificates/macenza-internship.jpg",
      },
    ],
  },

];

export default function DoorsPortal() {
  const { phase: transitionPhase, enter, exit, reducedMotion } = useDoorTransition();
  const [hoveredDoor, setHoveredDoor] = useState<string | null>(null);
  const [activeDoorId, setActiveDoorId] = useState<string | null>(null);
  const [zoomOrigin, setZoomOrigin] = useState<{ x: number; y: number }>({ x: 50, y: 50 });

  // Track the active milestone inside the door
  const [activeMilestoneIndex, setActiveMilestoneIndex] = useState<number>(0);
  const activeMilestoneIndexRef = useRef(0);
  const updateActiveMilestoneIndex = useCallback((index: number) => {
    if (activeMilestoneIndexRef.current === index) return;
    activeMilestoneIndexRef.current = index;
    setActiveMilestoneIndex(index);
  }, []);
  const [isProjectVideoRevealed, setIsProjectVideoRevealed] = useState(false);
  const bodyOverflowRef = useRef<string | null>(null);
  const touchGestureRef = useRef<{ x: number; y: number; doorId: string } | null>(null);

  const doorsContainerRef = useRef<HTMLDivElement | null>(null);
  const rightScrollContainerRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
  const leftCardRef = useRef<HTMLDivElement | null>(null);
  const savedScrollYRef = useRef<number>(0);

  const activeCategory =
    doorCategories.find((c) => c.id === activeDoorId) || doorCategories[0];
  const milestones = activeCategory.milestones;
  const currentMilestone = milestones[activeMilestoneIndex] || milestones[0];

  // Targeted Door Click Transition
  const handleEnterDoor = (
    e: React.MouseEvent<HTMLDivElement>,
    category: DoorCategory
  ) => {
    if (transitionPhase !== "idle" && transitionPhase !== "returning") return;

    savedScrollYRef.current = window.scrollY;

    if (doorsContainerRef.current) {
      const containerRect = doorsContainerRef.current.getBoundingClientRect();
      const doorRect = e.currentTarget.getBoundingClientRect();

      // Compute exact center coordinates of the clicked door
      const originXPercent =
        ((doorRect.left + doorRect.width / 2 - containerRect.left) / containerRect.width) * 100;
      const originYPercent =
        ((doorRect.top + doorRect.height / 2 - containerRect.top) / containerRect.height) * 100;

      setZoomOrigin({ x: originXPercent, y: originYPercent });
    }

    const didStart = enter(() => {
      // Reset the inner door scroll while the full black veil is up without jumping the main page.
      if (rightScrollContainerRef.current) rightScrollContainerRef.current.scrollTop = 0;
    });
    if (!didStart) return;

    const currentOverflow = document.body.style.overflow;
    bodyOverflowRef.current = currentOverflow === "hidden" ? "" : currentOverflow;
    setHoveredDoor(null);
    setActiveDoorId(category.id);
    updateActiveMilestoneIndex(0);
  };

  // Exit back out of the SAME door
  const handleBackToDoors = useCallback(() => {
    exit(() => {
      // Put the doorway back under the camera while the screen is still fully black.
      const body = document.body;
      body.style.overflow = bodyOverflowRef.current ?? "";
      body.classList.remove("door-open");
      const doorsSection = document.getElementById("doors-portal");
      if (doorsSection) {
        doorsSection.scrollIntoView({ behavior: "instant", block: "start" });
      } else if (savedScrollYRef.current > 0) {
        window.scrollTo({ top: savedScrollYRef.current, behavior: "instant" });
      }
    }, () => {
      setHoveredDoor(null);
      setActiveDoorId(null);
      updateActiveMilestoneIndex(0);
    });
  }, [exit, updateActiveMilestoneIndex]);

  // Lock body scroll and intercept all wheel/touch/keyboard scrolling when inside door
  useEffect(() => {
    const body = document.body;
    if (transitionPhase === "idle" || transitionPhase === "returning") {
      if (bodyOverflowRef.current !== null) {
        body.style.overflow = bodyOverflowRef.current;
        if (transitionPhase === "idle") bodyOverflowRef.current = null;
      } else {
        body.style.overflow = "";
      }
      body.classList.remove("door-open");
      return;
    }

    body.style.overflow = "hidden";
    body.classList.add("door-open");

    if (transitionPhase === "inside") {

      // Global wheel listener - wherever user scrolls on the screen, ONLY the right cards container scrolls
      const handleGlobalWheel = (e: WheelEvent) => {
        // ALWAYS prevent default so the outer window / main website NEVER scrolls
        e.preventDefault();

        if (rightScrollContainerRef.current) {
          rightScrollContainerRef.current.scrollTop += e.deltaY;
        }
      };

      // Keyboard navigation support
      const handleGlobalKeyDown = (e: KeyboardEvent) => {
        if (!rightScrollContainerRef.current) return;
        if (e.key === "ArrowDown" || e.key === "PageDown" || (e.key === " " && !e.shiftKey)) {
          e.preventDefault();
          rightScrollContainerRef.current.scrollTop += 120;
        } else if (e.key === "ArrowUp" || e.key === "PageUp" || (e.key === " " && e.shiftKey)) {
          e.preventDefault();
          rightScrollContainerRef.current.scrollTop -= 120;
        } else if (e.key === "Escape") {
          handleBackToDoors();
        }
      };

      // Touch drag navigation support
      let touchStartY = 0;
      const handleTouchStart = (e: TouchEvent) => {
        touchStartY = e.touches[0].clientY;
      };

      const handleTouchMove = (e: TouchEvent) => {
        const currentY = e.touches[0].clientY;
        const deltaY = touchStartY - currentY;
        touchStartY = currentY;

        // If swiping anywhere outside the right container, forward touch scroll
        if (
          rightScrollContainerRef.current &&
          !rightScrollContainerRef.current.contains(e.target as Node)
        ) {
          e.preventDefault();
          rightScrollContainerRef.current.scrollTop += deltaY;
        }
      };

      window.addEventListener("wheel", handleGlobalWheel, { passive: false });
      window.addEventListener("keydown", handleGlobalKeyDown);
      window.addEventListener("touchstart", handleTouchStart, { passive: true });
      window.addEventListener("touchmove", handleTouchMove, { passive: false });

      return () => {
        window.removeEventListener("wheel", handleGlobalWheel);
        window.removeEventListener("keydown", handleGlobalKeyDown);
        window.removeEventListener("touchstart", handleTouchStart);
        window.removeEventListener("touchmove", handleTouchMove);
      };
    }
  }, [transitionPhase]);

  useEffect(() => {
    const onCloseDoor = () => {
      handleBackToDoors();
    };
    const onOpenDoor = (event: Event) => {
      const customEvent = event as CustomEvent<{ id?: string }>;
      const targetId = customEvent.detail?.id || "projects";
      const targetCategory = doorCategories.find((c) => c.id === targetId);
      if (!targetCategory || transitionPhase !== "idle") return;

      savedScrollYRef.current = window.scrollY;
      setZoomOrigin({ x: 20, y: 50 });

      const didStart = enter(() => {
        if (rightScrollContainerRef.current) rightScrollContainerRef.current.scrollTop = 0;
      });
      if (!didStart) return;

      const currentOverflow = document.body.style.overflow;
      bodyOverflowRef.current = currentOverflow === "hidden" ? "" : currentOverflow;
      setHoveredDoor(null);
      setActiveDoorId(targetCategory.id);
      updateActiveMilestoneIndex(0);
    };

    window.addEventListener("close-door-portal", onCloseDoor);
    window.addEventListener("open-door-portal", onOpenDoor);
    return () => {
      window.removeEventListener("close-door-portal", onCloseDoor);
      window.removeEventListener("open-door-portal", onOpenDoor);
    };
  }, [enter, handleBackToDoors, transitionPhase, updateActiveMilestoneIndex]);

  useEffect(() => () => {
    if (bodyOverflowRef.current !== null) {
      document.body.style.overflow = bodyOverflowRef.current;
      bodyOverflowRef.current = null;
    }
    document.body.classList.remove("door-open");
  }, []);

  // Auto-advance Projects & Certificates every 5.5s & switch on mouse wheel scroll
  useEffect(() => {
    if (
      (transitionPhase !== "inside" && transitionPhase !== "revealing") ||
      activeCategory.id === "experience" ||
      milestones.length <= 1
    ) {
      return;
    }

    let lastWheelTime = 0;
    const onWheel = (e: WheelEvent) => {
      const now = performance.now();
      if (now - lastWheelTime < 450) return;
      const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (Math.abs(delta) < 4) return;
      lastWheelTime = now;
      if (delta > 0) {
        updateActiveMilestoneIndex((activeMilestoneIndexRef.current + 1) % milestones.length);
      } else {
        updateActiveMilestoneIndex(
          (activeMilestoneIndexRef.current - 1 + milestones.length) % milestones.length
        );
      }
    };

    window.addEventListener("wheel", onWheel, { passive: true });
    return () => window.removeEventListener("wheel", onWheel);
  }, [transitionPhase, activeCategory.id, milestones.length, updateActiveMilestoneIndex]);

  useEffect(() => {
    if (transitionPhase !== "inside" || activeCategory.id === "experience" || milestones.length <= 1) {
      return;
    }
    const timer = window.setInterval(() => {
      updateActiveMilestoneIndex((activeMilestoneIndexRef.current + 1) % milestones.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [transitionPhase, activeCategory.id, milestones.length, activeMilestoneIndex, updateActiveMilestoneIndex]);

  // Butter-smooth Lenis internal scrolling for Experience timeline without hijacking main viewport
  useEffect(() => {
    const root = rightScrollContainerRef.current;
    if (!root || activeCategory.id !== "experience" || transitionPhase !== "inside") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const content = root.firstElementChild as HTMLElement | null;
    if (!content) return;

    const innerLenis = new Lenis({
      wrapper: root,
      content,
      lerp: 0.08,
      smoothWheel: true,
    });

    let rafId = 0;
    const raf = (time: number) => {
      innerLenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      innerLenis.destroy();
    };
  }, [activeCategory.id, transitionPhase]);

  // Track the focused timeline card only when it crosses the observer band.
  useEffect(() => {
    const root = rightScrollContainerRef.current;
    if (!root || transitionPhase !== "inside") return;

    const observer = new IntersectionObserver((entries) => {
      let mostVisible: IntersectionObserverEntry | null = null;
      for (const entry of entries) {
        if (entry.isIntersecting && (!mostVisible || entry.intersectionRatio > mostVisible.intersectionRatio)) {
          mostVisible = entry;
        }
      }
      if (!mostVisible) return;
      const index = Number((mostVisible.target as HTMLElement).dataset.milestoneIndex);
      if (Number.isInteger(index)) updateActiveMilestoneIndex(index);
    }, {
      root,
      rootMargin: "-38% 0px -38% 0px",
      threshold: [0, 0.1, 0.25, 0.5, 0.75, 1],
    });

    milestones.forEach((milestone) => {
      const card = cardRefs.current[milestone.id];
      if (card) observer.observe(card);
    });
    return () => observer.disconnect();
  }, [milestones, transitionPhase, updateActiveMilestoneIndex]);

  // Scroll to a specific milestone
  const scrollToMilestone = (index: number) => {
    updateActiveMilestoneIndex(index);
    const m = milestones[index];
    if (m && cardRefs.current[m.id]) {
      cardRefs.current[m.id]?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  };

  return (
    <section
      id="doors-portal"
      className={`relative w-full min-h-screen bg-[#050505] text-white overflow-hidden select-none ${
        transitionPhase !== "idle"
          ? "z-[9999]"
          : "z-20"
      }`}
    >
      {/* Subtle dark vignette + warm orange ambient rim light behind the arches */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_55%_at_50%_58%,rgba(234,88,12,0.14)_0%,rgba(154,52,18,0.06)_48%,transparent_75%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,transparent_48%,rgba(0,0,0,0.8)_100%)]" />
      <MagicalFoliage />

      {/* =========================================================================
         SCREEN 1: 4-DOOR HERO SCREEN WITH TARGETED ZOOM (ALWAYS MOUNTED FOR REVERSIBILITY)
         ========================================================================= */}
      <motion.div
        ref={doorsContainerRef}
        animate={{
          opacity: transitionPhase === "idle" || transitionPhase === "returning" ? 1 : 0,
          scale: transitionPhase === "idle" || transitionPhase === "returning" ? 1 : reducedMotion ? 1 : 5.2,
        }}
        transition={{
          duration: reducedMotion ? 0.22 : transitionPhase === "returning" ? DOOR_TRANSITION_TIMING.returnZoom / 1000 : DOOR_TRANSITION_TIMING.enterZoom / 1000,
          ease: [0.22, 1, 0.36, 1],
          opacity: { duration: reducedMotion ? 0.22 : 0.3 },
        }}
        style={{
          transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
          backfaceVisibility: "hidden",
          willChange: transitionPhase === "entering" || transitionPhase === "threshold" || transitionPhase === "void" || transitionPhase === "returning" ? "transform, opacity" : "auto",
          pointerEvents: transitionPhase === "idle" || transitionPhase === "returning" ? "auto" : "none",
        }}
        className="relative z-20 mx-auto max-w-7xl flex flex-col items-center justify-center min-h-screen py-24 px-4 sm:px-8"
      >
        {/* Header */}
        <div className="text-center mb-14 sm:mb-16 relative z-10">
          <h2 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.95)]">
            Magic happens behind the doors
          </h2>
          <p className="mt-3 text-xs sm:text-sm text-amber-300/75 max-w-md mx-auto font-normal tracking-wide drop-shadow-[0_0_12px_rgba(245,158,11,0.45)]">
            Hover to crack open and reveal capabilities, or click to enter the dedicated project room.
          </p>
        </div>

        {/* 3 Minimalist Rounded-Arch 3D Mystical Gates Side-by-Side */}
        <div className="relative w-full max-w-5xl mx-auto px-4">
          {/* Volumetric ground fog & dark shadowing anchoring the gates to the floor */}
          <div className="pointer-events-none absolute -bottom-8 left-1/2 -translate-x-1/2 w-[108%] h-24 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(234,88,12,0.22)_0%,rgba(124,45,18,0.12)_42%,rgba(0,0,0,0.95)_75%,transparent_100%)] blur-xl" />

          <div className="relative z-10 w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
          {doorCategories.map((cat) => {
            const isHovered = hoveredDoor === cat.id;
            const isThisActiveDoor = activeDoorId === cat.id;

            const isDoorOpening = !reducedMotion && ["entering", "threshold", "void", "revealing", "inside", "exit-void"].includes(transitionPhase);
            const isDoorCracking = !reducedMotion && (isHovered || (isThisActiveDoor && transitionPhase === "entering"));
            const doorRotation = isThisActiveDoor && isDoorOpening ? -82 : isHovered && !reducedMotion ? -22 : 0;

            const doorSurfaceGradient =
              cat.id === "projects"
                ? "radial-gradient(ellipse 85% 65% at 50% 22%, rgba(251, 191, 36, 0.94) 0%, rgba(234, 88, 12, 0.9) 42%, rgba(88, 28, 6, 0.96) 82%, #1a0802 100%)"
                : cat.id === "certificates"
                ? "radial-gradient(ellipse 80% 70% at 50% 48%, rgba(28, 30, 36, 0.98) 0%, rgba(12, 13, 17, 0.99) 62%, #040406 100%)"
                : "radial-gradient(ellipse 85% 65% at 50% 34%, rgba(217, 102, 39, 0.92) 0%, rgba(154, 52, 18, 0.94) 48%, rgba(58, 18, 6, 0.98) 85%, #160602 100%)";

            const outerAuraShadow =
              cat.id === "projects"
                ? "0 0 70px rgba(245, 158, 11, 0.38), 0 32px 65px rgba(0, 0, 0, 0.98)"
                : cat.id === "certificates"
                ? "0 0 60px rgba(249, 115, 22, 0.28), 0 32px 65px rgba(0, 0, 0, 0.98)"
                : "0 0 65px rgba(234, 88, 12, 0.34), 0 32px 65px rgba(0, 0, 0, 0.98)";

            const outerBorderClass =
              cat.id === "projects"
                ? "border-[#2a1808] ring-1 ring-amber-500/35"
                : cat.id === "certificates"
                ? "border-[#16171c] ring-1 ring-orange-500/30"
                : "border-[#281309] ring-1 ring-orange-600/35";

            const barStyle =
              cat.id === "projects"
                ? "bg-gradient-to-r from-[#78350f] via-[#d97706] to-[#78350f] border-[#fbbf24]/75 text-[#fffbeb] shadow-[inset_0_1px_1px_rgba(254,240,138,0.45),inset_0_-2px_6px_rgba(69,26,3,0.9),0_6px_18px_rgba(0,0,0,0.9),0_0_18px_rgba(245,158,11,0.45)]"
                : cat.id === "certificates"
                ? "bg-gradient-to-r from-[#09090b] via-[#1f130c] to-[#09090b] border-[#f97316]/65 text-[#ffedd5] shadow-[inset_0_1px_1px_rgba(251,146,60,0.28),inset_0_-2px_6px_rgba(0,0,0,0.95),0_6px_18px_rgba(0,0,0,0.95),0_0_16px_rgba(249,115,22,0.35)]"
                : "bg-gradient-to-r from-[#431407] via-[#9a3412] to-[#431407] border-[#fb923c]/65 text-[#ffedd5] shadow-[inset_0_1px_1px_rgba(253,186,116,0.35),inset_0_-2px_6px_rgba(28,10,3,0.95),0_6px_18px_rgba(0,0,0,0.9),0_0_16px_rgba(234,88,12,0.38)]";

                return (
                  <div
                    key={cat.id}
                    onMouseEnter={() => setHoveredDoor(cat.id)}
                    onPointerEnter={() => setHoveredDoor(cat.id)}
                    onPointerMove={() => {
                      if (hoveredDoor !== cat.id) setHoveredDoor(cat.id);
                    }}
                    onMouseLeave={() => setHoveredDoor(null)}
                    onTouchStart={(e) => {
                      setHoveredDoor(cat.id);
                      const touch = e.touches[0];
                      if (touch) {
                        touchGestureRef.current = { x: touch.clientX, y: touch.clientY, doorId: cat.id };
                      }
                    }}
                    onTouchMove={() => {
                      if (hoveredDoor !== cat.id) setHoveredDoor(cat.id);
                    }}
                    onTouchEnd={(e) => {
                      const start = touchGestureRef.current;
                      touchGestureRef.current = null;
                      if (!start || start.doorId !== cat.id) return;
                      const touch = e.changedTouches[0];
                      if (!touch) return;
                      const dx = Math.abs(touch.clientX - start.x);
                      const dy = Math.abs(touch.clientY - start.y);
                      // Open door on tap or horizontal finger swipe anywhere on the door, without hijacking vertical page scroll
                      if (dy < 16 || dx > dy) {
                        e.preventDefault();
                        handleEnterDoor(e as unknown as React.MouseEvent<HTMLDivElement>, cat);
                      }
                    }}
                    onClick={(e) => handleEnterDoor(e, cat)}
                    className="group relative z-30 flex flex-col items-center cursor-pointer select-none pointer-events-auto touch-manipulation"
                    style={{ perspective: 1200 }}
                  >
                    {/* Floating Skills Tooltip (Revealed on hover) */}
                    <AnimatePresence>
                      {isHovered && transitionPhase === "idle" && (
                        <motion.div
                          initial={{ opacity: 0, y: 12, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 8, scale: 0.95 }}
                          transition={{ duration: 0.2 }}
                          className="absolute -top-28 left-1/2 -translate-x-1/2 w-64 z-40 p-3 rounded-2xl bg-black/95 border border-amber-500/35 backdrop-blur-xl shadow-[0_12px_32px_rgba(0,0,0,0.95)] pointer-events-none"
                        >
                          <div className="text-[10px] font-mono uppercase tracking-widest text-neutral-400 mb-1 flex items-center gap-1.5">
                            <span
                              className="w-1.5 h-1.5 rounded-full"
                              style={{ backgroundColor: cat.lightAccent }}
                            />
                            <span>{cat.name}</span>
                          </div>
                          <ul className="text-xs text-neutral-200 space-y-1">
                            {cat.skills.map((s, sIdx) => (
                              <li key={sIdx} className="flex items-center gap-1.5">
                                <span
                                  className="w-1.5 h-1.5 rounded-full"
                                  style={{ backgroundColor: cat.lightAccent }}
                                />
                                <span className="truncate">{s}</span>
                              </li>
                            ))}
                          </ul>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Outer Rounded-Arch Gate Frame (Dark iron & bronze architectural border) */}
                    <div
                      className={`relative w-full aspect-[1/1.95] max-w-[245px] rounded-t-full bg-[#060608] p-2.5 border-[6px] overflow-hidden ${outerBorderClass}`}
                      style={{ boxShadow: outerAuraShadow }}
                    >
                      {/* Flat 2D hit-target overlay so 3D rotateY(-22deg) never breaks hover/click/touch on any edge */}
                      <div className="absolute inset-0 z-40 rounded-t-full pointer-events-auto" aria-hidden="true" />
                      {/* Dark glowing doorway interior behind the door */}
                      <div
                        className="pointer-events-none absolute inset-0 rounded-t-full bg-gradient-to-b from-black via-[#0a0807] to-black flex items-center justify-center"
                        style={{
                          boxShadow: "inset 0 0 20px rgba(0,0,0,0.95)",
                        }}
                      >
                        <div
                          className="w-24 h-48 rounded-full blur-xl transition-opacity duration-300"
                          style={{
                            backgroundColor: cat.lightAccent,
                            opacity: isDoorCracking ? 0.55 : 0,
                          }}
                        />
                      </div>

                      {/* 3D Swing Door Panel on Left Hinge (GPU-composited transform only) */}
                      <motion.div
                        animate={{
                          rotateY: doorRotation,
                        }}
                        transition={{
                          duration: reducedMotion ? 0.22 : transitionPhase === "returning" ? 0.45 : 0.85,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        style={{
                          transformOrigin: "left center",
                          transformStyle: "preserve-3d",
                          backfaceVisibility: "hidden",
                          willChange: isHovered || isThisActiveDoor || transitionPhase !== "idle" ? "transform" : "auto",
                          background: doorSurfaceGradient,
                          boxShadow:
                            cat.id === "certificates"
                              ? "inset 0 0 32px rgba(249, 115, 22, 0.28)"
                              : "inset 0 2px 22px rgba(255, 215, 130, 0.2)",
                        }}
                        className="pointer-events-none relative w-full h-full rounded-t-full shadow-[0_10px_25px_rgba(0,0,0,0.85)] border border-amber-500/25 flex flex-col items-center justify-end pb-14 px-3 overflow-hidden"
                      >
                        {/* Intricate Ancient Runes, Scrollwork & Energy Line SVG Overlay */}
                        <svg
                          viewBox="0 0 200 400"
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 w-full h-full gate-rune-pulse"
                          fill="none"
                        >
                          {/* Ornate outer arch trim & geometric filigree */}
                          <path
                            d="M16 392 L16 120 A84 84 0 0 1 184 120 L184 392"
                            stroke={cat.id === "certificates" ? "rgba(249,115,22,0.45)" : "rgba(251,191,36,0.38)"}
                            strokeWidth="1.5"
                          />
                          <path
                            d="M24 392 L24 124 A76 76 0 0 1 176 124 L176 392"
                            stroke={cat.id === "certificates" ? "rgba(251,146,60,0.28)" : "rgba(254,240,138,0.25)"}
                            strokeWidth="1"
                            strokeDasharray="4 4"
                          />

                          {/* Keystone sigil at the top arch */}
                          <polygon
                            points="100,24 108,38 100,52 92,38"
                            stroke={cat.id === "certificates" ? "#fb923c" : "#fde047"}
                            strokeWidth="1.2"
                            fill={cat.id === "certificates" ? "rgba(249,115,22,0.18)" : "rgba(251,191,36,0.2)"}
                          />
                          <circle
                            cx="100"
                            cy="95"
                            r="26"
                            stroke={cat.id === "certificates" ? "rgba(249,115,22,0.35)" : "rgba(253,224,71,0.26)"}
                            strokeWidth="1"
                            strokeDasharray="3 3"
                          />

                          {/* Runic energy lines & ancient glyphs down the center/sides */}
                          <path
                            d="M100 66 L100 228 M72 130 L100 156 L128 130 M68 186 L100 212 L132 186"
                            stroke={cat.id === "certificates" ? "rgba(251,146,60,0.42)" : "rgba(254,243,199,0.24)"}
                            strokeWidth="1.1"
                          />
                          <path
                            d="M42 155 L52 165 L42 175 M158 155 L148 165 L158 175 M42 225 L52 235 L42 245 M158 225 L148 235 L158 245"
                            stroke={cat.id === "certificates" ? "rgba(249,115,22,0.5)" : "rgba(251,191,36,0.34)"}
                            strokeWidth="1.2"
                          />
                        </svg>

                        {/* Lower-third metallic textured bar + ornate glowing golden handle on right */}
                        <div className="relative z-10 w-full max-w-[180px] mb-4">
                          {/* Ornate glowing golden handle on the right side of the bar */}
                          <div className="absolute right-1.5 -top-4 flex items-center gap-1 z-20">
                            <div className="w-6 h-2 rounded-full bg-gradient-to-r from-[#fef08a] via-[#fbbf24] to-[#b45309] shadow-[0_0_12px_rgba(251,191,36,0.95)] border border-[#fef3c7]/75 flex items-center justify-end pr-0.5">
                              <span className="w-1 h-1 rounded-full bg-white/90" />
                            </div>
                          </div>

                          <div
                            className={`w-full py-1.5 px-3 rounded-[4px] border text-center backdrop-blur-sm ${barStyle}`}
                          >
                            <span
                              className={`font-semibold text-[10px] sm:text-[11px] uppercase tracking-[0.22em] block truncate ${
                                cat.id === "certificates"
                                  ? "text-orange-300 drop-shadow-[0_0_8px_rgba(249,115,22,0.85)]"
                                  : "drop-shadow-[0_0_6px_rgba(251,191,36,0.5)]"
                              }`}
                            >
                              {cat.name}
                            </span>
                          </div>
                        </div>
                      </motion.div>
                    </div>

                    {/* Bottom Golden-Orange Glowing Labels */}
                    <div className="mt-4 text-center">
                      <span className="text-sm font-semibold text-amber-200 tracking-wide drop-shadow-[0_0_10px_rgba(245,158,11,0.55)] group-hover:text-amber-300 transition-colors">
                        {cat.name}
                      </span>
                      <span className="block text-[11px] font-mono text-amber-400/75 mt-0.5 drop-shadow-[0_0_8px_rgba(245,158,11,0.45)]">
                        Click to enter ➔
                      </span>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      </motion.div>

      {/* Featured Isabella project shown below the doors on the landing view */}
      <div className="relative z-10 w-full px-0 pb-20 mt-4 sm:mt-6">
        <div className="w-full rounded-none border-y border-amber-400/35 bg-[#08080a] p-3 shadow-[0_0_42px_rgba(245,158,11,0.12),0_28px_80px_rgba(0,0,0,0.7)] sm:p-4 lg:p-5">
          <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-[0.9fr_1.1fr] lg:gap-7">
          <div className="flex flex-col overflow-hidden rounded-[28px] border border-amber-400/35 bg-[#09090b] shadow-[0_0_35px_rgba(245,158,11,0.12),0_24px_70px_rgba(0,0,0,0.65)]">
            <div className="relative block aspect-video min-h-[240px] overflow-hidden bg-black ring-1 ring-inset ring-amber-300/20 lg:aspect-auto lg:flex-1">
              <video
                src={asset("/videos/isabella-project.mp4")}
                aria-label="Isabella AI desktop voice assistant project video"
                autoPlay
                loop
                muted={!isProjectVideoRevealed}
                playsInline
                preload="auto"
                className={`absolute inset-0 h-full w-full object-cover transition-all duration-500 ${
                  isProjectVideoRevealed ? "blur-0 scale-100" : "scale-[1.02] blur-[3px]"
                }`}
              />
              {!isProjectVideoRevealed && (
                <div className="absolute inset-0 flex flex-wrap items-center justify-center gap-3 bg-black/25 px-4">
                  <HoldButton
                    onHold={() => setIsProjectVideoRevealed(true)}
                    holdTime={1500}
                    releaseTime={200}
                    resetAfter={1200}
                    waveAmplitude={6}
                    fillColor="#B7471F"
                    backgroundColor="#18181b"
                    doneLabel="Playing Video"
                    ariaLabel="Hold to play Isabella AI project video"
                    className="px-6 py-3 font-mono text-xs font-bold uppercase tracking-[0.18em] shadow-[0_0_28px_rgba(183,71,31,0.45)]"
                  >
                    ▶ Hold to Play
                  </HoldButton>
                  <HoldButton
                    onHold={() => window.open("https://www.youtube.com/shorts/mbvlXdWlE0U", "_blank", "noopener,noreferrer")}
                    holdTime={1500}
                    releaseTime={200}
                    resetAfter={1200}
                    waveAmplitude={6}
                    fillColor="#B7471F"
                    backgroundColor="#18181b"
                    doneLabel="Opening Shorts"
                    ariaLabel="Hold to watch Isabella AI Shorts"
                    className="px-6 py-3 font-mono text-xs font-bold uppercase tracking-[0.18em] shadow-[0_0_24px_rgba(183,71,31,0.35)]"
                  >
                    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
                    Shorts
                  </HoldButton>
                </div>
              )}
            </div>
          </div>
          <div className="flex flex-col p-6 sm:p-8 lg:p-10">
              <div className="mb-3 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-amber-400">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400 shadow-[0_0_10px_#fbbf24]" />
                Featured desktop project
              </div>
              <h3 className="text-2xl font-bold leading-tight tracking-tight text-white sm:text-3xl lg:text-[2.5rem]">
                Isabella AI <span className="text-amber-400">— Desktop Voice Assistant</span>
              </h3>
              <p className="mt-5 flex-1 text-sm leading-7 text-neutral-300 sm:text-[15px] sm:leading-8">
                Built a standalone, Siri-inspired desktop voice assistant designed to run quietly in the Windows background outside the browser environment. Engineered with an interactive glowing orb UI, natural voice recognition, and speech synthesis, Isabella converts spoken commands into real-time OS-level actions—including launching applications, searching local files, sending WhatsApp messages and voice calls, automating Gmail workflows, playing YouTube media, checking weather updates, and executing system controls like shutdown. Integrated AI-driven intent parsing with system tray background execution and global shortcut activation for seamless, hands-free productivity.
              </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {["Python", "Voice Recognition", "AI Automation", "Windows Desktop"].map((tag) => (
                <span key={tag} className="rounded-full border border-amber-400/20 bg-black/40 px-3 py-1.5 font-mono text-[10px] text-neutral-200">
                  {tag}
                </span>
              ))}
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href="https://youtu.be/mbvlXdWlE0U?si=NRzx0dEeqyGPfEwW"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 px-6 py-3 text-xs font-bold uppercase tracking-wider text-black shadow-[0_8px_24px_rgba(245,158,11,0.28)] transition hover:brightness-110 hover:shadow-[0_8px_28px_rgba(245,158,11,0.45)]"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
                YouTube
              </a>
              <HoldButton
                onHold={() => window.open("https://www.youtube.com/shorts/mbvlXdWlE0U", "_blank", "noopener,noreferrer")}
                holdTime={1500}
                releaseTime={200}
                resetAfter={1200}
                waveAmplitude={6}
                fillColor="#B7471F"
                backgroundColor="#18181b"
                doneLabel="Opening Shorts"
                ariaLabel="Hold to watch Isabella AI Shorts"
                className="px-6 py-3 text-xs font-bold uppercase tracking-wider shadow-[0_8px_24px_rgba(183,71,31,0.28)]"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
                Shorts
              </HoldButton>
              <a
                href="https://github.com/tejaswiiiiiisen"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/[0.03] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:border-amber-400/50 hover:bg-amber-400/[0.08]"
              >
                <Github className="h-4 w-4" />
                GitHub
              </a>
            </div>
          </div>
        </div>
        </div>
      </div>

      {/* =========================================================================
         SCREEN 2: 100% LOCKED LEFT PANEL + INDEPENDENT SCROLLING RIGHT PANEL
         ========================================================================= */}
      {/* Matte black threshold veil: fades up at the doorway and clears over the room reveal. */}
      <motion.div
        aria-hidden="true"
        className="fixed inset-0 z-[150] bg-black pointer-events-none"
        initial={false}
        animate={{
          opacity: transitionPhase === "threshold" || transitionPhase === "void" || transitionPhase === "exit-void" ? 1 : 0,
        }}
        transition={{
          duration: reducedMotion ? 0.22 : transitionPhase === "revealing" || transitionPhase === "returning" ? DOOR_TRANSITION_TIMING.contentReveal / 1000 : DOOR_TRANSITION_TIMING.veilFade / 1000,
          ease: "easeOut",
        }}
        style={{ willChange: transitionPhase === "threshold" || transitionPhase === "void" || transitionPhase === "revealing" || transitionPhase === "exit-void" || transitionPhase === "returning" ? "opacity" : "auto" }}
      />

      <AnimatePresence>
        {["entering", "threshold", "void", "revealing", "inside", "exit-void"].includes(transitionPhase) && (
          <motion.div
            key="inside-door-showcase"
            initial={{ opacity: 0 }}
            animate={{ opacity: transitionPhase === "exit-void" ? 0 : transitionPhase === "revealing" || transitionPhase === "inside" ? 1 : 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0.22 : 0.55, ease: "easeOut" }}
            className="fixed inset-0 z-[100] w-screen h-screen overflow-hidden flex flex-col pt-16 sm:pt-20 bg-[#050505] select-none"
            style={{ pointerEvents: transitionPhase === "inside" || transitionPhase === "revealing" ? "auto" : "none" }}
          >
            {/* Fixed/sticky full-viewport WebGL2 LaserFlow + Homepage MagicalFoliage sparks at z-0/z-1 (Projects & Certificates only) */}
            {activeCategory.id !== "experience" && (
              <>
                <div className="pointer-events-none fixed inset-0 z-0 h-screen w-screen overflow-hidden mix-blend-screen">
                  <LaserFlow
                    key={activeCategory.id}
                    color="#ff5a1f"
                    surfaceRef={leftCardRef}
                    beamPosition={0.15}
                    beamWidth={0.45}
                    intensity={1.7}
                    intro={transitionPhase === "revealing" || transitionPhase === "inside"}
                    flare={1.15}
                    spread={0.95}
                    spill={1.45}
                    fog={0.95}
                    dust={0}
                    streaks={2}
                    dots={0.35}
                    pulse={1.5}
                    seed={3}
                    speed={1.5}
                    mouseInteraction={true}
                    theme="dark"
                    paused={transitionPhase !== "revealing" && transitionPhase !== "inside"}
                    zIndex={0}
                  />
                </div>
                <MagicalFoliage variant="full" zIndex={1} />
              </>
            )}

            {/* Minimal Floating Doors Back Button (GPU-only opacity + transform) */}
            <motion.div
              className="pointer-events-none shrink-0 px-6 sm:px-12 pt-2 pb-1 flex items-center relative z-20"
              initial={{ opacity: 0, y: 18 }}
              animate={{
                opacity: transitionPhase === "revealing" || transitionPhase === "inside" ? 1 : 0,
                y: transitionPhase === "revealing" || transitionPhase === "inside" ? 0 : 18,
              }}
              transition={{ duration: reducedMotion ? 0.22 : 0.42, delay: reducedMotion ? 0 : DOOR_TRANSITION_TIMING.revealStagger * 3, ease: [0.22, 1, 0.36, 1] }}
            >
              <button
                onClick={handleBackToDoors}
                className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/75 backdrop-blur-md hover:border-amber-500/50 hover:bg-amber-500/15 px-3.5 py-1.5 font-mono text-xs font-bold text-white shadow-[0_4px_14px_rgba(0,0,0,0.6)] transition-[transform,colors] duration-200 hover:scale-105 active:scale-95 cursor-pointer group"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-[#F59E0B] group-hover:-translate-x-0.5 transition-transform" />
                <span>Doors</span>
              </button>
            </motion.div>

            {activeCategory.id !== "experience" ? (
              <div className="flex-1 min-h-0 flex flex-col items-center justify-end px-4 sm:px-10 lg:px-20 pb-0 pt-2 sm:pt-4 relative z-10 overflow-hidden">
                {/* Big Hero Title with Sand-Wind Blur Dissolve Transition */}
                <div className="w-full max-w-6xl xl:max-w-7xl flex-1 min-h-0 flex flex-col justify-center items-start text-left pl-0 sm:pl-[16%] lg:pl-[18%] pr-1 pb-2 relative z-20">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.div
                      key={currentMilestone.id}
                      initial="hidden"
                      animate="visible"
                      exit="exit"
                      className="flex flex-col items-start text-left gap-2.5"
                    >
                      {(() => {
                        const parenIdx = currentMilestone.role.indexOf(" (");
                        const cleanTitle =
                          parenIdx !== -1
                            ? currentMilestone.role.slice(0, parenIdx)
                            : currentMilestone.role;
                        const isLongTitle = cleanTitle.length > 28;
                        const isVeryLongTitle = cleanTitle.length > 42;
                        const sizeClass = isVeryLongTitle
                          ? "text-xl sm:text-2xl lg:text-[28px] xl:text-[34px]"
                          : isLongTitle
                          ? "text-2xl sm:text-3xl lg:text-[36px] xl:text-[42px]"
                          : "text-3xl sm:text-5xl lg:text-[54px] xl:text-[60px]";

                        const renderSandChars = (text: string, baseDelay = 0) => {
                          let charIndex = 0;
                          return text.split(" ").map((word, wIdx, arr) => (
                            <span key={`${word}-${wIdx}`} className="inline-flex whitespace-nowrap">
                              {word.split("").map((ch, cIdx) => {
                                const idx = charIndex++;
                                return (
                                  <motion.span
                                    key={`${ch}-${cIdx}`}
                                    className="inline-block"
                                    variants={{
                                      hidden: {
                                        opacity: 0,
                                        x: 14,
                                        y: -6,
                                        scale: 1.1,
                                      },
                                      visible: {
                                        opacity: 1,
                                        x: 0,
                                        y: 0,
                                        scale: 1,
                                        transition: {
                                          duration: 0.32,
                                          delay: baseDelay + idx * 0.014,
                                          ease: [0.22, 1, 0.36, 1],
                                        },
                                      },
                                      exit: {
                                        opacity: 0,
                                        x: -18,
                                        y: -8,
                                        scale: 0.92,
                                        transition: {
                                          duration: 0.2,
                                          delay: idx * 0.007,
                                          ease: [0.4, 0, 1, 1],
                                        },
                                      },
                                    }}
                                  >
                                    {ch}
                                  </motion.span>
                                );
                              })}
                              {wIdx < arr.length - 1 && <span>&nbsp;</span>}
                            </span>
                          ));
                        };

                        const firstSpace = cleanTitle.indexOf(" ");
                        return (
                          <h3
                            className={`flex flex-wrap items-center justify-start gap-x-3 gap-y-2 ${sizeClass} font-black tracking-tight text-white uppercase leading-none drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)]`}
                          >
                            {firstSpace !== -1 ? (
                              <>
                                <span className="inline-flex flex-wrap">
                                  {renderSandChars(cleanTitle.slice(0, firstSpace), 0)}
                                </span>
                                <motion.span
                                  variants={{
                                    hidden: {
                                      opacity: 0,
                                      x: 14,
                                      scale: 0.94,
                                    },
                                    visible: {
                                      opacity: 1,
                                      x: 0,
                                      scale: 1,
                                      transition: {
                                        duration: 0.32,
                                        delay: 0.05,
                                        ease: [0.22, 1, 0.36, 1],
                                      },
                                    },
                                    exit: {
                                      opacity: 0,
                                      x: -18,
                                      scale: 0.95,
                                      transition: {
                                        duration: 0.2,
                                        ease: [0.4, 0, 1, 1],
                                      },
                                    },
                                  }}
                                  className="inline-flex flex-wrap rounded-full bg-[#ff5a1f] px-4 sm:px-5 py-1 text-white shadow-[0_6px_24px_rgba(255,90,31,0.45)]"
                                >
                                  {renderSandChars(cleanTitle.slice(firstSpace + 1), 0.08)}
                                </motion.span>
                              </>
                            ) : (
                              <motion.span
                                variants={{
                                  hidden: {
                                    opacity: 0,
                                    x: 14,
                                    scale: 0.94,
                                  },
                                  visible: {
                                    opacity: 1,
                                    x: 0,
                                    scale: 1,
                                    transition: {
                                      duration: 0.32,
                                      ease: [0.22, 1, 0.36, 1],
                                    },
                                  },
                                  exit: {
                                    opacity: 0,
                                    x: -18,
                                    scale: 0.95,
                                    transition: {
                                      duration: 0.2,
                                      ease: [0.4, 0, 1, 1],
                                    },
                                  },
                                }}
                                className="inline-flex flex-wrap rounded-full bg-[#ff5a1f] px-4 sm:px-5 py-1 text-white shadow-[0_6px_24px_rgba(255,90,31,0.45)]"
                              >
                                {renderSandChars(cleanTitle, 0.04)}
                              </motion.span>
                            )}
                          </h3>
                        );
                      })()}
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Single Centered Wider & Equal-Height 2-Card Showcase */}
                <div
                  ref={leftCardRef}
                  className="relative w-full max-w-6xl xl:max-w-7xl rounded-t-2xl rounded-b-none bg-[#0f0f0f]/95 px-6 pt-6 pb-6 sm:px-8 sm:pt-8 sm:pb-8 shadow-[0_24px_60px_rgba(0,0,0,0.92)] backdrop-blur-xl"
                >
                    {/* Floating Left / Right Arrows positioned outside card edges */}
                  <button
                    type="button"
                    onClick={() =>
                      updateActiveMilestoneIndex(
                        (activeMilestoneIndex - 1 + milestones.length) % milestones.length
                      )
                    }
                    className="hidden lg:inline-flex absolute -left-14 top-1/2 -translate-y-1/2 z-30 h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-neutral-300 backdrop-blur-md hover:border-orange-500/40 hover:bg-orange-500/20 hover:text-orange-300 transition-[transform,colors] duration-200 active:scale-95 cursor-pointer"
                    aria-label="Previous item"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateActiveMilestoneIndex((activeMilestoneIndex + 1) % milestones.length)
                    }
                    className="hidden lg:inline-flex absolute -right-14 top-1/2 -translate-y-1/2 z-30 h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-neutral-300 backdrop-blur-md hover:border-orange-500/40 hover:bg-orange-500/20 hover:text-orange-300 transition-[transform,colors] duration-200 active:scale-95 cursor-pointer"
                    aria-label="Next item"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
                    {/* Left Side: Clean Image with GPU-Composited Wipe + Scale Transition */}
                    <div className="lg:col-span-5 flex">
                      <div className="relative aspect-[16/10] lg:aspect-auto lg:h-[310px] xl:h-[330px] w-full overflow-hidden rounded-xl bg-black border border-white/10">
                        <AnimatePresence mode="popLayout" initial={false}>
                          <motion.img
                            key={currentMilestone.id}
                            src={
                              currentMilestone.image
                                ? asset(currentMilestone.image)
                                : asset("/images/projects/hrms-preview.jpg")
                            }
                            alt={currentMilestone.role}
                            initial={{
                              opacity: 0,
                              scale: 1.08,
                              clipPath: "inset(0% 0% 0% 100%)",
                            }}
                            animate={{
                              opacity: 1,
                              scale: 1,
                              clipPath: "inset(0% 0% 0% 0%)",
                            }}
                            exit={{
                              opacity: 0,
                              scale: 0.95,
                              x: -24,
                            }}
                            transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
                            style={{ backfaceVisibility: "hidden" }}
                            className="absolute inset-0 h-full w-full object-cover object-center"
                          />
                        </AnimatePresence>
                      </div>
                    </div>

                    {/* Right Side: Full-Height Points Box (Left) & Full-Height Description Box (Right) */}
                    <div className="lg:col-span-7 flex">
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={currentMilestone.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                          className={`w-full lg:h-[310px] xl:h-[330px] ${
                            currentMilestone.description
                              ? "grid grid-cols-1 md:grid-cols-12 gap-4 lg:gap-5 items-stretch"
                              : "flex flex-col justify-between"
                          }`}
                        >
                          <div
                            className={
                              currentMilestone.description
                                ? "md:col-span-5 h-full flex flex-col justify-between gap-2"
                                : "h-full flex flex-col justify-between gap-2.5 flex-1"
                            }
                          >
                            <div className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#ff7b3b] px-1">
                              Key Features
                            </div>
                            <ul className="flex-1 flex flex-col justify-between gap-2">
                              {currentMilestone.bullets.map((bullet, idx) => (
                                <li
                                  key={idx}
                                  className="flex-1 flex items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.03] px-3.5 py-2 text-xs sm:text-[13px] lg:text-sm font-medium text-neutral-100"
                                >
                                  <span className="h-2 w-2 shrink-0 rounded-full bg-[#ff5a1f] shadow-[0_0_8px_rgba(255,90,31,0.75)]" />
                                  <span className="leading-snug">{bullet}</span>
                                </li>
                              ))}
                            </ul>
                            {!currentMilestone.description && (
                              <div className="flex flex-wrap items-center gap-3 pt-2">
                                <SpecularButton
                                  href={
                                    activeCategory.id === "certificates"
                                      ? "https://www.linkedin.com/in/tejaswi-sen/"
                                      : currentMilestone.githubUrl || "https://github.com/tejaswiiiiiisen"
                                  }
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  size="sm"
                                  radius={999}
                                  tint="#ffffff"
                                  tintOpacity={0.04}
                                  textColor="#e5e5e5"
                                  lineColor="#ffffff"
                                  baseColor="#525252"
                                  intensity={1}
                                  idleIntensity={0.35}
                                  shineSize={10}
                                  shineFade={34}
                                  thickness={1.2}
                                  glow={1}
                                  followMouse
                                  proximity={250}
                                  className="px-5 py-2 text-xs font-mono font-bold"
                                >
                                  {activeCategory.id === "certificates" ? (
                                    <Briefcase className="w-3.5 h-3.5 text-amber-400" />
                                  ) : (
                                    <Github className="w-3.5 h-3.5" />
                                  )}
                                  <span>{activeCategory.id === "certificates" ? "LinkedIn" : "GitHub"}</span>
                                </SpecularButton>
                                {(currentMilestone.liveUrl || currentMilestone.image) && (
                                  <SpecularButton
                                    href={
                                      activeCategory.id === "certificates"
                                        ? currentMilestone.image ? asset(currentMilestone.image) : "#"
                                        : currentMilestone.liveUrl || currentMilestone.githubUrl || "#"
                                    }
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    size="sm"
                                    radius={999}
                                    tint="#ff5a1f"
                                    tintOpacity={0.14}
                                    textColor="#fcd34d"
                                    lineColor="#ff7b3b"
                                    baseColor="#92400e"
                                    intensity={1.1}
                                    idleIntensity={0.4}
                                    shineSize={12}
                                    shineFade={34}
                                    thickness={1.2}
                                    glow={1}
                                    followMouse
                                    proximity={250}
                                    className="px-5 py-2 text-xs font-mono font-bold"
                                  >
                                    <span>{activeCategory.id === "certificates" ? "View Certificate" : "Visit Now"}</span>
                                    <ArrowUpRight className="w-3.5 h-3.5" />
                                  </SpecularButton>
                                )}
                              </div>
                            )}
                          </div>

                          {currentMilestone.description && (
                            <div className="md:col-span-7 h-full flex flex-col justify-between gap-2">
                              <div className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#ff7b3b] px-1">
                                Project Overview
                              </div>
                              <div className="flex-1 rounded-xl border border-white/[0.07] bg-white/[0.03] p-4 sm:p-5 flex flex-col justify-between gap-3">
                                <p className="text-xs sm:text-[13px] lg:text-[14px] leading-[1.65] text-neutral-200">
                                  {currentMilestone.description}
                                </p>
                                <div className="flex flex-wrap items-center gap-3 pt-1">
                                  <SpecularButton
                                    href={
                                      activeCategory.id === "certificates"
                                        ? "https://www.linkedin.com/in/tejaswi-sen/"
                                        : currentMilestone.githubUrl || "https://github.com/tejaswiiiiiisen"
                                    }
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    size="sm"
                                    radius={999}
                                    tint="#ffffff"
                                    tintOpacity={0.04}
                                    textColor="#e5e5e5"
                                    lineColor="#ffffff"
                                    baseColor="#525252"
                                    intensity={1}
                                    idleIntensity={0.35}
                                    shineSize={10}
                                    shineFade={34}
                                    thickness={1.2}
                                    glow={1}
                                    followMouse
                                    proximity={250}
                                    className="px-5 py-2 text-xs font-mono font-bold"
                                  >
                                    {activeCategory.id === "certificates" ? (
                                      <Briefcase className="w-3.5 h-3.5 text-amber-400" />
                                    ) : (
                                      <Github className="w-3.5 h-3.5" />
                                    )}
                                    <span>{activeCategory.id === "certificates" ? "LinkedIn" : "GitHub"}</span>
                                  </SpecularButton>
                                  {(currentMilestone.liveUrl || currentMilestone.image) && (
                                    <SpecularButton
                                      href={
                                        activeCategory.id === "certificates"
                                          ? currentMilestone.image ? asset(currentMilestone.image) : "#"
                                          : currentMilestone.liveUrl || currentMilestone.githubUrl || "#"
                                      }
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      size="sm"
                                      radius={999}
                                      tint="#ff5a1f"
                                      tintOpacity={0.14}
                                      textColor="#fcd34d"
                                      lineColor="#ff7b3b"
                                      baseColor="#92400e"
                                      intensity={1.1}
                                      idleIntensity={0.4}
                                      shineSize={12}
                                      shineFade={34}
                                      thickness={1.2}
                                      glow={1}
                                      followMouse
                                      proximity={250}
                                      className="px-5 py-2 text-xs font-mono font-bold"
                                    >
                                      <span>{activeCategory.id === "certificates" ? "View Certificate" : "Visit Now"}</span>
                                      <ArrowUpRight className="w-3.5 h-3.5" />
                                    </SpecularButton>
                                  )}
                                </div>
                              </div>
                            </div>
                          )}
                        </motion.div>
                      </AnimatePresence>
                    </div>
                  </div>
                  {/* Bottom Slider / Progress Indicator inside card */}
                  {milestones.length > 1 && (
                    <div className="mt-6 flex items-center justify-center gap-2 z-20">
                      {milestones.map((m, idx) => {
                        const isActive = idx === activeMilestoneIndex;
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => updateActiveMilestoneIndex(idx)}
                            aria-label={`View ${m.role}`}
                            className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                              isActive
                                ? "w-8 bg-gradient-to-r from-[#ff5a1f] to-amber-400 shadow-[0_0_10px_rgba(255,90,31,0.65)]"
                                : "w-2 bg-white/20 hover:bg-white/40"
                            }`}
                          />
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            ) : (
            /* Split Screen Container: Experience (50/50 Balanced Center Split) */
            <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-2 lg:grid-rows-1 lg:gap-8 xl:gap-12 overflow-hidden relative">
              
              {/* =====================================================================
                 LEFT COLUMN: EXPERIENCE PHOTO CARD
                 ===================================================================== */}
              <motion.div
                className="h-full min-h-0 overflow-hidden flex flex-col justify-center bg-[#121214] p-3 sm:p-4 lg:p-6 border-r border-white/10 select-none relative z-10"
                initial={{ opacity: 0, y: 18, scale: 0.96 }}
                animate={{ opacity: transitionPhase === "revealing" || transitionPhase === "inside" ? 1 : 0, y: transitionPhase === "revealing" || transitionPhase === "inside" ? 0 : 18, scale: transitionPhase === "revealing" || transitionPhase === "inside" ? 1 : 0.96 }}
                transition={{ duration: reducedMotion ? 0.22 : 0.46, delay: reducedMotion ? 0 : DOOR_TRANSITION_TIMING.revealStagger, ease: "easeOut" }}
              >
                {/* Left Card (Simplified): Immersive Full Photograph Card */}
                <div className="relative w-full h-full rounded-2xl sm:rounded-3xl overflow-hidden border border-amber-500/30 bg-[#0E0E12] shadow-[0_0_35px_rgba(245,158,11,0.22),0_20px_50px_rgba(0,0,0,0.95)] flex flex-col justify-between group p-2.5 sm:p-3.5">
                    <div className="relative w-full h-full rounded-xl sm:rounded-2xl overflow-hidden bg-black flex items-center justify-center">
                      <img
                        src={asset("/images/experience/macenza-internship-ceremony.jpg")}
                        alt="Macenza Internship Certificate Ceremony"
                        className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                      />
                      {/* Rich Contrast, Color Grading & Cinematic Edge Vignette */}
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/25" />
                      <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-amber-400/25 rounded-xl sm:rounded-2xl" />

                      {/* Faint Golden Glow Highlights */}
                      <div className="pointer-events-none absolute -inset-1 rounded-2xl bg-gradient-to-tr from-amber-500/15 via-transparent to-amber-500/15 blur-sm" />
                    </div>
                  </div>
              </motion.div>

              {/* =====================================================================
                 RIGHT COLUMN: EXPERIENCE TIMELINE
                 ===================================================================== */}
              <motion.div
                ref={rightScrollContainerRef}
                data-lenis-prevent
                className="h-full min-h-0 overflow-y-auto overscroll-contain pl-4 sm:pl-6 lg:pl-8 pr-3 sm:pr-5 lg:pr-6 relative z-10"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: transitionPhase === "revealing" || transitionPhase === "inside" ? 1 : 0, y: transitionPhase === "revealing" || transitionPhase === "inside" ? 0 : 18 }}
                transition={{ duration: reducedMotion ? 0.22 : 0.46, delay: reducedMotion ? 0 : DOOR_TRANSITION_TIMING.revealStagger * 2, ease: "easeOut" }}
                style={{
                  scrollbarWidth: "none",
                  msOverflowStyle: "none",
                  overscrollBehavior: "contain",
                }}
              >
                {/* Continuous Vertical Timeline Track Line - Experience */}
                <div className="relative border-l border-white/10 pl-3 sm:pl-3.5 py-[22vh] space-y-12 sm:space-y-14 w-full">
                  {milestones.map((milestone, idx) => {
                    const isActive = idx === activeMilestoneIndex;

                    return (
                      <DarkRevealItem
                        key={milestone.id}
                        root={rightScrollContainerRef}
                        threshold={0.22}
                        delay={idx === 0 ? 0 : 0.09}
                      >
                      <div
                        data-milestone-index={idx}
                        ref={(el) => {
                          cardRefs.current[milestone.id] = el;
                        }}
                        className="relative transition-[transform,opacity] duration-500 ease-out w-full"
                        style={{
                          opacity: isActive ? 1 : 0.2,
                          transform: isActive ? "scale(1)" : "scale(0.98)",
                        }}
                      >
                        {/* Glowing Circular Double-Ring Indicator Dot with Neon LED Light Trail */}
                        {isActive ? (
                          <motion.div
                            layoutId="activeYellowTimelineDot"
                            transition={{
                              type: "spring",
                              stiffness: 300,
                              damping: 24,
                              mass: 0.7,
                            }}
                            className="absolute -left-[20px] sm:-left-[22px] top-6 z-30 cursor-pointer flex flex-col items-center"
                          >
                            {/* Slender Vibrant Neon / LED Light Trail extending downward */}
                            <div
                              className="absolute top-3 w-[2.5px] h-36 sm:h-44 pointer-events-none rounded-full"
                              style={{
                                background: "linear-gradient(180deg, #FFFFFF 0%, #FBBF24 20%, #F59E0B 50%, rgba(245,158,11,0.2) 80%, transparent 100%)",
                                boxShadow: "0 0 10px #F59E0B, 0 0 20px rgba(245,158,11,0.6)",
                              }}
                            />

                            {/* Lens Flare Ambient Bloom Aura */}
                            <div className="absolute -inset-2 rounded-full bg-amber-500/25 blur-md animate-pulse pointer-events-none" />

                            {/* Outer Glowing Ring */}
                            <div className="w-[18px] h-[18px] rounded-full bg-gradient-to-tr from-[#D97706] via-[#F59E0B] to-[#FDE68A] p-[2px] shadow-[0_0_16px_#F59E0B,0_0_36px_rgba(245,158,11,0.85)] flex items-center justify-center relative z-10">
                              {/* Inner Golden Ring */}
                              <div className="w-full h-full rounded-full bg-[#18181B] flex items-center justify-center p-[2px]">
                                {/* Intense Center White Core */}
                                <div className="w-full h-full rounded-full bg-white shadow-[0_0_8px_#FFFFFF,0_0_14px_#FDE68A]" />
                              </div>
                            </div>
                          </motion.div>
                        ) : (
                          <div
                            onClick={() => scrollToMilestone(idx)}
                            className="absolute -left-[16px] sm:-left-[18px] top-7 w-2.5 h-2.5 rounded-full bg-white/20 hover:bg-[#F59E0B]/60 transition-colors duration-300 cursor-pointer"
                            title={`Jump to ${milestone.role}`}
                          />
                        )}

                        {/* Pixel-Precise Card Design matching reference structure */}
                        <div
                          className={`relative rounded-2xl sm:rounded-3xl p-6 sm:p-8 lg:p-9 transition-colors overflow-hidden ${
                            activeCategory.id === "experience"
                              ? "border border-amber-500/35 bg-gradient-to-br from-[#181822] via-[#121217] to-[#0A0A0E] shadow-[0_0_40px_rgba(245,158,11,0.18),0_20px_50px_rgba(0,0,0,0.95)] ring-1 ring-amber-400/25"
                              : "border border-white/10 bg-[#161619] shadow-[0_16px_40px_rgba(0,0,0,0.85)] hover:border-white/20"
                          }`}
                        >
                          {/* Faint Watermark Year in Top-Right Corner */}
                          <div className="pointer-events-none absolute right-6 top-3 text-5xl sm:text-6xl font-black text-white/[0.04] select-none font-mono">
                            {milestone.watermarkYear}
                          </div>

                          {/* Top-Right Glowing Blue Macenza Logo (for Macenza milestones) */}
                          {milestone.id.startsWith("exp-macenza") && (
                            <div className="absolute top-5 right-6 sm:top-6 sm:right-8 z-20">
                              <div className="w-28 sm:w-36 h-12 sm:h-14 rounded-2xl bg-white/95 p-2 shadow-[0_0_24px_rgba(37,99,235,0.45)] border border-blue-400/40 flex items-center justify-center hover:scale-105 transition-transform">
                                <img src={asset("/images/experience/macenza-logo.png")} alt="Macenza" className="w-full h-full object-contain" />
                              </div>
                            </div>
                          )}

                          {/* White Card Title (Bold & crisp) */}
                          <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold text-white tracking-tight leading-snug relative z-10 max-w-lg">
                            {milestone.role}
                          </h3>

                          {/* Uppercase Orange Subtitle */}
                          <div className="text-xs font-semibold uppercase tracking-wider text-[#F59E0B] mt-1 mb-5 relative z-10 font-mono">
                            {milestone.company}
                          </div>

                          {/* 2-Column Split: Image Mockup on Left + Bullets & Buttons on Right */}
                          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 lg:gap-6 items-center relative z-10">
                            {/* Left Column: Device Mockup Screen or Certificate Picture Frame (Hidden for Experience as full photo is on left screen) */}
                            {milestone.image && activeCategory.id !== "experience" && (
                              <div className="md:col-span-5 lg:col-span-5 xl:col-span-5 relative">
                                {activeCategory.id === "certificates" ? (
                                  /* Elegant Picture Frame for Certificates (matching user reference) */
                                  <div className="relative rounded-xl overflow-hidden border-[6px] sm:border-[8px] border-[#222226] bg-[#101014] ring-1 ring-[#F59E0B]/50 shadow-[0_16px_40px_rgba(0,0,0,0.95)] p-1.5 flex items-center justify-center group/img">
                                    <div className="relative w-full aspect-[4/3] rounded overflow-hidden bg-[#0A0A0D] border border-amber-500/20 flex items-center justify-center">
                                      <img
                                        src={asset(milestone.image)}
                                        alt={milestone.role}
                                        className="w-full h-full object-contain p-1 transition-transform duration-500 group-hover/img:scale-105"
                                      />
                                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.06] to-transparent" />
                                    </div>
                                  </div>
                                ) : (
                                  /* Sleek Device Mockup Frame for Projects (Corner-to-Corner Fit) */
                                  <div className="rounded-xl overflow-hidden border border-neutral-700/60 bg-[#0A0A0C] shadow-[0_8px_30px_rgba(0,0,0,0.85)] group/img">
                                    <div className="relative w-full aspect-[16/11] overflow-hidden bg-black">
                                      <img
                                        src={asset(milestone.image)}
                                        alt={milestone.role}
                                        className="w-full h-full object-cover object-center transition-transform duration-500 group-hover/img:scale-105"
                                      />
                                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.04] to-transparent" />
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}

                            {/* Right Column: 3 Orange Bullet Points or Detailed Modules + Action Buttons */}
                            <div className={`${milestone.image && activeCategory.id !== "experience" ? "md:col-span-7 lg:col-span-7 xl:col-span-7" : "md:col-span-12"} flex flex-col justify-between h-full space-y-4`}>
                              {milestone.modules && milestone.modules.length > 0 ? (
                                <div className="space-y-3.5 pr-1">
                                  {milestone.modules.map((mod, mI) => (
                                    <div key={mI} className="rounded-xl border border-white/10 bg-white/[0.02] p-4 hover:border-amber-500/30 transition-all">
                                      <div className="flex items-center gap-2.5 font-mono text-xs sm:text-sm font-bold text-amber-400">
                                        <span className="w-2 h-2 rounded-full bg-[#F59E0B] shadow-[0_0_8px_#F59E0B] shrink-0" />
                                        <span>{mod.title}</span>
                                      </div>
                                      <p className="mt-2 text-xs sm:text-[13px] text-neutral-300 font-light leading-relaxed pl-4">
                                        {mod.desc}
                                      </p>
                                    </div>
                                  ))}
                                </div>
                              ) : activeCategory.id === "experience" ? (
                                <div className="space-y-4 text-xs sm:text-sm text-neutral-200 font-light leading-relaxed">
                                  {milestone.bullets.map((bullet, bI) => (
                                    <div key={bI} className="flex items-start gap-3">
                                      <span className="w-2 h-2 rounded-full bg-[#F59E0B] mt-1.5 shrink-0 shadow-[0_0_8px_#F59E0B]" />
                                      <p className="leading-relaxed text-neutral-200">{bullet}</p>
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <ul className="space-y-3 text-xs sm:text-[13px] text-neutral-300 font-light leading-relaxed">
                                  {milestone.bullets.map((bullet, bI) => (
                                    <li key={bI} className="flex items-start gap-2.5">
                                      <span className="w-2 h-2 rounded-full bg-[#F59E0B] mt-1 shrink-0 shadow-[0_0_8px_#F59E0B]" />
                                      <span className="leading-snug">{bullet}</span>
                                    </li>
                                  ))}
                                </ul>
                              )}

                              {/* Action Buttons: GitHub for Projects, LinkedIn for Certificates & Experience, View for Both */}
                              {(activeCategory.id === "projects" || activeCategory.id === "certificates" || activeCategory.id === "experience") && (
                                <div className="pt-3 flex items-center gap-3">
                                  {activeCategory.id === "experience" ? (
                                    <>
                                      <a
                                        href={milestone.linkedinUrl || "https://www.linkedin.com/feed/foryou/"}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs sm:text-sm font-mono font-bold text-white bg-[#0A66C2] hover:bg-[#004182] border border-blue-400/60 shadow-[0_0_18px_rgba(10,102,194,0.5)] transition-all hover:scale-105 active:scale-95"
                                      >
                                        <svg className="w-4 h-4 text-white fill-current" viewBox="0 0 24 24">
                                          <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.762-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                                        </svg>
                                        <span>LinkedIn</span>
                                      </a>
                                      <a
                                        href={asset(milestone.liveUrl || milestone.image || "https://tejaswisen.dev")}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs sm:text-sm font-mono font-bold text-amber-300 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/60 shadow-[0_0_18px_rgba(245,158,11,0.25)] transition-all hover:scale-105 active:scale-95"
                                      >
                                        <span>View</span>
                                        <span className="text-amber-400 text-sm">↗</span>
                                      </a>
                                    </>
                                  ) : activeCategory.id === "projects" ? (
                                    <>
                                      <a
                                        href={milestone.githubUrl || "https://github.com/tejaswiiiiiisen"}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-2 px-5 py-2 sm:px-6 sm:py-2.5 rounded-full text-xs sm:text-sm font-mono font-bold text-white bg-black/85 border border-amber-500/40 shadow-[0_0_12px_rgba(245,158,11,0.15)] hover:border-amber-400 hover:text-amber-300 hover:shadow-[0_0_22px_rgba(245,158,11,0.35)] transition-all hover:scale-105 active:scale-95"
                                      >
                                        <Github className="w-4 h-4" />
                                        <span>GitHub</span>
                                      </a>
                                      {milestone.youtubeUrl && (
                                        <a
                                          href={milestone.youtubeUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="inline-flex items-center gap-2 px-5 py-2 sm:px-6 sm:py-2.5 rounded-full text-xs sm:text-sm font-mono font-bold text-white bg-red-950/60 border border-red-400/40 shadow-[0_0_12px_rgba(239,68,68,0.18)] hover:border-red-400 hover:bg-red-900/60 transition-all hover:scale-105 active:scale-95"
                                        >
                                          <span>YouTube</span>
                                          <span className="text-red-300">▶</span>
                                        </a>
                                      )}
                                    </>
                                  ) : (
                                    <a
                                      href={milestone.linkedinUrl || "https://www.linkedin.com/feed/foryou/"}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-2 px-5 py-2 sm:px-6 sm:py-2.5 rounded-full text-xs sm:text-sm font-mono font-bold text-white bg-black/85 border border-amber-500/40 shadow-[0_0_12px_rgba(245,158,11,0.15)] hover:border-amber-400 hover:text-amber-300 hover:shadow-[0_0_22px_rgba(245,158,11,0.35)] transition-all hover:scale-105 active:scale-95"
                                    >
                                      <svg className="w-3.5 h-3.5 text-[#0A66C2] fill-current" viewBox="0 0 24 24">
                                        <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.762-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                                      </svg>
                                      <span>LinkedIn</span>
                                    </a>
                                  )}

                                  {activeCategory.id !== "experience" && (
                                    <a
                                      href={asset(milestone.liveUrl || milestone.image || "https://tejaswisen.dev")}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1.5 px-5 py-2 sm:px-6 sm:py-2.5 rounded-full text-xs sm:text-sm font-mono font-bold text-white bg-black/85 border border-amber-500/40 shadow-[0_0_12px_rgba(245,158,11,0.15)] hover:border-amber-400 hover:text-amber-300 hover:shadow-[0_0_22px_rgba(245,158,11,0.35)] transition-all hover:scale-105 active:scale-95"
                                    >
                                      <span>{activeCategory.id === "projects" ? "Visit Now" : "View"}</span>
                                      <span className="text-amber-400 text-sm">↗</span>
                                    </a>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                      </DarkRevealItem>
                    );
                  })}
                </div>
              </motion.div>
            </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
