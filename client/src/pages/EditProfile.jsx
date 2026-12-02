import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api, { fieldErrors } from "../services/api";
import { Alert, Button, Card, Input, PageLoader, Select, Textarea } from "../components/ui";
import SkillPicker from "../components/profile/SkillPicker";
import InterestPicker from "../components/profile/InterestPicker";
import { EMPLOYMENT_STATUSES } from "../utils/employment";

/**
 * Profile edit page for students and alumni.
 *
 * 1. Loads the current profile (GET /profiles/me), the list of
 *    institutions (GET /institutions) and the interests and industry
 *    lists (GET /profile-options) at the same time.
 * 2. Shows the student fields or the alumni fields depending on role.
 * 3. Saves with PUT /profiles/me. The backend creates the profile if
 *    it does not exist yet, so the same form works for "create" and
 *    "edit". `is_verified` is never sent; only an admin can set it.
 */
const BRANCHES = ["CSE", "IT", "ECE", "EE", "ME", "CE", "Chemical", "Mining", "Other"];

const CURRENT_YEAR = new Date().getFullYear();

// Turns the API profile into form values (inputs need strings, not null)
function toForm(user, profile) {
  const p = profile || {};
  const str = (v) => (v === null || v === undefined ? "" : String(v));
  return {
    full_name: user.full_name || "",
    institution_id: str(p.institution_id ?? p.institution?.id),
    branch: str(p.branch),
    // student
    enrollment_year: str(p.enrollment_year),
    expected_grad_year: str(p.expected_grad_year),
    career_goal: str(p.career_goal),
    target_industry: str(p.target_industry),
    bio: str(p.bio),
    // alumni
    graduation_year: str(p.graduation_year),
    current_company: str(p.current_company),
    job_title: str(p.job_title),
    industry: str(p.industry),
    location: str(p.location),
    linkedin_url: str(p.linkedin_url),
    available_for_mentoring: p.available_for_mentoring ?? true,
    employment_status: str(p.employment_status),
    achievements: str(p.achievements),
    phone: str(p.phone),
  };
}

// Empty optional text fields are left out instead of sent as ""
const optional = (v) => (v.trim() ? v.trim() : undefined);

