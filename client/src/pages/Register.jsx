import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { fieldErrors } from "../services/api";
import { Alert, Button, Card, Input } from "../components/ui";

/**
 * Register page → POST /auth/register.
 *
 * The user first picks "Student" or "Alumni" (admins cannot sign up;
 * they are created by the seed script). Then name, email, password.
 *
 * After registering, the user is logged in straight away and sent to
 * the profile page, because matching and the directory need a profile.
 */
const ROLES = [
  {
    value: "student",
    title: "I'm a student",
    text: "Find mentors, ask questions and apply for jobs.",
  },
  {
    value: "alumni",
    title: "I'm an alumnus",
    text: "Mentor students, share jobs and host events.",
  },
];

export default function Register() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  // /register?role=alumni (from the home page) starts with Alumnus picked
  const [params] = useSearchParams();

  const [form, setForm] = useState({
    role: params.get("role") === "alumni" ? "alumni" : "student",
    full_name: "",
    email: "",
    password: "",
    confirm: "",
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  const validate = () => {
    const next = {};
    if (!form.full_name.trim()) next.full_name = "Full name is required";
    if (!form.email.trim()) next.email = "Email is required";
    else if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) next.email = "Enter a valid email";
    if (form.password.length < 8) next.password = "Password must be at least 8 characters";
    if (form.confirm !== form.password) next.confirm = "Passwords do not match";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");
    if (!validate()) return;

    setSubmitting(true);
    try {
      const user = await register({
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
      });
      showToast(`Account created successfully. Welcome to AlumSetu, ${user.full_name.split(" ")[0]}!`);
      navigate("/profile/edit", { replace: true, state: { welcome: true } });
    } catch (err) {
      // 409 = email already taken, 400 = validation (field messages in details)
      setErrors(fieldErrors(err));
      setServerError(err.message);
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-12 sm:py-16">
      <p className="eyebrow text-center">Free for students and alumni</p>
      <h1 className="mt-3 text-center font-display text-4xl font-extrabold sm:text-5xl">
        Create your <span className="text-brand">account</span>
      </h1>
      <p className="mt-3 text-center">Join the alumni network of Rajasthan&apos;s technical colleges.</p>

      <Card className="mt-8">
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          <Alert>{serverError}</Alert>

          {/* Role choice: two big radio cards */}
          <fieldset>
            <legend className="mb-2 text-sm font-bold text-ink">I am joining as</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {ROLES.map((r) => (
                <label
                  key={r.value}
                  className={`cursor-pointer rounded-2xl border-2 border-ink p-4 transition-all has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-brand ${
                    form.role === r.value
                      ? "translate-x-[-2px] translate-y-[-2px] bg-lime shadow-brut"
                      : "bg-card hover:bg-lavender"
                  }`}
                >
                  <input
                    type="radio"
                    name="role"
                    value={r.value}
                    checked={form.role === r.value}
                    onChange={handleChange}
                    className="sr-only"
                  />
                  <span className="flex items-center justify-between font-display text-lg font-bold text-ink">{r.title}{form.role === r.value && <span aria-hidden="true">✓</span>}</span>
                  <span className="mt-1 block text-sm">{r.text}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <Input
            id="full_name"
            name="full_name"
            label="Full name"
            autoComplete="name"
            value={form.full_name}
            onChange={handleChange}
            error={errors.full_name}
          />
          <Input
            id="email"
            name="email"
            type="email"
            label="Email"
            autoComplete="email"
            value={form.email}
            onChange={handleChange}
            error={errors.email}
          />
          <Input
            id="password"
            name="password"
            type="password"
            label="Password"
            autoComplete="new-password"
            placeholder="At least 8 characters"
            value={form.password}
            onChange={handleChange}
            error={errors.password}
          />
          <Input
            id="confirm"
            name="confirm"
            type="password"
            label="Confirm password"
            autoComplete="new-password"
            value={form.confirm}
            onChange={handleChange}
            error={errors.confirm}
          />

          {form.role === "alumni" && (
            <Alert variant="info">
              Alumni accounts are verified by an admin before you can mentor students or post jobs.
            </Alert>
          )}

          <Button type="submit" disabled={submitting} className="w-full py-3 text-base">
            {submitting ? "Creating account…" : "Create account"}
          </Button>
        </form>
      </Card>

      <p className="mt-6 text-center text-sm">
        Already have an account?{" "}
        <Link to="/login" className="font-bold text-brand-dark underline underline-offset-4">
          Log in
        </Link>
      </p>
    </div>
  );
}
