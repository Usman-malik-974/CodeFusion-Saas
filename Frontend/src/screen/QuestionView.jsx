import { useParams, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { Editor } from "@monaco-editor/react";
import { MdDarkMode, MdOutlineDarkMode } from "react-icons/md";
import { VscRunAll } from "react-icons/vsc";
import { ClipLoader } from "react-spinners";
import { runCode } from "../shared/networking/api/codeApi/runCode";
import TestCaseDock from "../components/TestCaseDock";
import { runTestCases } from "../shared/networking/api/codeApi/runTestCases";
import { getQuestionSubmissions } from "../shared/networking/api/codeApi/getQuestionSubmissions";
import { SiTicktick } from "react-icons/si";
import ContestTimer from "../components/ContestTimer";
import { useDispatch } from "react-redux";
import { markQuestionSolved } from "../app/slices/contestQuestionsSlice";
import socket from "../shared/soket"
import ContestHeader from "../components/ContestHeader";
import { MdFullscreen } from "react-icons/md";
import { toast } from 'react-toastify'
import { useCallback } from "react";
import useContestActivityTracker from "../hooks/useContestActivityTracker";
import { useTheme } from "../theme/ThemeContext";
import ThemeToggle from "../components/common/ThemeToggle";


const QuestionView = () => {
    // const { id } = useParams();
    const { isDark, toggleTheme } = useTheme();
    const location = useLocation();
    const question = location?.state?.questionData;
    const contestId = location?.state?.contestId;
    const batchId = location?.state?.batchId;
    // console.log(question);

    // const [testCaseOpen, setTestCaseOpen] = useState(true);
    const [language, setLanguage] = useState("c");
    const [code, setCode] = useState(`#include <stdio.h>
int main() {
    printf("Hello, World!");
    return 0;
}`);

    const [loader, showLoader] = useState(false);
    const [testResults, setTestResults] = useState(null);
    const [errorMessage, setErrorMessage] = useState(null);
    const [customInput, setCustomInput] = useState("");
    const [customOutput, setCustomOutput] = useState("");
    const [useCustomInput, setUseCustomInput] = useState(false);
    const [testCaseRunSuccess, setTestCaseRunSuccess] = useState(false);
    const [activeTab, setActiveTab] = useState("question");
    const [submissions, setSubmissions] = useState([]);
    const [showFullScreenPopup, setShowFullScreenPopup] = useState(false);
    const [runProgress, setRunProgress] = useState(null);
    // const violations = useContestActivityTracker();

    const [viewingCode, setViewingCode] = useState(null);
    const dispatch = useDispatch();
    const navigate = useNavigate();


    useEffect(() => {
        if (!question) {
            toast.error("No question selected");
            navigate("/dashboard", { replace: true });
            return;
        }
        const prevData = JSON.parse(localStorage.getItem(question.id));
        if (prevData && prevData.code && language === prevData.language) {
            if (contestId) {
                if (prevData.contestId == contestId) {
                    setCode(prevData.code);
                }
                return;
            }
            setCode(prevData.code);
        }
    }, [language, question, contestId, navigate]);

    useEffect(() => {
        const handleStatus = (data) => {
            setRunProgress(data);
        };

        const handleProgress = ({ index, completed, total, result }) => {
            setRunProgress({
                status: "Running test cases...",
                completed,
                total,
            });
            setTestResults((prev) => {
                const updated = Array.isArray(prev) ? [...prev] : [];
                updated[index] = result;
                return updated;
            });
        };

        socket.on("testcase-status", handleStatus);
        socket.on("testcase-progress", handleProgress);

        return () => {
            socket.off("testcase-status", handleStatus);
            socket.off("testcase-progress", handleProgress);
        };
    }, []);

    useEffect(() => {
        if (!contestId) return;
        // console.log(contestId);
        socket.emit("joinContestRoom", { id: contestId });
        // socket.on("contest-time-increased", ({ contestId, addedSeconds }) => {
        //     console.log("Increase by", addedSeconds);
        //     console.log(contestId);
        // })
        // socket.on("contest-ended", ({ contestId }) => {
        //     console.log("Ended ", contestId);
        // })
        return () => {
            socket.emit("leaveContestRoom", { id: contestId });
        }
    }, [contestId]);

    // useEffect(() => {
    //     let prevCode = JSON.parse(localStorage.getItem(question.id));
    //     if (prevCode && prevCode.language && prevCode.language === language && prevCode.code != "") {
    //         setCode(prevCode.code);
    //     }
    // }, [language])

    const goFullScreen = () => {
        const elem = document.documentElement;
        if (elem.requestFullscreen) {
            elem.requestFullscreen();
        } else if (elem.webkitRequestFullscreen) { // Safari
            elem.webkitRequestFullscreen();
        } else if (elem.msRequestFullscreen) { // IE11
            elem.msRequestFullscreen();
        }
        sessionStorage.setItem("fullscreen", "true");
    };

    // useEffect(() => {
    //     console.log("tabSwitchCount ",violations.tabSwitchCount);
    //     console.log("fullscreenExitCount ",violations.fullscreenExitCount);
    //     console.log("blurCount ",violations.blurCount);
    //     if (violations.totalViolations > 0) {
    //         toast.warning(`⚠️ ${violations.totalViolations} suspicious actions detected.`);
    //     }
    // }, [violations.totalViolations]);

    // const [fullscreenchange, setfullscreenchange] = useState(0);
    // const [tabswitch, settabswitch] = useState(0);
    // const [visibilitychange,setvisibilitychange]=useState(0);

    // useEffect(() => {
    //     console.log("Full screnn change ", fullscreenchange);
    //     console.log("Tab switch change ", tabswitch);
    // }, [fullscreenchange, tabswitch])

    useEffect(() => {

        const handleFullScreenChange = () => {
            // setfullscreenchange((prev) => prev + 1);

            socket.emit("fullScreenChange", { contestId })
        }
        const handleTabSwitch = () => {
            // settabswitch((prev) => prev + 1);
            socket.emit("tabSwitch", { contestId })
        }
        document.addEventListener("fullscreenchange", handleFullScreenChange);
        document.addEventListener("webkitfullscreenchange", handleFullScreenChange);
        document.addEventListener("visibilitychange", handleTabSwitch);
        window.addEventListener("blur", handleTabSwitch);

        return () => {
            document.removeEventListener("fullscreenchange", handleFullScreenChange);
            document.removeEventListener("webkitfullscreenchange", handleFullScreenChange);
            document.removeEventListener("visibilitychange", handleTabSwitch);
            window.removeEventListener("blur", handleTabSwitch);
        };
    }, [])

    // 2️⃣ Detect when user exits fullscreen (e.g., presses ESC)

    useEffect(() => {
        const handleFullScreenChange = () => {
            if (!document.fullscreenElement) {
                console.log("🚨 User exited fullscreen");
                // toast.error("You exited fullscreen mode! Please return.");
                // Optionally re-enter fullscreen or end contest
                // document.documentElement.requestFullscreen().catch(() => { });
                sessionStorage.removeItem("fullscreen");
                setShowFullScreenPopup(true); // Show popup again if needed
            }
        };

        document.addEventListener("fullscreenchange", handleFullScreenChange);

        return () => {
            document.removeEventListener("fullscreenchange", handleFullScreenChange);
        };
    }, []);






    // 3️⃣ Show popup or go fullscreen on mount/contest start
    useEffect(() => {
        const isFullscreen = sessionStorage.getItem("fullscreen");

        if (isFullscreen) {
            goFullScreen(); // Continue fullscreen if previously active
            return;
        }

        if (contestId) setShowFullScreenPopup(true); // Ask to go fullscreen
    }, [contestId]);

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

    const handleRun = async () => {
        showLoader(true);

        // Reset states before running
        setErrorMessage(null);
        setTestResults(null);
        setCustomOutput(null);

        if (useCustomInput) {
            // Run with custom input
            const res = await runCode(code.trim(), language, customInput.trim());

            if (res.error) {
                setErrorMessage(res.error);
            } else {
                setCustomOutput(res.output); // ✅ triggers console tab
            }
        } else {
            setTestCaseRunSuccess(true);
            setTestResults(
                (question?.testCases || []).map(() => ({ verdict: "Running" }))
            );
            setRunProgress({
                status: "Starting...",
                completed: 0,
                total: question?.testCases?.length || 0,
            });

            // Run with test cases
            const payload = {
                code,
                language,
                questionId: question.id,
                socketId: socket.id,
                ...(contestId && { contestId }),
                ...(batchId && { batchId }),
            };

            const res = await runTestCases(payload);
            setRunProgress(null);

            if (res.status && (res.status >= 401 && res.status <= 404)) {
                toast.error("Unauthorized Access");
                navigate("/login");
                return;
            }
            // console.log(res,res.error);
            if (res.error) {
                setTestResults(null);
                setErrorMessage(res.error);
            } else {
                setTestResults(res.results);
                const allPassed = res.results.every(r => r.verdict === "Passed");
                if (contestId && allPassed) {
                    dispatch(markQuestionSolved({ contestId, questionId: question.id }));
                }
                setTestCaseRunSuccess(true); // ✅ triggers testcases tab
            }
        }

        showLoader(false);
    };


    const handleLanguageChange = (lang) => {
        setLanguage(lang);
        // localStorage.setItem("language", lang);

        let template = "";
        if (lang === "c") {
            template = `#include <stdio.h>
int main() {
    printf("Hello, World!");
    return 0;
}`;
        } else if (lang === "cpp") {
            template = `#include <bits/stdc++.h>
using namespace std;
int main() {
    cout << "Hello, World!";
    return 0;
}`;
        } else if (lang === "java") {
            template = `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, World!");
    }
}`;
        } else if (lang === "python") {
            template = `print("Hello, World!")`;
        } else if (lang === "javascript") {
            template = `console.log("Hello, World!");`;
        }

        setCode(template);
        // saveCodeToLocal(template, lang); // save change immediately
    };


    // Helper to save code + language for this question
    const saveCodeToLocal = (newCode = code, newLang = language) => {
        localStorage.setItem(
            question.id,
            JSON.stringify({ code: newCode, language: newLang, contestId: contestId ? contestId : null })
        );
    };

    const LoadSubmissionData = async () => {
        if (!question?.id) return;
        //submission here
        const res = await getQuestionSubmissions(question.id);
        // console.log(res);
        setSubmissions(res.submissions);
    }

    if (!question) {
        return null;
    }

    return (
        //     <div
        //         className={`flex flex-col lg:flex-row lg:justify-center gap-4 p-6 transition-colors duration-300 relative
        // ${isDark ? "bg-neutral-900 text-gray-100" : "bg-blue-50 text-gray-900"}
        // min-h-screen overflow-y-auto ${contestId ? "pt-[50px]" : ""}`}
        //     >
        <div
            className={`h-screen flex flex-col lg:flex-row gap-4 p-4 lg:p-6 relative bg-bg-primary text-text-primary ${
                contestId ? "pt-[60px]" : ""
            }`}
        >

            {showFullScreenPopup && (
                <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex flex-col items-center justify-center z-50 p-4">
                    <div className="bg-bg-secondary border border-border-primary rounded-2xl p-6 flex flex-col items-center gap-4 shadow-2xl max-w-sm text-center">
                        <p className="text-text-primary font-bold text-lg">
                            You need to switch to Full Screen to continue
                        </p>
                        <button
                            onClick={() => {
                                setShowFullScreenPopup(false);
                                goFullScreen();
                            }}
                            className="flex items-center gap-2 bg-brand-primary hover:bg-brand-secondary text-white px-5 py-2.5 rounded-xl font-semibold shadow transition-all cursor-pointer"
                        >
                            <MdFullscreen className="w-5 h-5" /> Full Screen
                        </button>
                    </div>
                </div>
            )}

            {contestId && (
                <ContestTimer id={contestId} />
            )}

            {/* Left Question Panel */}
            <div
                className="w-full lg:w-1/2 shadow-lg rounded-2xl p-4 lg:p-6 border border-border-primary bg-bg-secondary text-text-primary transition-colors duration-300 no-scrollbar flex flex-col overflow-y-auto"
            >

                {!contestId && (
                    <div className="flex border-b border-border-primary mb-4">
                        <button
                            className={`flex-1 py-2.5 text-center font-semibold text-xs border-b-2 transition-all cursor-pointer ${
                                activeTab === "question"
                                    ? "border-brand-primary text-brand-primary bg-bg-tertiary/40"
                                    : "border-transparent text-text-muted hover:text-text-primary"
                            }`}
                            onClick={() => setActiveTab("question")}
                        >
                            Question
                        </button>

                        <button
                            className={`flex-1 py-2.5 text-center font-semibold text-xs border-b-2 transition-all cursor-pointer ${
                                activeTab === "submissions"
                                    ? "border-brand-primary text-brand-primary bg-bg-tertiary/40"
                                    : "border-transparent text-text-muted hover:text-text-primary"
                            }`}
                            onClick={() => {
                                LoadSubmissionData();
                                setActiveTab("submissions")
                            }}
                        >
                            Submissions
                        </button>
                    </div>
                )}

                {activeTab === "question" ? (
                    <div className="space-y-4">
                        {/* Question Title */}
                        <div className="flex items-center justify-between gap-3">
                            <h3 className="font-bold text-2xl text-text-primary flex items-center gap-2">
                                {question?.title || "Untitled Question"}
                                {question?.done && (
                                    <SiTicktick className="text-status-success-text" />
                                )}
                            </h3>
                            {contestId && (
                                <button
                                    onClick={() => navigate("/test/questions", { state: { id: contestId } })}
                                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold text-xs border border-border-primary bg-bg-tertiary text-text-secondary hover:text-text-primary hover:border-brand-primary transition-all cursor-pointer"
                                >
                                    ← Back
                                </button>
                            )}
                        </div>

                        {/* Difficulty & Tags */}
                        <div className="flex flex-wrap items-center gap-2">
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getDifficultyBadgeColor(question?.difficulty)}`}>
                                {question?.difficulty || "Unknown"}
                            </span>
                            {question?.tags?.map((tag, idx) => (
                                <span
                                    key={idx}
                                    className="px-3 py-1 rounded-full text-xs font-medium border border-border-primary bg-bg-tertiary text-text-secondary"
                                >
                                    {tag}
                                </span>
                            ))}
                        </div>

                        {/* Problem Sections */}
                        <div className="space-y-5 pt-3">
                            <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                    <span className="w-1 h-4 rounded-full bg-brand-primary" />
                                    <h4 className="font-bold text-xs uppercase tracking-widest text-text-secondary">
                                        Problem Statement
                                    </h4>
                                </div>
                                <pre className="problem-prose whitespace-pre-wrap p-4 rounded-xl border border-border-primary bg-bg-input/90 text-text-primary shadow-2xs">
                                    {question?.statement}
                                </pre>
                            </div>

                            <div className="grid grid-cols-1 gap-4">
                                <div className="space-y-2">
                                    <div className="flex items-center gap-2">
                                        <span className="w-1 h-3.5 rounded-full bg-indigo-500" />
                                        <h4 className="font-bold text-xs uppercase tracking-widest text-text-secondary">
                                            Input Format
                                        </h4>
                                    </div>
                                    <pre className="problem-spec-text whitespace-pre-wrap p-3.5 pl-4 rounded-xl border border-border-primary border-l-4 border-l-brand-primary/80 bg-bg-input/80 text-text-primary">
                                        {question?.inputFormat}
                                    </pre>
                                </div>

                                <div className="space-y-2">
                                    <div className="flex items-center gap-2">
                                        <span className="w-1 h-3.5 rounded-full bg-emerald-500" />
                                        <h4 className="font-bold text-xs uppercase tracking-widest text-text-secondary">
                                            Output Format
                                        </h4>
                                    </div>
                                    <pre className="problem-spec-text whitespace-pre-wrap p-3.5 pl-4 rounded-xl border border-border-primary border-l-4 border-l-emerald-500/80 bg-bg-input/80 text-text-primary">
                                        {question?.outputFormat}
                                    </pre>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                                <div className="space-y-1.5">
                                    <div className="flex items-center justify-between">
                                        <h4 className="font-bold text-xs uppercase tracking-widest text-text-muted">
                                            Sample Input
                                        </h4>
                                        <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-bg-tertiary text-text-muted border border-border-primary">
                                            STDIN
                                        </span>
                                    </div>
                                    <pre className="p-3.5 rounded-xl border border-border-primary bg-bg-input font-mono text-[13px] leading-relaxed text-text-primary overflow-x-auto">
                                        {question?.sampleInput}
                                    </pre>
                                </div>

                                <div className="space-y-1.5">
                                    <div className="flex items-center justify-between">
                                        <h4 className="font-bold text-xs uppercase tracking-widest text-text-muted">
                                            Sample Output
                                        </h4>
                                        <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-bg-tertiary text-text-muted border border-border-primary">
                                            STDOUT
                                        </span>
                                    </div>
                                    <pre className="p-3.5 rounded-xl border border-border-primary bg-bg-input font-mono text-[13px] leading-relaxed text-text-primary overflow-x-auto">
                                        {question?.sampleOutput}
                                    </pre>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div>
                        {/* Submissions Table */}
                        <div className="overflow-x-auto rounded-xl border border-border-primary">
                            <table className="min-w-full divide-y divide-border-primary text-xs">
                                <thead className="bg-bg-tertiary text-left uppercase font-semibold text-text-muted">
                                    <tr>
                                        <th className="px-4 py-3">Language</th>
                                        <th className="px-4 py-3">Time</th>
                                        <th className="px-4 py-3 text-center">Passed</th>
                                        <th className="px-4 py-3 text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border-primary bg-bg-secondary text-text-primary">
                                    {submissions.map((sub, idx) => {
                                        const allPassed = sub.passed === sub.total;
                                        return (
                                            <tr key={idx} className="hover:bg-bg-tertiary/40 transition">
                                                <td className="px-4 py-3 font-semibold uppercase">{sub.language}</td>
                                                <td className="px-4 py-3 text-text-muted">
                                                    {new Date(sub.submittedAt).toLocaleString()}
                                                </td>
                                                <td className="px-4 py-3 text-center">
                                                    <span className={`inline-block px-2 py-0.5 rounded text-xs font-bold ${
                                                        allPassed ? "bg-status-success-bg text-status-success-text" : "bg-status-danger-bg text-status-danger-text"
                                                    }`}>
                                                        {sub.passed}/{sub.total}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 text-right">
                                                    <button
                                                        className="bg-brand-primary hover:bg-brand-secondary text-white px-2.5 py-1 rounded-lg font-semibold transition-colors cursor-pointer"
                                                        onClick={() => setViewingCode(sub.code)}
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

                        {/* View Code Sidebar */}
                        {viewingCode && (
                            <div className="absolute top-0 left-0 h-full w-full lg:w-1/2 z-50 flex flex-col border-r border-border-primary bg-bg-secondary text-text-primary shadow-2xl">
                                <div className="flex justify-between items-center p-4 border-b border-border-primary bg-bg-tertiary">
                                    <h2 className="text-sm font-bold text-text-primary">Submitted Code</h2>
                                    <button
                                        className="text-lg font-bold text-text-muted hover:text-status-danger-text transition-colors cursor-pointer"
                                        onClick={() => setViewingCode(null)}
                                    >
                                        ✕
                                    </button>
                                </div>
                                <div className="flex-1 overflow-auto p-4 bg-bg-input">
                                    <pre className="whitespace-pre-wrap font-mono text-xs text-text-primary">
                                        {viewingCode}
                                    </pre>
                                </div>
                            </div>
                        )}
                    </div>
                )}

            </div>

            {/* Right Editor Panel */}
            <div className="w-full lg:flex-1 shadow-lg rounded-2xl border border-border-primary bg-bg-secondary overflow-hidden flex flex-col transition-colors duration-300">
                {/* Toolbar */}
                <div className="flex items-center justify-between px-4 py-2 border-b border-border-primary bg-bg-tertiary/50">
                    <select
                        onChange={(e) => handleLanguageChange(e.target.value)}
                        value={language}
                        className="rounded-lg px-3 py-1.5 text-xs font-semibold border border-border-primary bg-bg-input text-text-primary outline-none focus:ring-1 focus:ring-brand-primary transition-all cursor-pointer"
                    >
                        <option value="c">C</option>
                        <option value="cpp">C++</option>
                        <option value="java">Java</option>
                        <option value="python">Python</option>
                        <option value="javascript">JavaScript</option>
                    </select>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={handleRun}
                            className="bg-brand-primary hover:bg-brand-secondary disabled:opacity-50 text-white flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold shadow-sm hover:shadow transition-all cursor-pointer disabled:cursor-not-allowed"
                            disabled={loader}
                        >
                            {loader ? (
                                <ClipLoader size={16} color="#ffffff" />
                            ) : (
                                <>
                                    <VscRunAll className="w-4 h-4" />
                                    <span>Run</span>
                                </>
                            )}
                        </button>
                        <ThemeToggle />
                    </div>
                </div>

                {/* Editor + Testcase Dock Wrapper */}
                <div className="relative flex-1 flex flex-col overflow-hidden">
                    {/* <div className="pb-[260px] flex-1 overflow-hidden"> */}
                    <div className="flex-1 overflow-y-auto">
                        <Editor
                            language={language}
                            value={code}
                            onPaste={(e) => {
                                if (!contestId) return
                                const pastedText = e.clipboardData.getData("text/plain");
                                if (!pastedText.includes("CONTEST_ALLOWED_COPY_TOKEN")) {
                                    e.preventDefault();
                                    alert("External paste is blocked!");
                                }
                            }}
                            onChange={(value) => {
                                setCode(value);
                                saveCodeToLocal(value);
                            }}
                            theme={isDark ? "vs-dark" : "vs-light"}
                            options={{
                                fontSize: 14,
                                lineNumbers: "on",
                                minimap: { enabled: false },
                                padding: { top: 8, bottom: 8 },
                                contextmenu: false,
                                scrollbar: {
                                    verticalScrollbarSize: 6,
                                    horizontalScrollbarSize: 6,
                                    handleMouseWheel: true,
                                    alwaysConsumeMouseWheel: false,
                                    useShadows: false,
                                },
                            }}
                            height="100%"
                        />
                    </div>
                    {/* TestCaseDock stays fixed to bottom of editor */}
                    {!showFullScreenPopup && (


                        <TestCaseDock
                            testCases={question.testCases}
                            isDark={isDark}
                            results={testResults}
                            runProgress={runProgress}
                            errorMessage={errorMessage}
                            setErrorMessage={setErrorMessage}
                            customInput={customInput} // pass value
                            setCustomInput={setCustomInput} // pass setter
                            customOutput={customOutput}
                            useCustomInput={useCustomInput}
                            setUseCustomInput={setUseCustomInput}
                            testCaseRunSuccess={testCaseRunSuccess}
                        />
                    )
                    }
                </div>
            </div>
        </div>
    );
};

export default QuestionView;
