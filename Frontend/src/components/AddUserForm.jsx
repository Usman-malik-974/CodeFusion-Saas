import React from "react";
import { X } from "lucide-react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { signupUser } from "../shared/networking/api/userApi/signupUser";
import { toast } from "react-toastify";

const AddUserForm = ({ onClose, onAdd }) => {
  const [loading, setLoading] = React.useState(false);

  const formik = useFormik({
    initialValues: {
      rollno: "",
      name: "",
      email: "",
      course: "",
      session: "",
      role: "",
    },
    validationSchema: Yup.object({
      rollno: Yup.number()
        .typeError("Roll no must be a number")
        .when("role", {
          is: "user",
          then: (schema) => schema.required("Roll no is required"),
          otherwise: (schema) => schema.notRequired(),
        }),
      name: Yup.string().required("Name is required"),
      email: Yup.string().email("Invalid email").required("Email is required"),
      course: Yup.string().when("role", {
        is: "user",
        then: (schema) => schema.required("Course is required"),
        otherwise: (schema) => schema.notRequired(),
      }),
      session: Yup.string().when("role", {
        is: "user",
        then: (schema) =>
          schema
            .required("Session is required")
            .matches(
              /^\d{4}-\d{4}$/,
              "Session must be in the format YYYY-YYYY"
            ),
        otherwise: (schema) => schema.notRequired(),
      }),
      role: Yup.string().required("Role is required"),
    }),
    onSubmit: async (values) => {
      setLoading(true);
      try {
        const res = await signupUser({ ...values, fullname: values.name });
        if (res.error) {
          toast.error(res.error);
        } else if (res.message) {
          if (res.id) {
            onAdd({
              id: res.id,
              ...values,
              fullname: values.name,
            });
          }
          toast.success(res.message);
        } else {
          toast.success("User created successfully!");
        }
      } catch (err) {
        toast.error("Network error");
      } finally {
        setLoading(false);
        onClose();
      }
    },
    validateOnChange: false,
  });

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex justify-center items-center z-50 p-4">
      <div className="bg-bg-secondary border border-border-primary rounded-2xl shadow-2xl p-6 sm:p-8 w-full max-w-md relative text-text-primary animate-fadeIn">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-text-muted hover:text-text-primary p-1.5 rounded-lg hover:bg-bg-hover transition-colors cursor-pointer"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        <h2 className="text-xl font-bold text-text-primary mb-5 text-center">
          Add New User
        </h2>

        <form className="space-y-4" onSubmit={formik.handleSubmit}>
          <div>
            <label className="block text-xs font-semibold text-text-secondary mb-1">Full Name</label>
            <input
              type="text"
              name="name"
              placeholder="Full Name"
              className="w-full px-3.5 py-2.5 bg-bg-input text-text-primary placeholder:text-text-muted border border-border-primary rounded-xl focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary/20 text-sm"
              value={formik.values.name}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            />
            {formik.touched.name && formik.errors.name && (
              <p className="text-status-danger text-xs mt-1">{formik.errors.name}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-text-secondary mb-1">Email</label>
            <input
              type="email"
              name="email"
              placeholder="Email address"
              className="w-full px-3.5 py-2.5 bg-bg-input text-text-primary placeholder:text-text-muted border border-border-primary rounded-xl focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary/20 text-sm"
              value={formik.values.email}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            />
            {formik.touched.email && formik.errors.email && (
              <p className="text-status-danger text-xs mt-1">{formik.errors.email}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-text-secondary mb-1">Role</label>
            <select
              name="role"
              className="w-full px-3.5 py-2.5 bg-bg-input text-text-primary border border-border-primary rounded-xl focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary/20 text-sm"
              value={formik.values.role}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            >
              <option value="">Select Role</option>
              <option value="admin">Admin</option>
              <option value="user">User</option>
            </select>
            {formik.touched.role && formik.errors.role && (
              <p className="text-status-danger text-xs mt-1">{formik.errors.role}</p>
            )}
          </div>

          {formik.values.role === "user" && (
            <div>
              <label className="block text-xs font-semibold text-text-secondary mb-1">Roll Number</label>
              <input
                type="number"
                name="rollno"
                placeholder="Roll Number"
                className="w-full px-3.5 py-2.5 bg-bg-input text-text-primary placeholder:text-text-muted border border-border-primary rounded-xl focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary/20 text-sm"
                value={formik.values.rollno}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              />
              {formik.touched.rollno && formik.errors.rollno && (
                <p className="text-status-danger text-xs mt-1">
                  {formik.errors.rollno}
                </p>
              )}
            </div>
          )}

          {formik.values.role === "user" && (
            <div>
              <label className="block text-xs font-semibold text-text-secondary mb-1">Course</label>
              <select
                name="course"
                className="w-full px-3.5 py-2.5 bg-bg-input text-text-primary border border-border-primary rounded-xl focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary/20 text-sm"
                value={formik.values.course}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              >
                <option value="">Select Course</option>
                <option value="BCA">BCA</option>
                <option value="MCA">MCA</option>
              </select>
              {formik.touched.course && formik.errors.course && (
                <p className="text-status-danger text-xs mt-1">
                  {formik.errors.course}
                </p>
              )}
            </div>
          )}

          {formik.values.role === "user" && (
            <div>
              <label className="block text-xs font-semibold text-text-secondary mb-1">Session</label>
              <input
                type="text"
                name="session"
                placeholder="Session (e.g. 2024-2026)"
                className="w-full px-3.5 py-2.5 bg-bg-input text-text-primary placeholder:text-text-muted border border-border-primary rounded-xl focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary/20 text-sm"
                value={formik.values.session}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              />
              {formik.touched.session && formik.errors.session && (
                <p className="text-status-danger text-xs mt-1">
                  {formik.errors.session}
                </p>
              )}
            </div>
          )}

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className={`w-full py-2.5 rounded-xl font-semibold transition-all text-white text-sm shadow-sm cursor-pointer ${
                loading
                  ? "bg-brand-primary/50 cursor-not-allowed"
                  : "bg-brand-primary hover:bg-brand-hover hover:shadow-md"
              }`}
            >
              {loading ? "Adding..." : "Add User"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddUserForm;