export default function EditProfile() {
  const { user, updateUser } = useAuth();
  const location = useLocation();
  const isStudent = user.role === "student";

  const [institutions, setInstitutions] = useState([]);
  const [form, setForm] = useState(null);
  const [skills, setSkills] = useState([]);
  const [interests, setInterests] = useState([]);
  const [options, setOptions] = useState({ interests: [], industries: [] });
  const [loadError, setLoadError] = useState("");
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState({ type: "", text: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([api.get("/profiles/me"), api.get("/institutions"), api.get("/profile-options")])
      .then(([me, insts, opts]) => {
        setForm(toForm(me.user || user, me.profile));
        setSkills(me.skills || []);
        setInterests(me.profile?.interests || []);
        setInstitutions(insts);
        setOptions(opts);
      })
      .catch((err) => setLoadError(err.message));
    // We only want this to run once, when the page opens.
  }, []);

  const handleChange = (e) => {
    const { name, type, value, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
    setErrors({ ...errors, [name]: "" });
  };

  const validate = () => {
    const next = {};
    const year = (v) => Number(v) >= 1950 && Number(v) <= CURRENT_YEAR + 10;
    if (!form.full_name.trim()) next.full_name = "Full name is required";
    if (!form.institution_id) next.institution_id = "Choose your college";
    if (!form.branch.trim()) next.branch = "Branch is required";
    if (isStudent) {
      if (!year(form.enrollment_year)) next.enrollment_year = "Enter a valid year";
      if (!year(form.expected_grad_year)) next.expected_grad_year = "Enter a valid year";
      else if (Number(form.expected_grad_year) < Number(form.enrollment_year))
        next.expected_grad_year = "Must be after enrollment year";
    } else {
      if (!year(form.graduation_year)) next.graduation_year = "Enter a valid year";
      if (form.linkedin_url && !/^https?:\/\//.test(form.linkedin_url.trim()))
        next.linkedin_url = "Must start with https://";
      if (form.phone.trim() && !/^\+?[0-9][0-9 -]{6,18}$/.test(form.phone.trim()))
        next.phone = "Enter a valid phone number, e.g. +91 98290 12345";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const buildBody = () => {
    const common = {
      full_name: form.full_name.trim(),
      institution_id: Number(form.institution_id),
      branch: form.branch.trim(),
      skill_ids: skills.map((s) => s.id),
      interests,
    };
    if (isStudent) {
      return {
        ...common,
        enrollment_year: Number(form.enrollment_year),
        expected_grad_year: Number(form.expected_grad_year),
        career_goal: optional(form.career_goal),
        target_industry: optional(form.target_industry),
        bio: optional(form.bio),
      };
    }
    return {
      ...common,
      graduation_year: Number(form.graduation_year),
      current_company: optional(form.current_company),
      job_title: optional(form.job_title),
      industry: optional(form.industry),
      location: optional(form.location),
      linkedin_url: optional(form.linkedin_url),
      available_for_mentoring: form.available_for_mentoring,
      employment_status: form.employment_status || null,
      bio: optional(form.bio),
      achievements: optional(form.achievements),
      phone: optional(form.phone),
    };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });
    if (!validate()) return;

    setSaving(true);
    try {
      const saved = await api.put("/profiles/me", buildBody());
      if (saved?.user) updateUser({ full_name: saved.user.full_name });
      if (saved?.skills) setSkills(saved.skills);
      setMessage({ type: "success", text: "Profile saved." });
    } catch (err) {
      setErrors(fieldErrors(err));
      setMessage({ type: "error", text: err.message });
    } finally {
      setSaving(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  if (loadError) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <Alert>{loadError}</Alert>
      </div>
    );
  }
  if (!form) return <PageLoader />;

  const institutionOptions = institutions.map((i) => ({
    value: String(i.id),
    label: i.city ? `${i.name}, ${i.city}` : i.name,
  }));

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="font-display text-4xl font-bold leading-tight sm:text-5xl">Your profile</h1>
      <p className="mt-1 text-sm">
        {isStudent
          ? "Your skills, interests, career goal and target industry are used to suggest mentors."
          : "Students search alumni by college, company and skills."}
      </p>

      {location.state?.welcome && !message.text && (
        <Alert variant="info" className="mt-6">
          Next step: fill in your profile so students and alumni can find you, and so we can suggest mentors.
        </Alert>
      )}
      <Alert variant={message.type || "error"} className="mt-6">
        {message.text}
      </Alert>

      <Card className="mt-6">
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
          <Input id="full_name" name="full_name" label="Full name" value={form.full_name} onChange={handleChange} error={errors.full_name} />

          <Select
            id="institution_id"
            name="institution_id"
            label="College"
            placeholder="Choose your college"
            options={institutionOptions}
            value={form.institution_id}
            onChange={handleChange}
            error={errors.institution_id}
          />

          <div>
            <Input
              id="branch"
              name="branch"
              label="Branch"
              list="branch-options"
              placeholder="e.g. CSE"
              value={form.branch}
              onChange={handleChange}
              error={errors.branch}
            />
            <datalist id="branch-options">
              {BRANCHES.map((b) => (
                <option key={b} value={b} />
              ))}
            </datalist>
          </div>

          {isStudent ? (
            <>
              <div className="grid gap-5 sm:grid-cols-2">
                <Input id="enrollment_year" name="enrollment_year" type="number" inputMode="numeric" label="Enrollment year" value={form.enrollment_year} onChange={handleChange} error={errors.enrollment_year} />
                <Input id="expected_grad_year" name="expected_grad_year" type="number" inputMode="numeric" label="Expected graduation year" value={form.expected_grad_year} onChange={handleChange} error={errors.expected_grad_year} />
              </div>
              <Input id="career_goal" name="career_goal" label="Career goal" placeholder="e.g. Data engineer at a product company" maxLength={200} value={form.career_goal} onChange={handleChange} error={errors.career_goal} />
              <Input id="target_industry" name="target_industry" label="Industry you want to work in" list="industry-options" placeholder="e.g. Fintech" maxLength={100} value={form.target_industry} onChange={handleChange} error={errors.target_industry} />
              <Textarea id="bio" name="bio" label="About you" value={form.bio} onChange={handleChange} error={errors.bio} />
            </>
          ) : (
            <>
              <div className="grid gap-5 sm:grid-cols-2">
                <Input id="graduation_year" name="graduation_year" type="number" inputMode="numeric" label="Graduation year" value={form.graduation_year} onChange={handleChange} error={errors.graduation_year} />
                <Select
                  id="employment_status"
                  name="employment_status"
                  label="What are you doing now?"
                  placeholder="Choose one"
                  options={EMPLOYMENT_STATUSES}
                  value={form.employment_status}
                  onChange={handleChange}
                  error={errors.employment_status}
                />
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <Input id="current_company" name="current_company" label="Current company" value={form.current_company} onChange={handleChange} error={errors.current_company} />
                <Input id="job_title" name="job_title" label="Job title" value={form.job_title} onChange={handleChange} error={errors.job_title} />
                <Input id="industry" name="industry" label="Industry" list="industry-options" placeholder="e.g. IT Services" value={form.industry} onChange={handleChange} error={errors.industry} />
                <Input id="location" name="location" label="Location" placeholder="e.g. Jaipur" value={form.location} onChange={handleChange} error={errors.location} />
              </div>
              <Textarea id="bio" name="bio" label="About you" placeholder="Your career so far and what you can help students with" maxLength={2000} value={form.bio} onChange={handleChange} error={errors.bio} />
              <Textarea id="achievements" name="achievements" rows={3} label="Achievements (optional)" placeholder="e.g. University gold medal 2016, AWS certification, patent on …" maxLength={2000} value={form.achievements} onChange={handleChange} error={errors.achievements} />
              <div className="grid gap-5 sm:grid-cols-2">
                <Input id="linkedin_url" name="linkedin_url" type="url" label="LinkedIn URL" placeholder="https://linkedin.com/in/…" value={form.linkedin_url} onChange={handleChange} error={errors.linkedin_url} />
                <div>
                  <Input id="phone" name="phone" type="tel" inputMode="tel" label="Phone (optional)" placeholder="+91 98290 12345" maxLength={20} value={form.phone} onChange={handleChange} error={errors.phone} />
                  <p className="mt-1 text-xs">Only admins of the department can see it.</p>
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm font-semibold text-ink">
                <input
                  type="checkbox"
                  name="available_for_mentoring"
                  checked={form.available_for_mentoring}
                  onChange={handleChange}
                  className="h-4 w-4 accent-marigold"
                />
                I&apos;m available to mentor students
              </label>
            </>
          )}

          <datalist id="industry-options">
            {options.industries.map((i) => (
              <option key={i} value={i} />
            ))}
          </datalist>

          <SkillPicker value={skills} onChange={setSkills} />

          <InterestPicker options={options.interests} value={interests} onChange={setInterests} />

          <Button type="submit" disabled={saving} className="w-full sm:w-auto sm:self-end">
            {saving ? "Saving…" : "Save profile"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
