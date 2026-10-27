import { useFormik } from "formik";
import { useNavigate, useParams, Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { BiSolidShow, BiSolidHide } from "react-icons/bi";
import { BeatLoader } from "react-spinners";
import * as Yup from 'yup';
import { toast } from 'react-toastify';
import { joinContest } from "../shared/networking/api/contestApi/joinContest";
import { validateContestId } from "../shared/networking/api/contestApi/validateContestId";
import ThemeToggle from "../components/common/ThemeToggle";
import { useAuth } from "../context/AuthContext";

const ContestLogin = () => {
    const [showPassword, setShowPassword] = useState(false);
    const [loader, setLoader] = useState(false);
    const { id } = useParams();
    const navigate = useNavigate();
    const { setUser } = useAuth();

    const validationSchema = Yup.object({
        email: Yup.string().email('Invalid email').required('Email is Required'),
        password: Yup.string().required('Password Required'),
        code: Yup.string().required("Test Code is Required")
    });

    const formik = useFormik({
        initialValues: {
            email: '',
            password: '',
            code: '',
        },
        validationSchema,
        onSubmit: async (values) => {
            setLoader(true);
            const res = await joinContest({
                email: values.email,
                password: values.password,
                contestCode: values.code,
                contestId: id
            });
            if (res.error) {
                toast.error(res.error);
            } else {
                toast.success(res.message);
                if (res.newJoin) {
                    localStorage.clear();
                } else {
                    localStorage.removeItem("token");
                }
                if (res.user) {
                    setUser(res.user);
                }
                navigate("/test/questions", { state: { id: id } });
            }
            setLoader(false);
        },
        validateOnChange: false
    });

    useEffect(() => {
        const checkContest = async () => {
            const result = await validateContestId(id);
            if (result.err) {
                toast.error(result.err);
                navigate('/notfound');
            }
        };
        checkContest();
    }, [id, navigate]);

    return (
        <div className="relative min-h-screen flex items-center justify-center bg-bg-primary text-text-primary px-4 py-8">
            <div className="absolute top-5 right-6 z-10">
                <ThemeToggle />
            </div>

            <div className="w-full max-w-md bg-bg-secondary border border-border-primary rounded-2xl shadow-xl p-8">
                <div className="flex flex-col items-center mb-6">
                    <Link to="/" className="flex items-center gap-2 mb-2">
                        <img className="h-9 w-9 object-contain" src="/Logo_CodeFusion.png" alt="Logo" />
                        <span className="text-2xl font-black tracking-tight text-text-primary">
                            Code<span className="text-brand-primary">Fusion</span>
                        </span>
                    </Link>
                    <h3 className="text-lg font-bold text-text-primary">Contest Authentication</h3>
                    <p className="text-xs text-text-muted">Enter your contest access credentials</p>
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
                        <label className="block text-xs font-semibold uppercase tracking-wider text-text-secondary mb-1.5">
                            Password
                        </label>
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

                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-text-secondary mb-1.5">
                            Contest Access Code
                        </label>
                        <input
                            type="text"
                            name="code"
                            placeholder="Enter 6-digit test code"
                            value={formik.values.code}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-border-primary bg-bg-input text-text-primary text-sm placeholder:text-text-muted outline-none focus:ring-1 focus:ring-brand-primary transition-all uppercase tracking-wider font-mono"
                        />
                        {formik.touched.code && formik.errors.code && (
                            <p className="text-status-danger-text text-xs mt-1">{formik.errors.code}</p>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={loader}
                        className="w-full flex justify-center items-center bg-brand-primary hover:bg-brand-secondary text-white font-semibold py-2.5 rounded-xl shadow transition duration-200 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed text-sm"
                    >
                        {loader ? <BeatLoader color="#ffffff" size={8} /> : 'Enter Contest'}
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

export default ContestLogin;