export const QUESTION_BANK = [
  // Frontend
  { q: "Explain the virtual DOM and why React uses it.", role: "Frontend", type: "Technical", difficulty: "Intermediate", tags: ["React", "DOM"] },
  { q: "What is the difference between let, const, and var?", role: "Frontend", type: "Technical", difficulty: "Beginner", tags: ["JavaScript"] },
  { q: "How does CSS specificity work?", role: "Frontend", type: "Technical", difficulty: "Intermediate", tags: ["CSS"] },
  { q: "Explain closures with a practical example.", role: "Frontend", type: "Technical", difficulty: "Intermediate", tags: ["JavaScript"] },
  { q: "What are React hooks and why were they introduced?", role: "Frontend", type: "Technical", difficulty: "Intermediate", tags: ["React"] },
  { q: "How would you optimize a slow-rendering React list?", role: "Frontend", type: "Technical", difficulty: "Advanced", tags: ["React", "Performance"] },
  { q: "Explain event delegation in JavaScript.", role: "Frontend", type: "Technical", difficulty: "Intermediate", tags: ["JavaScript"] },
  { q: "What's the difference between flexbox and CSS grid?", role: "Frontend", type: "Technical", difficulty: "Beginner", tags: ["CSS"] },

  // Backend
  { q: "Explain REST vs GraphQL.", role: "Backend", type: "Technical", difficulty: "Intermediate", tags: ["API", "Architecture"] },
  { q: "What is database indexing and why is it important?", role: "Backend", type: "Technical", difficulty: "Intermediate", tags: ["Database"] },
  { q: "Explain the difference between SQL and NoSQL databases.", role: "Backend", type: "Technical", difficulty: "Beginner", tags: ["Database"] },
  { q: "How do you handle authentication securely in a Node.js app?", role: "Backend", type: "Technical", difficulty: "Advanced", tags: ["Security", "Node.js"] },
  { q: "What is middleware in Express.js?", role: "Backend", type: "Technical", difficulty: "Beginner", tags: ["Node.js"] },
  { q: "Explain ACID properties in databases.", role: "Backend", type: "Technical", difficulty: "Intermediate", tags: ["Database"] },
  { q: "How would you design rate limiting for an API?", role: "Backend", type: "System Design", difficulty: "Advanced", tags: ["API", "Scalability"] },

  // System Design
  { q: "Design a URL shortening service like bit.ly.", role: "Fullstack", type: "System Design", difficulty: "Advanced", tags: ["System Design"] },
  { q: "How would you design a scalable chat application?", role: "Fullstack", type: "System Design", difficulty: "Advanced", tags: ["System Design", "Realtime"] },
  { q: "Design a notification system for a social media app.", role: "Fullstack", type: "System Design", difficulty: "Advanced", tags: ["System Design"] },
  { q: "How would you scale a database that's hitting performance limits?", role: "Backend", type: "System Design", difficulty: "Advanced", tags: ["Database", "Scalability"] },

  // Behavioral
  { q: "Tell me about a time you disagreed with a teammate. How did you handle it?", role: "Any", type: "Behavioral", difficulty: "Beginner", tags: ["Teamwork"] },
  { q: "Describe a project where you had to learn a new technology quickly.", role: "Any", type: "Behavioral", difficulty: "Beginner", tags: ["Adaptability"] },
  { q: "Tell me about a time you failed and what you learned.", role: "Any", type: "Behavioral", difficulty: "Intermediate", tags: ["Growth"] },
  { q: "How do you prioritize tasks when everything feels urgent?", role: "Any", type: "Behavioral", difficulty: "Intermediate", tags: ["Time Management"] },
  { q: "Describe a situation where you had to give difficult feedback.", role: "Any", type: "Behavioral", difficulty: "Advanced", tags: ["Communication"] },
  { q: "Tell me about a time you went above and beyond for a project.", role: "Any", type: "Behavioral", difficulty: "Beginner", tags: ["Initiative"] },

  // HR
  { q: "Why do you want to work at our company?", role: "Any", type: "HR Round", difficulty: "Beginner", tags: ["Motivation"] },
  { q: "Where do you see yourself in 5 years?", role: "Any", type: "HR Round", difficulty: "Beginner", tags: ["Career"] },
  { q: "What are your salary expectations?", role: "Any", type: "HR Round", difficulty: "Intermediate", tags: ["Negotiation"] },
  { q: "Why are you leaving your current job?", role: "Any", type: "HR Round", difficulty: "Beginner", tags: ["Career"] },

  // Data Science / ML
  { q: "Explain the bias-variance tradeoff.", role: "Data Science", type: "Technical", difficulty: "Intermediate", tags: ["ML"] },
  { q: "What's the difference between supervised and unsupervised learning?", role: "Data Science", type: "Technical", difficulty: "Beginner", tags: ["ML"] },
  { q: "How do you handle missing data in a dataset?", role: "Data Science", type: "Technical", difficulty: "Intermediate", tags: ["Data Cleaning"] },
  { q: "Explain overfitting and how to prevent it.", role: "Data Science", type: "Technical", difficulty: "Intermediate", tags: ["ML"] },

  // DevOps
  { q: "Explain the difference between Docker and a virtual machine.", role: "DevOps", type: "Technical", difficulty: "Intermediate", tags: ["Docker"] },
  { q: "What is CI/CD and why is it important?", role: "DevOps", type: "Technical", difficulty: "Beginner", tags: ["CI/CD"] },
  { q: "How would you troubleshoot a production outage?", role: "DevOps", type: "Technical", difficulty: "Advanced", tags: ["Incident Response"] },

  // Redmi (tagged)
  { q: "Tell me about a time you improved a consumer-facing product experience (performance, stability, or UX).", role: "Any", type: "Behavioral", difficulty: "Intermediate", tags: ["redmi", "Product", "Customer Experience"] },
  { q: "How would you diagnose and fix high battery drain reported by users on a smartphone?", role: "Frontend", type: "Technical", difficulty: "Intermediate", tags: ["redmi", "Mobile", "Performance", "Debugging"] },
  { q: "Design a lightweight feature rollout strategy for a phone app firmware update to minimize user impact.", role: "Fullstack", type: "System Design", difficulty: "Advanced", tags: ["redmi", "Release Engineering", "Scalability"] },
  { q: "Describe how you would handle a surge of customer complaints about a device issue—what data would you collect and how would you communicate updates?", role: "Any", type: "Behavioral", difficulty: "Advanced", tags: ["redmi", "Customer Support", "Communication"] },
];

