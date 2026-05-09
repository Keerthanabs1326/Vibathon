import { describe, it, expect } from "vitest";
import { calculateAtsScore } from "../app/services/profileService.ts";

describe("profileService - calculateAtsScore", () => {
  it("should calculate a perfect score for a flawless resume", () => {
    const profile = {
      cgpa: 9.5,
      skills: ["React", "TypeScript", "Node.js", "SQL", "AWS", "Docker"],
      resumeText: `
        john.doe@example.com | https://linkedin.com/in/johndoe | https://github.com/johndoe
        B.Tech in Computer Science with 9.5 CGPA from Top University.
        Experience:
        - Developed a React dashboard used by 500+ users.
        - Built a scalable backend API using Node.js and PostgreSQL.
        - Designed architecture deployed on AWS.
        - Implemented CI/CD pipelines with Docker reducing deployment time by 40%.
        - Optimized database queries saving 200ms per request.
        Projects:
        - Created an open-source project with 1000+ stars.
        - Deployed machine learning models for predictions.
        (Adding extra words to ensure length score is optimal. The length needs to be 
        between 120 and 850 words for maximum score. This is just filler text to 
        make the resume long enough to hit the optimal length bracket for the ATS 
        score calculation. Testing is an important part of software engineering. 
        Algorithms and data structures are also critical skills.)
      `,
    };

    const score = calculateAtsScore(profile);
    // 9.5 CGPA = 14.25
    // 6 skills = 24
    // Contact + Links + Education = 5 + 5 + 8 = 18
    // Impact (project/built/developed/created/deployed/designed/optimized) = 7 signals * 4 = 28
    // Metrics (500+ users, 40%, 200ms, 1000+) = 4 metrics * 4 = 16 (caps at 28)
    // Length > 120 words = 20
    // Total should be very close to or exactly 100.
    expect(score).toBeGreaterThan(90);
  });

  it("should calculate a lower score for a poor resume", () => {
    const profile = {
      cgpa: 5.0,
      skills: ["HTML", "CSS"],
      resumeText: `
        My name is John. I like coding.
        I made a website once.
      `,
    };

    const score = calculateAtsScore(profile);
    // 5.0 CGPA = 7.5
    // 2 skills = 8
    // Structure = 0
    // Impact = 0
    // Length < 120 words = 5
    // Total = ~20
    expect(score).toBeLessThan(30);
  });

  it("should safely handle an empty profile", () => {
    const profile = {
      cgpa: null,
      skills: [],
      resumeText: "",
    };

    const score = calculateAtsScore(profile);
    // Length < 120 words = 5
    // Everything else = 0
    expect(score).toBe(5);
  });
});
