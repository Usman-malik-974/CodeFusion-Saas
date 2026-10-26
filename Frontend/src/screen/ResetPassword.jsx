import { useFormik } from "formik";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useState } from "react";
import { toast } from 'react-toastify';
import * as Yup from 'yup';
import { resetPassword } from "../shared/networking/api/userApi/resetPassword";
import ThemeToggle from "../components/common/ThemeToggle";

const validationSchema = Yup.object({
    newPassword: Yup.string()
        .required("This Field is Required")
        .min(6, "Password must be at least 6 characters")
        .max(20, "Password cannot be more than 20 characters"),

    confirmPassword: Yup.string()
        .required("This Field is Required")
        .min(6, "Password must be at least 6 characters")
        .max(20, "Password cannot be more than 20 characters")
        .oneOf([Yup.ref('newPassword'), null], "Password must match")
});

const ResetPassword = () => {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { id } = useParams();
    const navigate = useNavigate();

    const formik = useFormik({
        initialValues: {
            newPassword: "",
            confirmPassword: ""
        },
        validationSchema,
        validateOnChange: false,
        onSubmit: async function (values) {
            setIsSubmitting(true);
            try {
                const res = await resetPassword(id, values.newPassword);
                if (res.error) {
                    toast.error(res.error);
                    return;
                }
                toast.success(res.message);
                navigate("/login");
            } catch (e) {
                toast.error("Something went wrong");
            } finally {
                setIsSubmitting(false);
            }
        }
    });

    return (
        <div className="relative min-h-screen flex items-center justify-center bg-bg-primary text-text-primary px-4 py-8">
            <div className="absolute top-5 right-6 z-10">
                <ThemeToggle />
            </div>

            <div className="w-full max-w-md bg-bg-secondary border border-border-primary rounded-2xl shadow-xl p-8">
                <div className="flex flex-col items-center mb-6">
                    <h3 className="text-2xl font-black tracking-tight text-text-primary mb-1">
                        Reset Password
                    </h3>
                    <p className="text-xs text-text-muted">Enter your new account password below</p>
                </div>

                <form className="space-y-4" onSubmit={formik.handleSubmit}>
                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-text-secondary mb-1.5">
                            New Password
                        </label>
                        <input
                            {...formik.getFieldProps("newPassword")}
                            type="password"
                            placeholder="••••••••"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-border-primary bg-bg-input text-text-primary text-sm placeholder:text-text-muted outline-none focus:ring-1 focus:ring-brand-primary transition-all"
                        />
                        {formik.errors.newPassword && formik.touched.newPassword && (
                            <p className="text-status-danger-text text-xs mt-1">{formik.errors.newPassword}</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-text-secondary mb-1.5">
                            Confirm Password
                        </label>
                        <input
                            {...formik.getFieldProps("confirmPassword")}
                            type="password"
                            placeholder="••••••••"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-border-primary bg-bg-input text-text-primary text-sm placeholder:text-text-muted outline-none focus:ring-1 focus:ring-brand-primary transition-all"
                        />
                        {formik.errors.confirmPassword && formik.touched.confirmPassword && (
                            <p className="text-status-danger-text text-xs mt-1">{formik.errors.confirmPassword}</p>
                        )}
                    </div>

                    <button
                        type="submit"
                        className="w-full bg-brand-primary hover:bg-brand-secondary text-white font-semibold py-2.5 px-4 rounded-xl shadow text-sm transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? "Resetting Password..." : "Reset Password"}
                    </button>
                </form>

                <div className="mt-6 pt-4 border-t border-border-primary text-center">
                    <Link to="/login" className="text-xs text-brand-primary hover:text-brand-secondary transition-colors">
                        ← Back to Sign In
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default ResetPassword;