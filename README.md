fragsite

fragsite is a full-stack web application for managing personal fragrance collections and generating personalized recommendations based on user preferences. The system translates subjective user descriptions into structured, queryable data to support consistent storage, analysis, and recommendation logic.

Rather than relying exclusively on predefined note lists, fragsite allows users to describe fragrances in natural language and uses AI-assisted text normalization to enrich and standardize that input for downstream use.

Live Demo: https://fragsite.vercel.app

Core Features

Collection Management
Create and manage a personal fragrance library with persistent user-specific data, including ownership tracking and preference history.

AI-Assisted Text Normalization
User descriptions are processed and mapped to standardized scent attributes, enabling subjective input to be stored and queried in a consistent format.

Rating-Driven Recommendations
Fragrances are rated on a 1–10 scale, with ratings used as weighted signals to influence future recommendations and correlation scoring.

Secure Server-Side Data Operations
Database writes, reads, and AI processing are handled via server actions to ensure secure, controlled access to user data.

Real-Time Synchronization
User collections and preferences are synchronized across sessions using a real-time backend.

**Architecture Overview**

fragsite follows a modern serverless architecture:
Client components handle user interaction and presentation.
Server actions encapsulate database operations and AI processing.
Structured relational data is stored in PostgreSQL with user-scoped access controls.
The system is deployed as a production application with continuous deployment.
This approach cleanly separates concerns while maintaining a simple deployment model.

**Tech Stack**

Framework: Next.js (App Router, Server Actions)
Database & Auth: Supabase (PostgreSQL, Authentication, Real-time)
Styling: Tailwind CSS
UI Animation: Framer Motion
AI Integration: Vercel AI SDK with Google Gemini
Icons: Lucide React
Deployment: Vercel
