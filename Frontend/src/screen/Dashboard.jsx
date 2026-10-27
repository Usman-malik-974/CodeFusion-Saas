import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { BiLogOut } from "react-icons/bi";
import { getUserQuestions } from "../shared/networking/api/questionApi/getUserQuestions";
import { getUserBatches } from "../shared/networking/api/userApi/getUserBatches";
import { logoutUser } from "../shared/networking/api/userApi/logoutUser";
import { HashLoader } from "react-spinners";
import { toast } from "react-toastify";
import ThemeToggle from "../components/common/ThemeToggle";
import { Code, BookOpen, Layers, UserCheck } from "lucide-react";

const Dashboard = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState("questions");
    const [questions, setQuestions] = useState([]);
    const [userBatches, setUserBatches] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const location = useLocation();
    const name = location.state?.name;

    const handleLogout = async () => {
        await logoutUser();
        localStorage.removeItem("token");
        navigate("/login");
    };

    const tabs = [
        { id: "questions", label: "Questions", icon: BookOpen },
        { id: "batches", label: "Batches", icon: Layers },
    ];

    useEffect(() => {
        async function getData() {
            setIsLoading(true);
            try {
                if (activeTab === 'questions') {
                    const res = await getUserQuestions();
                    if (res.status && (res.status >= 401 && res.status <= 404)) {
                        toast.error("Unauthorized Access");
                        navigate("/login");
                        return;
                    }
                    setQuestions(res.questions || []);
                } else if (activeTab === 'batches') {
                    const res = await getUserBatches();
                    if (res.status && (res.status >= 401 && res.status <= 404)) {
                        toast.error("Unauthorized Access");
                        navigate("/login");
                        return;
                    }
                    setUserBatches(res.batches || []);
                }
            } catch (err) {
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        }
        getData();
    }, [activeTab]);

    const getDifficultyBadgeColor = (level) => {
        switch (level) {
            case 'Easy':
                return 'bg-status-success-bg text-status-success border border-status-success/30';
            case 'Medium':
                return 'bg-status-warning-bg text-status-warning border border-status-warning/30';
            case 'Hard':
                return 'bg-status-danger-bg text-status-danger border border-status-danger/30';
            default:
                return 'bg-bg-tertiary text-text-muted border border-border-primary';
        }
    };

    const handleViewClick = (id) => {
        navigate(`/question`, {
            state: {
                questionData: questions.find((question) => question.id === id)
            }
        });
    };

    return (
        <div className="min-h-screen bg-bg-primary text-text-primary transition-colors duration-200">
            {/* User Navbar */}
            <header className="sticky top-0 z-40 bg-bg-secondary/85 backdrop-blur-md border-b border-border-primary px-4 sm:px-8 py-3.5 flex justify-between items-center transition-colors duration-200 shadow-xs">
                {/* Brand */}
                <div 
                    onClick={() => navigate("/dashboard")}
                    className="flex items-center gap-2.5 cursor-pointer select-none group"
                >
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-primary to-indigo-400 flex items-center justify-center text-white shadow-sm shadow-brand-primary/20 group-hover:scale-105 transition-transform duration-200">
                        <Code size={20} className="stroke-[2.5]" />
                    </div>
                    <span className="text-xl font-bold tracking-tight text-text-primary">
                        Code<span className="text-brand-primary">Fusion</span>
                    </span>
                </div>

                {/* Right: User Chip + Theme + Logout */}
                <div className="flex items-center gap-3 sm:gap-4">
                    <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-bg-tertiary border border-border-primary text-xs font-semibold text-text-secondary">
                        <UserCheck size={14} className="text-brand-primary" />
                        <span>{name || "Student / User"}</span>
                    </div>

                    <ThemeToggle size="md" />

                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-text-secondary hover:text-status-danger hover:bg-status-danger-bg rounded-lg border border-transparent hover:border-status-danger/30 transition-all duration-200 cursor-pointer"
                        title="Sign out"
                    >
                        <BiLogOut size={18} />
                        <span className="hidden sm:inline">Logout</span>
                    </button>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Welcome Card & Stats */}
                <div className="mb-8 p-6 sm:p-8 rounded-2xl bg-gradient-to-r from-bg-secondary via-bg-secondary to-brand-light/30 border border-border-primary shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-text-primary tracking-tight">
                            Welcome back, <span className="text-brand-primary">{name || "Coder"}</span> 👋
                        </h1>
                        <p className="text-sm sm:text-base text-text-secondary mt-1">
                            Continue your problem solving journey and track your batch assignments.
                        </p>
                    </div>

                    {/* Navigation Tabs */}
                    <div className="flex items-center gap-1 bg-bg-tertiary/70 p-1.5 rounded-xl border border-border-primary self-start sm:self-auto">
                        {tabs.map(({ id, label, icon: Icon }) => (
                            <button
                                key={id}
                                onClick={() => setActiveTab(id)}
                                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200 cursor-pointer
                                    ${activeTab === id
                                        ? "bg-bg-secondary text-brand-primary shadow-xs ring-1 ring-border-primary"
                                        : "text-text-secondary hover:text-text-primary hover:bg-bg-hover"
                                    }`}
                            >
                                <Icon size={16} />
                                <span>{label}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Content */}
                {isLoading && (
                    <div className="flex items-center justify-center h-64 bg-bg-secondary border border-border-primary rounded-2xl">
                        <HashLoader color="#3B82F6" size={60} />
                    </div>
                )}

                {!isLoading && activeTab === "questions" && (
                    <div>
                        {questions.length > 0 ? (
                            <div className="bg-bg-secondary rounded-2xl border border-border-primary shadow-xs overflow-hidden">
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-border-primary text-left text-sm">
                                        <thead className="bg-bg-tertiary/60 text-xs font-semibold uppercase text-text-secondary tracking-wider border-b border-border-primary">
                                            <tr>
                                                <th className="px-5 py-3.5 whitespace-nowrap">#</th>
                                                <th className="px-5 py-3.5 whitespace-nowrap">Title</th>
                                                <th className="px-5 py-3.5 whitespace-nowrap">Tags</th>
                                                <th className="px-5 py-3.5 whitespace-nowrap">Difficulty</th>
                                                <th className="px-5 py-3.5 whitespace-nowrap text-right">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-border-primary text-text-primary">
                                            {questions.map((question, index) => (
                                                <tr 
                                                    key={question.id} 
                                                    className="hover:bg-bg-hover/80 transition-colors duration-150 even:bg-bg-tertiary/20"
                                                >
                                                    <td className="px-6 py-4 font-mono text-xs text-text-muted">{index + 1}</td>
                                                    <td className="px-6 py-4 font-semibold text-text-primary">
                                                        {question.title}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="flex flex-wrap gap-1.5">
                                                            {question.tags.map((tag, tagIndex) => (
                                                                <span
                                                                    key={tagIndex}
                                                                    className="bg-brand-light text-brand-primary border border-brand-border/40 px-2 py-0.5 rounded-full text-xs font-medium"
                                                                >
                                                                    {tag}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${getDifficultyBadgeColor(question.difficulty)}`}>
                                                            {question.difficulty}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 text-right">
                                                        <button
                                                            onClick={() => handleViewClick(question.id)}
                                                            className="bg-brand-primary hover:bg-brand-hover text-white px-3.5 py-1.5 font-medium rounded-lg text-xs shadow-xs hover:shadow transition-all cursor-pointer"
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
                            <div className="text-center py-16 bg-bg-secondary border border-border-primary rounded-2xl">
                                <h3 className="text-lg font-semibold text-text-muted">No assigned questions found</h3>
                                <p className="text-sm text-text-secondary mt-1">Questions assigned to you or your batch will show up here.</p>
                            </div>
                        )}
                    </div>
                )}

                {!isLoading && activeTab === "batches" && (
                    <div>
                        {userBatches.length > 0 ? (
                            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                {userBatches.map((batch) => {
                                    const percent = batch.questionCount
                                        ? Math.round((batch.solvedQuestions * 100) / batch.questionCount)
                                        : 0;
                                    return (
                                        <div
                                            key={batch.id}
                                            className="bg-bg-secondary hover:bg-bg-secondary rounded-2xl p-6 border border-border-primary hover:border-brand-border shadow-xs hover:shadow-md flex flex-col cursor-pointer transition-all duration-200 group"
                                            onClick={() => {
                                                navigate("/users/batch", {
                                                    state: { batchID: batch.id },
                                                });
                                            }}
                                        >
                                            <div className="flex items-center gap-3 mb-4">
                                                <div className="w-10 h-10 rounded-xl bg-brand-light text-brand-primary flex items-center justify-center group-hover:scale-105 transition-transform">
                                                    <Layers size={20} />
                                                </div>
                                                <h4 className="text-lg font-bold text-text-primary group-hover:text-brand-primary transition-colors">
                                                    {batch.name}
                                                </h4>
                                            </div>

                                            {/* Progress Section */}
                                            <div className="mt-auto w-full pt-4 border-t border-border-primary">
                                                <div className="flex justify-between text-xs text-text-secondary mb-1.5 font-medium">
                                                    <span>Progress ({percent}%)</span>
                                                    <span>
                                                        {batch.solvedQuestions || 0} / {batch.questionCount || 0}
                                                    </span>
                                                </div>

                                                <div className="w-full h-2 bg-bg-tertiary rounded-full overflow-hidden">
                                                    <div
                                                        className={`h-full transition-all duration-500 rounded-full ${
                                                            percent === 100
                                                                ? "bg-status-success"
                                                                : percent >= 50
                                                                ? "bg-brand-primary"
                                                                : "bg-status-warning"
                                                        }`}
                                                        style={{ width: `${percent}%` }}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="text-center py-16 bg-bg-secondary border border-border-primary rounded-2xl">
                                <h3 className="text-lg font-semibold text-text-muted">No batches assigned</h3>
                                <p className="text-sm text-text-secondary mt-1">When an instructor assigns you to a batch, it will appear here.</p>
                            </div>
                        )}
                    </div>
                )}
            </main>
        </div>
    );
};

export default Dashboard;
