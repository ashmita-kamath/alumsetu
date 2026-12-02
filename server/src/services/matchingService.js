import { listMentorCandidates } from "./alumniService.js";
import { getStudentForMatching } from "./studentService.js";
import { rankMentors } from "./matching/scoring.js";

// Returns the top mentor suggestions for one student (see GET /api/matches in docs/API.md).
// Only alumni of the student's own college are suggested.
// An empty list means there is nothing to match on yet (no profile, no skills and no goal).
export async function getMentorMatches(studentId, limit) {
  const student = await getStudentForMatching(studentId);
  if (!student) return [];

  const hasSomethingToMatch =
    student.skills.length > 0 ||
    student.interests.length > 0 ||
    (student.career_goal || "").trim() !== "" ||
    (student.target_industry || "").trim() !== "";
  if (!hasSomethingToMatch) return [];

  const candidates = await listMentorCandidates(student.institution_id);
  return rankMentors(student, candidates, limit);
}
