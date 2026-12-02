import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import app from "../src/app.js";
import { createUser, as, cleanup, institutionId } from "./helpers/testData.js";

let student, emptyStudent, alumnus, otherCollegeAlumnus;

before(async () => {
  student = await createUser({ role: "student", skills: ["Python", "SQL"], careerGoal: "data engineer" });
  emptyStudent = await createUser({ role: "student" });
  alumnus = await createUser({ role: "alumni", skills: ["Python", "SQL"] });
  // A perfect match on skills, but from a different college
  otherCollegeAlumnus = await createUser({ role: "alumni", skills: ["Python", "SQL"], institution: await institutionId(1) });
});
after(cleanup);

test("matches need a logged-in student", async () => {
  let res = await request(app).get("/api/matches");
  assert.equal(res.status, 401);
  res = await request(app).get("/api/matches").set(as(alumnus));
  assert.equal(res.status, 403);
});

test("a student with skills gets ranked suggestions with reasons", async () => {
  const res = await request(app).get("/api/matches?limit=10").set(as(student));
  assert.equal(res.status, 200);
  assert.ok(res.body.length > 0 && res.body.length <= 10);
  for (let i = 1; i < res.body.length; i++) assert.ok(res.body[i - 1].score >= res.body[i].score);
  const mine = res.body.find((m) => m.alumni.user_id === alumnus.id);
  assert.ok(mine, "the matching test alumnus is suggested");
  assert.deepEqual(mine.shared_skills.sort(), ["Python", "SQL"]);
});

test("a student with no skills and no goal gets an empty list", async () => {
  const res = await request(app).get("/api/matches").set(as(emptyStudent));
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, []);
});

test("students are only matched with alumni of their own college", async () => {
  const res = await request(app).get("/api/matches?limit=10").set(as(student));
  assert.equal(res.status, 200);
  const ids = res.body.map((m) => m.alumni.user_id);
  assert.ok(ids.includes(alumnus.id), "same-college alumnus is suggested");
  assert.ok(!ids.includes(otherCollegeAlumnus.id), "other-college alumnus is not suggested");
  const ownCollege = await institutionId();
  for (const m of res.body) assert.equal(m.alumni.institution.id, ownCollege);
});

test("shared interests and the target industry show up as reasons", async () => {
  const { query } = await import("../src/config/db.js");
  const fan = await createUser({ role: "student", careerGoal: null });
  const founder = await createUser({ role: "alumni", name: "Startup Founder" });
  await query("UPDATE student_profiles SET interests = $2, target_industry = 'Fintech' WHERE user_id = $1", [fan.id, ["Startups & entrepreneurship"]]);
  await query("UPDATE alumni_profiles SET interests = $2, industry = 'Fintech' WHERE user_id = $1", [founder.id, ["Startups & entrepreneurship"]]);

  const res = await request(app).get("/api/matches?limit=10").set(as(fan));
  assert.equal(res.status, 200);
  const match = res.body.find((m) => m.alumni.user_id === founder.id);
  assert.ok(match, "the alumnus with the same interest and industry is suggested");
  assert.deepEqual(match.shared_interests, ["Startups & entrepreneurship"]);
  assert.ok(match.reasons.includes("Works in your target industry (Fintech)"));
});
