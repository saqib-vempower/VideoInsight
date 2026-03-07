# **App Name**: ClarityCo-Pilot

## Core Features:

- Email Input Interface: A clean UI page for users to paste an email draft into a text area and initiate AI analysis with a 'Analyze Email' button and a loading indicator.
- AI Email Analysis Engine: Send email text to a Firebase Cloud Function utilizing a Genkit flow with Google Gemini to evaluate email quality, generate scores (Clarity, Professionalism, Grammar, Tone, Conciseness, Structure), detect issues (filler phrases, passive voice, aggressive tone, missing greeting/closing), and produce structured JSON output, including an improved email version. This feature leverages the specified prompt logic.
- Dashboard Results Display: Display a comprehensive results dashboard after analysis, including score cards for each metric, a bar chart of scores, an overall communication score, AI suggestions, and the improved email version.
- User Authentication: Implement Firebase Authentication (Email/Password) to ensure users must sign in to analyze emails and can only access their own audit history, enforced by Firestore security rules.
- Audit History and Retrieval: A dedicated page displaying a list of past email analyses, including a score summary, timestamp, and the ability to open the full report for each audit.
- Data Storage and Management: Utilize Firestore to store user profiles and email audit records, including original email text, AI-generated scores, issues, suggestions, and improved emails.

## Style Guidelines:

- The visual scheme follows a professional and clean aesthetic, centered around an indigo primary with a cool analogous accent on a soft, neutral base. Primary color: Indigo (#4D4DB3), chosen for its stable, professional, and trustworthy feel in a business context. Background color: Very light lavender-gray (#F0F0F5), providing a clean and unobtrusive canvas for content. Accent color: Cyan (#7BD8E6), a brighter, fresh hue that provides visual contrast while maintaining a harmonious cool palette.
- Body and headline font: 'Inter' (sans-serif) for its modern, clean, and highly readable design suitable for professional dashboards and textual content.
- A responsive grid layout ensures optimal display across various device sizes, featuring distinct sections for email input, score dashboard, suggestions, and the improved email output, adhering to a clean enterprise UI design.
- Minimal outlined SVG icons are used throughout the application to maintain a clean, modern, and professional aesthetic, supporting the clarity of the user interface.
- Subtle animations enhance user experience, including a smooth loading animation for analysis processes, gentle fade-in effects for score cards upon results display, and elegant chart transitions for score visualizations.