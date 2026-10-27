import { useState, useEffect } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { BiLogOut } from "react-icons/bi";
import { ArrowLeft, Layers } from "lucide-react";
import { HashLoader } from "react-spinners";
import { toast } from "react-toastify";
import { getBatchQuestions } from "../shared/networking/api/batchApi/getBatchQuestions";
import { logoutUser } from "../shared/networking/api/userApi/logoutUser";
import ThemeToggle from "../components/common/ThemeToggle";

const BatchDashboard = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const batchID = location.state?.batchID;

    const [questions, setQuestions] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    const handleLogout = async () => {
        await logoutUser();
        localStorage.removeItem("token");
        navigate("/login");
    };

    useEffect(() => {
        async function fetchQuestions() {
            if (!batchID) {
                toast.error("No batch selected");
                navigate("/dashboard");
                return;
            }

            setIsLoading(true);
            const res = await getBatchQuestions(batchID);
            setIsLoading(false);

            if (res.status && res.status >= 401 && res.status <= 404) {
                toast.error("Unauthorized Access");
                navigate("/login");
                return;
            }

            setQuestions(res.questions || []);
        }

        fetchQuestions();
    }, [batchID]);

    const getDifficultyBadgeColor = (level) => {
        switch (level) {
            case "Easy":
                return "bg-status-success-bg text-status-success-text border border-status-success-border";
            case "Medium":
                return "bg-status-warning-bg text-status-warning-text border border-status-warning-border";
            case "Hard":
                return "bg-status-danger-bg text-status-danger-text border border-status-danger-border";
            default:
                return "bg-bg-tertiary text-text-secondary border border-border-primary";
        }
    };

    const handleViewClick = (id) => {
        const question = questions.find((q) => q.id === id);
        navigate("/question", {
            state: {
                questionData: question,
                batchId: batchID,
            },
        });
    };

    return (
        <div className="min-h-screen bg-bg-primary text-text-primary flex flex-col">
            {/* Top Navigation Bar */}
            <header className="sticky top-0 z-40 bg-bg-secondary/85 backdrop-blur-md border-b border-border-primary px-4 lg:px-8 py-3">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Link
                            to="/dashboard"
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border-primary bg-bg-tertiary text-text-secondary hover:text-text-primary hover:border-brand-primary text-xs font-semibold transition-all"
                        >
                            <ArrowLeft className="w-3.5 h-3.5" />
                            <span>Dashboard</span>
                        </Link>
                        <div className="h-4 w-px bg-border-primary" />
                        <div className="flex items-center gap-2">
                            <Layers className="w-4 h-4 text-brand-primary" />
                            <h1 className="text-sm font-bold text-text-primary">Batch Questions</h1>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <ThemeToggle />
                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border border-status-danger-border bg-status-danger-bg/50 text-status-danger-text hover:bg-status-danger-bg transition-colors cursor-pointer"
                        >
                            <BiLogOut size={16} />
                            <span>Logout</span>
                        </button>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 max-w-7xl w-full mx-auto p-4 lg:p-8">
                {isLoading ? (
                    <div className="flex items-center justify-center h-64">
                        <HashLoader color="#3B82F6" size={60} />
                    </div>
                ) : (
                    <div>
                        {questions.length > 0 ? (
                            <div className="bg-bg-secondary border border-border-primary rounded-2xl shadow-sm overflow-hidden">
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-border-primary text-xs">
                                        <thead className="bg-bg-tertiary text-left uppercase font-semibold text-text-muted">
                                            <tr>
                                                <th className="px-4 py-3">#</th>
                                                <th className="px-4 py-3">Title</th>
                                                <th className="px-4 py-3">Tags</th>
                                                <th className="px-4 py-3">Difficulty</th>
                                                <th className="px-4 py-3 text-right">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-border-primary bg-bg-secondary text-text-primary">
                                            {questions.map((question, index) => (
                                                <tr key={question.id} className="hover:bg-bg-tertiary/40 transition">
                                                    <td className="px-4 py-3 font-semibold text-text-muted">{index + 1}</td>
                                                    <td className="px-4 py-3 font-semibold text-text-primary">{question.title}</td>
                                                    <td className="px-4 py-3">
                                                        <div className="flex flex-wrap gap-1.5">
                                                            {question.tags?.map((tag, tagIndex) => (
                                                                <span
                                                                    key={tagIndex}
                                                                    className="bg-bg-tertiary text-text-secondary border border-border-primary px-2.5 py-0.5 rounded-full text-[11px] font-medium"
                                                                >
                                                                    {tag}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${getDifficultyBadgeColor(question.difficulty)}`}>
                                                            {question.difficulty}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3 text-right">
                                                        <button
                                                            onClick={() => handleViewClick(question.id)}
                                                            className="bg-brand-primary hover:bg-brand-secondary text-white px-3.5 py-1.5 font-semibold rounded-lg text-xs transition cursor-pointer shadow-sm hover:shadow"
                                                        >
                                                            Solve
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        ) : (
                            <div className="bg-bg-secondary border border-border-primary rounded-2xl p-12 text-center">
                                <h3 className="text-lg font-bold text-text-muted mb-1">No Questions Assigned</h3>
                                <p className="text-xs text-text-muted">This batch does not currently have any practice questions assigned to it.</p>
                            </div>
                        )}
                    </div>
                )}
            </main>
        </div>
    );
};

export default BatchDashboard;
