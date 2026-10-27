import React, { useEffect, useState } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { Link, useNavigate } from 'react-router-dom';
import { BeatLoader } from 'react-spinners';
import { loginUser } from '../shared/networking/api/userApi/loginUser';
import { BiSolidShow, BiSolidHide } from "react-icons/bi";
import { toast } from 'react-toastify';
import ForgotPassword from '../components/ForgotPassword';
import ThemeToggle from '../components/common/ThemeToggle';
import { useAuth } from '../context/AuthContext';

const Login = () => {
    const [loader, setLoader] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showForgotPasswordForm, setShowForgotPasswordForm] = useState(false);
    const navigate = useNavigate();
    const { user, loading, setUser } = useAuth();

    useEffect(() => {
        if (!loading && user) {
            navigate(user.role === 'admin' ? '/admin' : '/dashboard', { replace: true });
        }
    }, [user, loading, navigate]);

    const validationSchema = Yup.object({
        email: Yup.string().email('Invalid email').required('Email is Required'),
        password: Yup.string().required('Password Required'),
    });

    const formik = useFormik({
        initialValues: {
            email: '',
            password: ''
        },
        validationSchema,
        onSubmit: async (values) => {
            setLoader(true);
            try {
                const res = await loginUser(values.email.trim(), values.password.trim());
                if (res.user) {
                    const userDetails = res.user;
                    localStorage.removeItem("token");
                    setUser(userDetails);
                    if (userDetails.role === 'admin') {
                        navigate("/admin");
                    } else {
                        navigate("/dashboard", {
                            state: { name: userDetails.name },
                        });
                    }
                } else {
                    throw new Error(res.error);
                }
            } catch (error) {
                toast.error(error.message || "Login failed");
            } finally {
                setLoader(false);
            }
        },
        validateOnChange: false
    });

    return (
        <div className="relative min-h-screen flex items-center justify-center bg-bg-primary text-text-primary px-4 py-8">
            {/* Theme Toggle Top Right */}
            <div className="absolute top-5 right-6 z-10">
                <ThemeToggle />
            </div>

            {showForgotPasswordForm && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4">
                    <ForgotPassword onClose={() => setShowForgotPasswordForm(false)} />
                </div>
            )}

            <div className="w-full max-w-md bg-bg-secondary border border-border-primary rounded-2xl shadow-xl p-8 relative">
                {/* Brand Logo & Title */}
                <div className="flex flex-col items-center mb-6">
                    <Link to="/" className="flex items-center gap-2.5 mb-2 hover:opacity-90 transition-opacity">
                        <img className="h-9 w-9 object-contain" src="/Logo_CodeFusion.png" alt="Logo" />
                        <span className="text-2xl font-black tracking-tight text-text-primary">
                            Code<span className="text-brand-primary">Fusion</span>
                        </span>
                    </Link>
                    <p className="text-xs text-text-muted">Sign in to your account to continue</p>
                </div>

                <form onSubmit={formik.handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-text-secondary mb-1.5">
                            Email Address
                        </label>
                        <input
                            type="email"
                            name="email"
                            placeholder="name@example.com"
                            value={formik.values.email}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-border-primary bg-bg-input text-text-primary text-sm placeholder:text-text-muted outline-none focus:ring-1 focus:ring-brand-primary transition-all"
                        />
                        {formik.touched.email && formik.errors.email && (
                            <p className="text-status-danger-text text-xs mt-1">{formik.errors.email}</p>
                        )}
                    </div>

                    <div>
                        <div className="flex items-center justify-between mb-1.5">
                            <label className="block text-xs font-semibold uppercase tracking-wider text-text-secondary">
                                Password
                            </label>
                            <button
                                type="button"
                                className="text-xs text-brand-primary hover:text-brand-secondary transition-colors cursor-pointer"
                                onClick={() => setShowForgotPasswordForm(true)}
                            >
                                Forgot password?
                            </button>
                        </div>

                        <div className="relative">
                            <input
                                type={showPassword ? "text" : "password"}
                                name="password"
                                placeholder="••••••••"
                                value={formik.values.password}
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                                className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-border-primary bg-bg-input text-text-primary text-sm placeholder:text-text-muted outline-none focus:ring-1 focus:ring-brand-primary transition-all"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((prev) => !prev)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary transition-colors cursor-pointer"
                            >
                                {showPassword ? <BiSolidHide size={18} /> : <BiSolidShow size={18} />}
                            </button>
                        </div>

                        {formik.touched.password && formik.errors.password && (
                            <p className="text-status-danger-text text-xs mt-1">{formik.errors.password}</p>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={loader}
                        className="w-full flex justify-center items-center bg-brand-primary hover:bg-brand-secondary text-white font-semibold py-2.5 rounded-xl shadow transition duration-200 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed text-sm"
                    >
                        {loader ? <BeatLoader color="#ffffff" size={8} /> : 'Sign In'}
                    </button>
                </form>

                <div className="mt-6 pt-4 border-t border-border-primary text-center">
                    <Link to="/" className="text-xs text-text-muted hover:text-text-primary transition-colors">
                        ← Back to Homepage
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default Login;
