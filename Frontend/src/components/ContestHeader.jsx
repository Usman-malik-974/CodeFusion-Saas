import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ContestTimer from "./ContestTimer";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";
import { Trophy, Code2 } from "lucide-react";
import ThemeToggle from "./common/ThemeToggle";

const ContestHeader = ({ contestId, contestName = "Contest Mode", questionTitle }) => {
    const navigate = useNavigate();
    const contestQuestions = useSelector(
        (state) => state.contestQuestions.contestQuestions[contestId] || []
    );

    if (!contestId) return null;

    return (
        <>
            {/* Fixed Contest Header */}
            <header className="fixed top-0 left-0 w-full flex justify-between items-center px-3 sm:px-8 py-2.5 sm:py-3 z-50 shadow-xs bg-bg-secondary/90 backdrop-blur-md border-b border-border-primary h-[68px] sm:h-[72px] transition-colors duration-200">
                {/* Left Section — Contest Info */}
                <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                    <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-brand-light border border-brand-border/50 text-brand-primary flex items-center justify-center shrink-0 shadow-xs">
                        <Trophy size={16} />
                    </div>
                    <div className="flex flex-col min-w-0">
                        <h2 className="font-bold text-xs sm:text-base text-text-primary tracking-tight truncate max-w-[130px] sm:max-w-xs">
                            {contestName}
                        </h2>
                        {questionTitle && (
                            <span className="text-[11px] text-text-muted flex items-center gap-1 truncate max-w-[130px] sm:max-w-xs">
                                <Code2 size={11} className="shrink-0" /> <span className="truncate">{questionTitle}</span>
                            </span>
                        )}
                    </div>
                </div>

                {/* Middle Section — Timer */}
                <div className="flex flex-col items-center justify-center bg-bg-tertiary/70 border border-border-primary px-2.5 sm:px-4 py-0.5 sm:py-1 rounded-xl shrink-0">
                    <ContestTimer id={contestId} />
                    <span className="text-[9px] sm:text-[10px] text-text-muted font-medium uppercase tracking-wider">
                        Timer
                    </span>
                </div>

                {/* Right Section — Questions + Actions */}
                <div className="flex items-center gap-2 sm:gap-6 shrink-0">
                    {/* Questions Quick-Jump Pills */}
                    <div className="hidden sm:flex items-center gap-2">
                        {contestQuestions.map((q, index) => (
                            <div
                                key={q._id || index}
                                className="relative group cursor-pointer"
                                onClick={() =>
                                    navigate("/question", {
                                        state: { questionData: q, contestId: contestId },
                                    })
                                }
                            >
                                <div
                                    className={`w-8 h-8 flex items-center justify-center rounded-lg text-xs font-bold border transition-all duration-200
                                    ${q.title === questionTitle 
                                        ? "bg-brand-primary text-white border-brand-primary shadow-xs" 
                                        : "bg-bg-tertiary text-text-secondary border-border-primary hover:bg-brand-light hover:text-brand-primary hover:border-brand-border"
                                    }`}
                                >
                                    {index + 1}
                                </div>
                                <span
                                    className="absolute -bottom-8 left-1/2 -translate-x-1/2 bg-text-primary text-text-inverse text-xs rounded-md px-2 py-1
                                    opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap shadow-md transition-opacity duration-200 z-50"
                                >
                                    {q.title}
                                </span>
                            </div>
                        ))}
                    </div>

                    <ThemeToggle size="sm" />

                    <button
                        className="bg-brand-primary hover:bg-brand-hover text-white px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-semibold shadow-xs transition-all cursor-pointer"
                        onClick={() =>
                            toast.info("Contest submission logic can be added here.")
                        }
                    >
                        Submit
                    </button>
                </div>
            </header>

            {/* Spacer div so content below isn't hidden */}
            <div className="h-[72px]" />
        </>
    );
};

export default ContestHeader;
