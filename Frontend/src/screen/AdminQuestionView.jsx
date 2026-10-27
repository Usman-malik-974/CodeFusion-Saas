import { useParams, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { Editor } from "@monaco-editor/react";
import { MdDarkMode, MdOutlineDarkMode } from "react-icons/md";
import { VscRunAll } from "react-icons/vsc";
import { ClipLoader } from "react-spinners";
import { runCode } from "../shared/networking/api/codeApi/runCode";
import { runTestCases } from "../shared/networking/api/codeApi/runTestCases";
import { CiEdit } from "react-icons/ci";
import AdminTestCaseDock from "../components/AdminTestCaseDock";
// import { setQuestionsList } from "../app/slices/questionsSlice";
import { getQuestionSubmissions } from "../shared/networking/api/codeApi/getQuestionSubmissions";
import { updateQuestion } from "../shared/networking/api/questionApi/updateQuestion";
import { getQuestion } from "../shared/networking/api/questionApi/getQuestion";
import { toast } from "react-toastify";
import HashLoader from 'react-spinners/HashLoader';
import { useTheme } from "../theme/ThemeContext";
import ThemeToggle from "../components/common/ThemeToggle";
import socket from "../shared/soket";

const AdminQuestionView = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { isDark } = useTheme();
    const [question, setQuestion] = useState({});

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
    const [disabled, setDisabled] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [runProgress, setRunProgress] = useState(null);


    const [viewingCode, setViewingCode] = useState(null);
    const [isEditable, setIsEditable] = useState(false);

    const LoadQuestionData = async (id) => {
        setIsLoading(true);
        const res = await getQuestion(id);
        if (res.error) {
            toast.error(res.error);
            setIsLoading(false);
            return;
        }
        setIsLoading(false);
        setQuestion(res.question);
    }

    useEffect(() => {
        const data = location.state?.questionId;
        if (!data) {
            toast.error("No question selected");
            navigate("/admin", { replace: true });
            return;
        }
        LoadQuestionData(data);
    }, [location.state, navigate]);

    // Optional: for debugging updated state
    useEffect(() => {
        if (!question?.id) return;
        const prevData = JSON.parse(localStorage.getItem(question.id));
        if (prevData && prevData.code && language === prevData.language) {
            setCode(prevData.code);
        }
    }, [language, question]);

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
            const res = await runTestCases({
                code,
                language,
                questionId: question.id,
                socketId: socket.id,
            });
            setRunProgress(null);

            if (res.status && (res.status >= 401 && res.status <= 404)) {
                toast.error("Unauthorized Access");
                navigate("/login");
                return;
            }

            if (res.error) {
                setTestResults(null);
                setErrorMessage(res.error);
            } else {
                setTestResults(res.results);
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
    };

    const saveCodeToLocal = (newCode = code, newLang = language) => {
        localStorage.setItem(
            question.id,
            JSON.stringify({ code: newCode, language: newLang })
        );
    };

    const LoadSubmissionData = async () => {
        //submission here
        console.log(question.id);
        const res = await getQuestionSubmissions(question.id);
        console.log(res);
        setSubmissions(res.submissions);
    }

    const handleSaveClick = async() => {
        console.log(question);
        const res=await updateQuestion(question);
        if(res.error){
            toast.error(res.error);
        }
        else{
            toast.success(res.message);
            setQuestion(res.question);
        }
        //update logic here
        setIsEditable(false);
        setDisabled(false);
    }

    return (
        isLoading ? (
            <div className="flex items-center justify-center h-64">
                <HashLoader color="#3B82F6" size={60} />
            </div>
        ) : (
            <div className="flex flex-col lg:flex-row gap-4 p-4 lg:p-6 bg-bg-primary text-text-primary lg:h-screen lg:overflow-hidden">

                {/* Left Question Panel */}
                <div
                    className="w-full lg:w-1/2 shadow-lg rounded-2xl p-4 lg:p-6 border border-border-primary bg-bg-secondary text-text-primary transition-colors duration-300 no-scrollbar flex flex-col overflow-y-auto"
                >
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

                    {activeTab === "question" ? (
                        <div className="space-y-4">
                            {/* Question Title */}
                            <div className="flex items-center justify-between gap-3">
                                {isEditable ? (
                                    <input
                                        type="text"
                                        value={question?.title || ""}
                                        onChange={(e) =>
                                            setQuestion({ ...question, title: e.target.value })
                                        }
                                        className="font-bold text-2xl w-full bg-bg-input border border-border-primary rounded-xl px-3 py-1.5 text-text-primary outline-none focus:ring-1 focus:ring-brand-primary"
                                    />
                                ) : (
                                    <h3 className="font-bold text-2xl text-text-primary">
                                        {question?.title || "Untitled Question"}
                                    </h3>
                                )}

                                {isEditable ? (
                                    <button
                                        className="flex items-center gap-1 bg-status-success-bg text-status-success-text border border-status-success-border hover:opacity-90 px-3.5 py-1.5 rounded-xl font-semibold text-xs transition-colors cursor-pointer"
                                        onClick={() => handleSaveClick()}
                                    >
                                        Save
                                    </button>
                                ) : (
                                    <button
                                        className="flex items-center gap-1.5 bg-brand-primary hover:bg-brand-secondary text-white px-3.5 py-1.5 rounded-xl font-semibold text-xs transition-colors cursor-pointer"
                                        onClick={() => {
                                            setIsEditable(true);
                                            setDisabled(true);
                                        }}
                                    >
                                        <CiEdit size={16} />
                                        <span>Edit</span>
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
                                {/* Problem Statement */}
                                <div className="space-y-2">
                                    <div className="flex items-center gap-2">
                                        <span className="w-1 h-4 rounded-full bg-brand-primary" />
                                        <h4 className="font-bold text-xs uppercase tracking-widest text-text-secondary">
                                            Problem Statement
                                        </h4>
                                    </div>
                                    {isEditable ? (
                                        <textarea
                                            value={question?.statement || ""}
                                            onChange={(e) =>
                                                setQuestion({ ...question, statement: e.target.value })
                                            }
                                            rows={5}
                                            className="problem-prose w-full p-4 rounded-xl border border-border-primary bg-bg-input text-text-primary outline-none focus:ring-1 focus:ring-brand-primary"
                                        />
                                    ) : (
                                        <pre className="problem-prose whitespace-pre-wrap p-4 rounded-xl border border-border-primary bg-bg-input/90 text-text-primary shadow-2xs">
                                            {question?.statement}
                                        </pre>
                                    )}
                                </div>

                                {/* Input Format */}
                                <div className="space-y-2">
                                    <div className="flex items-center gap-2">
                                        <span className="w-1 h-3.5 rounded-full bg-indigo-500" />
                                        <h4 className="font-bold text-xs uppercase tracking-widest text-text-secondary">
                                            Input Format
                                        </h4>
                                    </div>
                                    {isEditable ? (
                                        <textarea
                                            value={question?.inputFormat || ""}
                                            onChange={(e) =>
                                                setQuestion({ ...question, inputFormat: e.target.value })
                                            }
                                            rows={3}
                                            className="problem-spec-text w-full p-3.5 rounded-xl border border-border-primary bg-bg-input text-text-primary outline-none focus:ring-1 focus:ring-brand-primary"
                                        />
                                    ) : (
                                        <pre className="problem-spec-text whitespace-pre-wrap p-3.5 pl-4 rounded-xl border border-border-primary border-l-4 border-l-brand-primary/80 bg-bg-input/80 text-text-primary">
                                            {question?.inputFormat}
                                        </pre>
                                    )}
                                </div>

                                {/* Output Format */}
                                <div className="space-y-2">
                                    <div className="flex items-center gap-2">
                                        <span className="w-1 h-3.5 rounded-full bg-emerald-500" />
                                        <h4 className="font-bold text-xs uppercase tracking-widest text-text-secondary">
                                            Output Format
                                        </h4>
                                    </div>
                                    {isEditable ? (
                                        <textarea
                                            value={question?.outputFormat || ""}
                                            onChange={(e) =>
                                                setQuestion({ ...question, outputFormat: e.target.value })
                                            }
                                            rows={3}
                                            className="problem-spec-text w-full p-3.5 rounded-xl border border-border-primary bg-bg-input text-text-primary outline-none focus:ring-1 focus:ring-brand-primary"
                                        />
                                    ) : (
                                        <pre className="problem-spec-text whitespace-pre-wrap p-3.5 pl-4 rounded-xl border border-border-primary border-l-4 border-l-emerald-500/80 bg-bg-input/80 text-text-primary">
                                            {question?.outputFormat}
                                        </pre>
                                    )}
                                </div>

                                {/* Sample Input & Output */}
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
                                        {isEditable ? (
                                            <textarea
                                                value={question?.sampleInput || ""}
                                                onChange={(e) =>
                                                    setQuestion({ ...question, sampleInput: e.target.value })
                                                }
                                                rows={3}
                                                className="w-full p-3.5 rounded-xl border border-border-primary bg-bg-input font-mono text-[13px] leading-relaxed text-text-primary outline-none focus:ring-1 focus:ring-brand-primary"
                                            />
                                        ) : (
                                            <pre className="p-3.5 rounded-xl border border-border-primary bg-bg-input font-mono text-[13px] leading-relaxed text-text-primary overflow-x-auto">
                                                {question?.sampleInput}
                                            </pre>
                                        )}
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
                                        {isEditable ? (
                                            <textarea
                                                value={question?.sampleOutput || ""}
                                                onChange={(e) =>
                                                    setQuestion({ ...question, sampleOutput: e.target.value })
                                                }
                                                rows={3}
                                                className="w-full p-3.5 rounded-xl border border-border-primary bg-bg-input font-mono text-[13px] leading-relaxed text-text-primary outline-none focus:ring-1 focus:ring-brand-primary"
                                            />
                                        ) : (
                                            <pre className="p-3.5 rounded-xl border border-border-primary bg-bg-input font-mono text-[13px] leading-relaxed text-text-primary overflow-x-auto">
                                                {question?.sampleOutput}
                                            </pre>
                                        )}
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
                                disabled={loader || disabled}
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
                        <div className="flex-1 overflow-y-auto">
                            <Editor
                                language={language}
                                value={code}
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
                        {question && Object.keys(question).length > 0 && (
                            <AdminTestCaseDock
                                testCases={question.testCases || []}
                                setTestCases={(newTestCases) => {
                                    setQuestion((prev) => ({ ...prev, testCases: newTestCases }));
                                }}
                                isDark={isDark}
                                results={testResults}
                                runProgress={runProgress}
                                errorMessage={errorMessage}
                                setErrorMessage={setErrorMessage}
                                customInput={customInput}
                                setCustomInput={setCustomInput}
                                customOutput={customOutput}
                                useCustomInput={useCustomInput}
                                setUseCustomInput={setUseCustomInput}
                                isEditable={isEditable}
                                testCaseRunSuccess={testCaseRunSuccess}
                            />
                        )}



                    </div>
                </div>
            </div>
        )

    );
};

export default AdminQuestionView;
