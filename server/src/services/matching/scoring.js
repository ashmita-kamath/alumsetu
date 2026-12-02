// Mentor match scoring (problem statement: suggest connections between students and
// alumni "with similar interests or career paths, industry, and skills").
//
//   score = 0.4 × skill_overlap
//         + 0.2 × interest_overlap
//         + 0.2 × goal_similarity
//         + 0.1 × same_industry
//         + 0.1 × same_branch
//
// skill_overlap    : Jaccard similarity of the two skill sets (0 to 1)
// interest_overlap : Jaccard similarity of the two interest lists (0 to 1)
// goal_similarity  : career path, TF-IDF cosine similarity of the student's career goal
//                    and the alumnus's job title + industry (0 to 1, NLP)
// same_industry    : 1 if the student's target industry is the alumnus's industry, else 0
// same_branch      : 1 if both studied the same branch, else 0

import { tfidfVectors, cosineSimilarity } from "./textSimilarity.js";

export const WEIGHTS = { skills: 0.4, interests: 0.2, goal: 0.2, industry: 0.1, branch: 0.1 };

// A goal similarity at or above this is mentioned as a reason.
const GOAL_REASON_THRESHOLD = 0.2;

const round3 = (n) => Math.round(n * 1000) / 1000;
const clean = (text) => (text || "").trim().toLowerCase();

// Jaccard similarity = |A ∩ B| / |A ∪ B|. Works on arrays of names (skills or interests).
export function jaccard(listA, listB) {
  const a = new Set(listA.map((s) => s.toLowerCase()));
  const b = new Set(listB.map((s) => s.toLowerCase()));
  if (a.size === 0 && b.size === 0) return 0;
  let shared = 0;
  for (const item of a) if (b.has(item)) shared++;
  return shared / (a.size + b.size - shared);
}

// The items of `theirs` that also appear in `mine` (case does not matter).
function sharedItems(mine, theirs) {
  const mySet = new Set(mine.map((s) => s.toLowerCase()));
  return theirs.filter((s) => mySet.has(s.toLowerCase()));
}

// 1 if both values are the same (ignoring case and spaces), else 0. Missing values give 0.
function same(a, b) {
  if (!clean(a) || !clean(b)) return 0;
  return clean(a) === clean(b) ? 1 : 0;
}

export const sameBranch = same;
export const sameIndustry = same;

// The text that describes what an alumnus does, used for goal similarity.
export function alumniCareerText(alumnus) {
  return [alumnus.job_title, alumnus.industry].filter(Boolean).join(" ");
}

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

// Builds the human-readable reasons shown on each recommendation card.
export function buildReasons({ sharedSkills, sharedInterests = [], goalSimilarity, industryMatch = 0, industry, branchMatch, branch }) {
  const reasons = [];
  if (sharedSkills.length > 0) {
    reasons.push(`${plural(sharedSkills.length, "shared skill", "shared skills")}: ${sharedSkills.join(", ")}`);
  }
  if (sharedInterests.length > 0) {
    reasons.push(`${plural(sharedInterests.length, "shared interest", "shared interests")}: ${sharedInterests.join(", ")}`);
  }
  if (goalSimilarity >= GOAL_REASON_THRESHOLD) reasons.push("Similar career path");
  if (industryMatch) reasons.push(`Works in your target industry (${industry})`);
  if (branchMatch) reasons.push(`Same branch (${branch})`);
  return reasons;
}

// Scores every candidate for one student and returns them best first.
// student:    { branch, career_goal, target_industry, interests: [...], skills: [{ name }] }
// candidates: AlumniCard objects (see docs/API.md)
export function rankMentors(student, candidates, limit = 5) {
  const studentSkills = student.skills.map((s) => s.name);
  const studentInterests = student.interests || [];

  // Goal similarity: IDF is computed over the student's goal plus every candidate's career text,
  // so words common to many alumni (e.g. "engineer") count less than distinctive ones.
  const vectors = tfidfVectors([student.career_goal || "", ...candidates.map(alumniCareerText)]);
  const studentVector = vectors[0];

  const scored = candidates.map((alumnus, index) => {
    const alumniSkills = alumnus.skills.map((s) => s.name);
    const alumniInterests = alumnus.interests || [];

    const skillOverlap = jaccard(studentSkills, alumniSkills);
    const interestOverlap = jaccard(studentInterests, alumniInterests);
    const goalSimilarity = cosineSimilarity(studentVector, vectors[index + 1]);
    const industryMatch = sameIndustry(student.target_industry, alumnus.industry);
    const branchMatch = sameBranch(student.branch, alumnus.branch);

    const sharedSkills = sharedItems(studentSkills, alumniSkills);
    const sharedInterests = sharedItems(studentInterests, alumniInterests);

    const score =
      WEIGHTS.skills * skillOverlap +
      WEIGHTS.interests * interestOverlap +
      WEIGHTS.goal * goalSimilarity +
      WEIGHTS.industry * industryMatch +
      WEIGHTS.branch * branchMatch;

    return {
      alumni: alumnus,
      score: round3(score),
      breakdown: {
        skill_overlap: round3(skillOverlap),
        interest_overlap: round3(interestOverlap),
        goal_similarity: round3(goalSimilarity),
        same_industry: industryMatch,
        same_branch: branchMatch,
      },
      shared_skills: sharedSkills,
      shared_interests: sharedInterests,
      reasons: buildReasons({
        sharedSkills,
        sharedInterests,
        goalSimilarity,
        industryMatch,
        industry: alumnus.industry,
        branchMatch,
        branch: alumnus.branch,
      }),
    };
  });

  return scored
    // Keep only matches we can explain: at least one reason to show the student.
    .filter((match) => match.score > 0 && match.reasons.length > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.breakdown.skill_overlap - a.breakdown.skill_overlap ||
        a.alumni.full_name.localeCompare(b.alumni.full_name)
    )
    .slice(0, limit);
}
