import { useFormik } from "formik";
import * as Yup from "yup";
import { useState } from "react";
import { requestPasswordMail } from "../shared/networking/api/userApi/requestPasswordMail";
import { toast } from "react-toastify";
import { X } from "lucide-react";

const validationSchema = Yup.object({
    email: Yup.string()
        .email("Please enter a Valid Email")
        .required("Email is Required"),
});

const ForgotPassword = ({ onClose }) => {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const formik = useFormik({
        initialValues: {
            email: ""
        },
        validationSchema,
        validateOnChange: false,
        onSubmit: async function (values) {
            try {
                setIsSubmitting(true);
                const res = await requestPasswordMail(values.email);
                if (res.error) {
                    toast.error(res.error);
                    return;
                }
                toast.success(res.message);
            } catch (e) {
                toast.error("Something went wrong");
            } finally {
                onClose();
                setIsSubmitting(false);
            }
        }
    });

    return (
        <div className="w-full max-w-md mx-auto bg-bg-secondary border border-border-primary rounded-2xl shadow-2xl p-6 text-text-primary relative">
            {/* Close Button */}
            <button
                onClick={onClose}
                className="absolute top-4 right-4 text-text-muted hover:text-text-primary transition-colors cursor-pointer"
            >
                <X className="w-5 h-5" />
            </button>

            <h2 className="text-xl font-bold mb-1 text-center text-text-primary">
                Forgot Password
            </h2>
            <p className="text-xs text-text-muted text-center mb-6">
                Enter your email address and we'll send you a password reset link.
            </p>

            <form className="space-y-4" onSubmit={formik.handleSubmit}>
                <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-text-secondary mb-1.5">
                        Email Address
                    </label>
                    <input
                        {...formik.getFieldProps("email")}
                        type="email"
                        placeholder="name@example.com"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-border-primary bg-bg-input text-text-primary text-sm placeholder:text-text-muted outline-none focus:ring-1 focus:ring-brand-primary transition-all"
                    />
                    {formik.errors.email && formik.touched.email && (
                        <p className="text-status-danger-text text-xs mt-1">{formik.errors.email}</p>
                    )}
                </div>
                <button
                    type="submit"
                    className="w-full bg-brand-primary hover:bg-brand-secondary text-white font-semibold py-2.5 px-4 rounded-xl shadow text-sm transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                    disabled={isSubmitting}
                >
                    {isSubmitting ? "Sending Reset Link..." : "Send Reset Link"}
                </button>
            </form>
        </div>
    );
};

export default ForgotPassword;