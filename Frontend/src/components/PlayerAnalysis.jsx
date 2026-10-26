import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { getUserPerformance } from "../shared/networking/api/contestApi/getUserPerformance";
import HashLoader from "react-spinners/HashLoader";
import { ChevronDown, ChevronUp, Code2, X } from "lucide-react";
import React from "react";

const PlayerAnalysis = ({ playerAnalysisData }) => {
    const { userId, contestId } = playerAnalysisData;
    const [isLoading, setIsLoading] = useState(false);
    const [playerData, setPlayerData] = useState([]);
    const [expandingId, setExpandingId] = useState(null);
    const [viewingCode, setViewingCode] = useState(null);

    useEffect(() => {
        const fetchPlayerData = async () => {
            try {
                setIsLoading(true);
                const res = await getUserPerformance(contestId, userId);
                if (res.error) {
                    toast.error(res.error);
                    return;
                }
                setPlayerData(res);
            } catch (e) {
                toast.error("Something Went Wrong");
            } finally {
                setIsLoading(false);
            }
        };
        fetchPlayerData();
    }, [contestId, userId]);

    const getDifficultyBadgeColor = (level) => {
        switch (level?.toLowerCase()) {
            case "easy":
                return "bg-status-success-bg text-status-success-text border border-status-success-border";
            case "medium":
                return "bg-status-warning-bg text-status-warning-text border border-status-warning-border";
            case "hard":
                return "bg-status-danger-bg text-status-danger-text border border-status-danger-border";
            default:
                return "bg-bg-tertiary text-text-secondary border border-border-primary";
        }
    };

    return (
        <div className="relative">
            <div className="flex items-center gap-3 mb-6 pb-3 border-b border-border-primary">
                <div className="p-2 rounded-xl bg-brand-primary/10 text-brand-primary">
                    <Code2 size={22} />
                </div>
                <div>
                    <h3 className="text-xl font-bold text-text-primary tracking-tight">
                        Participant Performance Analysis
                    </h3>
                    <p className="text-xs text-text-muted mt-0.5">
                        Question breakdown, test case verdicts, and submission history
                    </p>
                </div>
            </div>

            <div className="w-full bg-bg-secondary border border-border-primary rounded-xl overflow-hidden shadow-sm">
                {isLoading && (
                    <div className="flex items-center justify-center h-64">
                        <HashLoader color="#3B82F6" size={60} />
                    </div>
                )}

                {!isLoading && (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead className="bg-bg-tertiary/70 text-text-secondary text-xs uppercase tracking-wider font-semibold border-b border-border-primary">
                                <tr>
                                    <th className="px-4 py-3">#</th>
                                    <th className="px-4 py-3">Question Title</th>
                                    <th className="px-4 py-3">Difficulty</th>
                                    <th className="px-4 py-3 text-center">Max Marks</th>
                                    <th className="px-4 py-3 text-center">Submissions</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-border-primary text-sm">
                                {playerData.length > 0 ? (
                                    playerData.map((q, idx) => (
                                        <React.Fragment key={q.questionId}>
                                            {/* Main row */}
                                            <tr
                                                className="hover:bg-bg-tertiary/30 transition cursor-pointer"
                                                onClick={() =>
                                                    setExpandingId(
                                                        expandingId === q.questionId ? null : q.questionId
                                                    )
                                                }
                                            >
                                                <td className="px-4 py-3 text-text-muted text-xs">{idx + 1}</td>
                                                <td className="px-4 py-3 font-medium text-text-primary">{q.title}</td>
                                                <td className="px-4 py-3">
                                                    <span
                                                        className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${getDifficultyBadgeColor(
                                                            q.difficulty
                                                        )}`}
                                                    >
                                                        {q?.difficulty || "Unknown"}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 text-center font-semibold text-text-primary">{q.maxMarks}</td>
                                                <td className="px-4 py-3">
                                                    <div className="flex items-center justify-center gap-2">
                                                        <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-medium bg-bg-tertiary text-text-secondary">
                                                            {q.submissions.length}
                                                        </span>
                                                        <button
                                                            className="p-1 rounded-md text-text-muted hover:text-text-primary hover:bg-bg-tertiary transition cursor-pointer"
                                                            title="Toggle Details"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                setExpandingId(
                                                                    expandingId === q.questionId ? null : q.questionId
                                                                );
                                                            }}
                                                        >
                                                            {expandingId === q.questionId ? (
                                                                <ChevronUp size={16} />
                                                            ) : (
                                                                <ChevronDown size={16} />
                                                            )}
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>

                                            {/* Expanded row */}
                                            {expandingId === q.questionId && (
                                                <tr className="bg-bg-primary/50">
                                                    <td colSpan={5} className="px-4 py-4">
                                                        {q.submissions.length > 0 ? (
                                                            <div className="max-h-80 overflow-y-auto border border-border-primary rounded-xl bg-bg-secondary">
                                                                <table className="w-full text-left border-collapse">
                                                                    <thead className="bg-bg-tertiary text-text-secondary text-xs uppercase tracking-wider font-semibold border-b border-border-primary sticky top-0">
                                                                        <tr>
                                                                            <th className="px-4 py-2.5">Language</th>
                                                                            <th className="px-4 py-2.5">Submitted At</th>
                                                                            <th className="px-4 py-2.5 text-center">Testcases</th>
                                                                            <th className="px-4 py-2.5 text-center">Marks</th>
                                                                            <th className="px-4 py-2.5 text-center">Action</th>
                                                                        </tr>
                                                                    </thead>
                                                                    <tbody className="divide-y divide-border-primary text-xs">
                                                                        {q.submissions.map((sub, i) => {
                                                                            const allPassed = sub.passed === sub.total;
                                                                            return (
                                                                                <tr
                                                                                    key={i}
                                                                                    className="hover:bg-bg-tertiary/20 transition"
                                                                                >
                                                                                    <td className="px-4 py-2.5 font-medium text-text-primary">
                                                                                        {sub.language}
                                                                                    </td>
                                                                                    <td className="px-4 py-2.5 text-text-secondary">
                                                                                        {new Date(sub.submittedAt).toLocaleString()}
                                                                                    </td>
                                                                                    <td className="px-4 py-2.5 text-center">
                                                                                        <span className={`font-semibold ${
                                                                                            allPassed ? "text-status-success-text" : "text-status-danger-text"
                                                                                        }`}>
                                                                                            {sub.passed}/{sub.total}
                                                                                        </span>
                                                                                    </td>
                                                                                    <td className="px-4 py-2.5 text-center font-bold text-status-success-text">
                                                                                        {sub.obtainedMarks}
                                                                                    </td>
                                                                                    <td className="px-4 py-2.5 text-center">
                                                                                        <button
                                                                                            className="bg-brand-primary/10 hover:bg-brand-primary text-brand-primary hover:text-white px-2.5 py-1 rounded-lg text-xs font-medium transition cursor-pointer"
                                                                                            onClick={(e) => {
                                                                                                e.stopPropagation();
                                                                                                setViewingCode(sub.code);
                                                                                            }}
                                                                                        >
                                                                                            View Code
                                                                                        </button>
                                                                                    </td>
                                                                                </tr>
                                                                            );
                                                                        })}
                                                                    </tbody>
                                                                </table>
                                                            </div>
                                                        ) : (
                                                            <p className="text-text-muted italic text-xs py-2 text-center">
                                                                No submissions found for this question
                                                            </p>
                                                        )}
                                                    </td>
                                                </tr>
                                            )}
                                        </React.Fragment>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={5}
                                            className="px-6 py-10 text-center text-text-muted italic text-sm"
                                        >
                                            No questions recorded for this participant
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Code Modal */}
            {viewingCode && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                    <div className="bg-bg-secondary border border-border-primary rounded-2xl shadow-2xl w-full max-w-3xl max-h-[80vh] flex flex-col overflow-hidden">
                        <div className="flex justify-between items-center px-5 py-4 border-b border-border-primary bg-bg-tertiary/40">
                            <h2 className="text-base font-semibold text-text-primary">Submitted Code Solution</h2>
                            <button
                                className="text-text-muted hover:text-text-primary p-1.5 rounded-lg hover:bg-bg-tertiary transition cursor-pointer"
                                onClick={() => setViewingCode(null)}
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="p-4 overflow-auto flex-1 bg-bg-input">
                            <pre className="whitespace-pre-wrap font-mono text-xs text-text-primary selection:bg-brand-primary/20">
                                {viewingCode}
                            </pre>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PlayerAnalysis;
