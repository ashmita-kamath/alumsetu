import * as lookupService from "../services/lookupService.js";
import { INTERESTS, INDUSTRIES } from "../data/profileOptions.js";

export async function getInstitutions(req, res) {
  res.json(await lookupService.listInstitutions());
}

export async function getSkills(req, res) {
  const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
  res.json(await lookupService.listSkills(search));
}

// POST /api/skills (any logged-in user). Returns the existing skill if the name is taken.
export async function addSkill(req, res) {
  const { skill, created } = await lookupService.findOrCreateSkill(req.body.name);
  res.status(created ? 201 : 200).json({ skill });
}

// GET /api/profile-options: the fixed interests list and industry suggestions for the profile form.
export function getProfileOptions(req, res) {
  res.json({ interests: INTERESTS, industries: INDUSTRIES });
}
