
fragsite.vercel.app

fragsite is a modern web application designed for fragrance enthusiasts to manage their collections and discover new scents through AI-powered note-keyword association analysis. Instead of relying solely on technical note lists, this platform allows users to describe fragrances in their own words, mapping subjective experiences to objective scent profiles.

# Key Features
- **Personalized Collection Management**: Manage your fragrance library with a clean, intuitive interface that highlights your personal history and preferences.
- **AI-Powered Analysis**: Leveraging advanced Large Language Models to interpret subjective user descriptions. For example, describing a scent as "a mysterious rainy forest" automatically maps it to objective notes like Oakmoss, Cedar, and Vetiver.
- **Dynamic Rating & Correlation**: Rate fragrances on a scale of 1-10. These ratings serve as correlation scores that the recommendation are proposed on.
- **Real-time Data Integration**: Built with Supabase for seamless, real-time synchronization of your collection and preferences across devices.

# Tech Stack

- **Core Framework**: [Next.js](https://nextjs.org/) (App Router, Turbopack)
- **Backend & Database**: [Supabase](https://supabase.com/) (PostgreSQL, Auth, Real-time)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Animations**: [Framer Motion](https://www.framer.com/motion/) for premium, fluid UI transitions
- **AI Layer**: [Vercel AI SDK](https://sdk.vercel.ai/) integrated with Google Gemini
- **Iconography**: [Lucide React](https://lucide.dev/)


The project follows a modern server-less architecture using Next.js Server Actions for secure database interactions and AI processing. The UI is built with a mobile-first approach, prioritizing high-end aesthetics and responsive design.
