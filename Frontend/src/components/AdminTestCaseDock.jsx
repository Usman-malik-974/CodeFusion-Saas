import { useState, useEffect } from "react";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { FiCheck, FiX } from "react-icons/fi";
import { ClipLoader } from "react-spinners";

const AdminTestCaseDock = ({
    testCases,
    setTestCases,
    isDark,
    results,
    runProgress,
    errorMessage,
    setErrorMessage,
    customInput,
    setCustomInput,
    customOutput,
    useCustomInput,
    setUseCustomInput,
    testCaseRunSuccess,
    isEditable,
}) => {
    const [isOpen, setIsOpen] = useState(true);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [activeTab, setActiveTab] = useState("testcases");

    useEffect(() => {
        if (errorMessage) {
            setActiveTab("console");
            setIsOpen(true);
        } else if (testCaseRunSuccess && results?.length) {
            setActiveTab("testcases");
            setIsOpen(true);
        } else if (customOutput) {
            setActiveTab("console");
            setIsOpen(true);
        }
    }, [errorMessage, testCaseRunSuccess, results, customOutput]);

    useEffect(() => {
        if (results && results[currentIndex]?.verdict === "Runtime Error" && results[currentIndex]?.error) {
            setActiveTab("console");
            setErrorMessage(results[currentIndex].error);
        }
    }, [results, currentIndex]);

    return (
        <div
            className="absolute bottom-0 left-0 right-0 border-t border-border-primary shadow-xl bg-bg-secondary text-text-primary transition-all duration-300"
            style={{ height: isOpen ? "250px" : "40px", zIndex: 50 }}
        >
            {/* Header with tabs */}
            <div className="flex items-center justify-between px-4 h-10 bg-bg-tertiary text-text-secondary border-b border-border-primary">
                <div className="flex h-full items-center">
                    {/* Test Cases Tab */}
                    <button
                        onClick={() => setActiveTab("testcases")}
                        className={`px-4 h-full font-semibold text-xs flex items-center border-b-2 transition-colors cursor-pointer ${
                            activeTab === "testcases"
                                ? "border-brand-primary text-brand-primary"
                                : "border-transparent text-text-muted hover:text-text-primary"
                        }`}
                    >
                        Test Cases
                    </button>

                    {/* Console Tab */}
                    <button
                        onClick={() => setActiveTab("console")}
                        className={`px-4 h-full font-semibold text-xs flex items-center border-b-2 transition-colors cursor-pointer ${
                            activeTab === "console"
                                ? "border-brand-primary text-brand-primary"
                                : "border-transparent text-text-muted hover:text-text-primary"
                        }`}
                    >
                        Console
                    </button>

                    {/* Custom Input Tab + Checkbox */}
                    <div className="flex items-center gap-2 pl-3">
                        <button
                            onClick={() => setActiveTab("custominput")}
                            className={`px-2 h-full font-semibold text-xs flex items-center border-b-2 transition-colors cursor-pointer ${
                                activeTab === "custominput"
                                    ? "border-brand-primary text-brand-primary"
                                    : "border-transparent text-text-muted hover:text-text-primary"
                            }`}
                        >
                            Custom Input
                        </button>
                        <input
                            type="checkbox"
                            checked={useCustomInput}
                            onChange={(e) => {
                                const checked = e.target.checked;
                                setUseCustomInput(checked);
                                if (checked) setActiveTab("custominput");
                            }}
                            className="rounded border-border-primary text-brand-primary focus:ring-brand-primary cursor-pointer"
                        />
                    </div>
                </div>

                {/* Right: Live Progress + Expand/Collapse */}
                <div className="flex items-center gap-3">
                    {runProgress && (
                        <div className="flex items-center gap-2 px-2.5 py-1 rounded-md bg-brand-primary/10 text-brand-primary text-xs font-semibold">
                            <ClipLoader size={12} color="var(--brand-primary)" speedMultiplier={0.9} />
                            <span>
                                {runProgress.status}{" "}
                                {runProgress.total > 0 &&
                                    `(${runProgress.completed}/${runProgress.total})`}
                            </span>
                        </div>
                    )}
                    <button
                        onClick={() => setIsOpen(!isOpen)}
                        className="text-xs border border-border-primary px-2.5 py-1 rounded-md bg-bg-secondary text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
                    >
                        {isOpen ? "▼ Collapse" : "▲ Expand"}
                    </button>
                </div>
            </div>

            {isOpen && (
                <>
                    {/* Console View */}
                    {activeTab === "console" && (
                        <div
                            className="p-4 font-mono text-xs overflow-auto bg-bg-input text-text-primary"
                            style={{ height: "calc(100% - 40px)" }}
                        >
                            {errorMessage ? (
                                <pre className="text-status-danger font-semibold">Error: {errorMessage}</pre>
                            ) : customOutput ? (
                                <pre className="text-status-success">{customOutput}</pre>
                            ) : (
                                <span className="text-text-muted italic">Console output will appear here...</span>
                            )}
                        </div>
                    )}

                    {/* Test Cases View */}
                    {activeTab === "testcases" && (
                        <>
                            {/* Test case tabs */}
                            <div className="flex items-center border-b border-border-primary bg-bg-tertiary/40 overflow-x-auto">
                                {testCases?.map((_, idx) => (
                                    <div key={idx} className="relative flex items-center">
                                        <button
                                            onClick={() => setCurrentIndex(idx)}
                                            className={`px-4 py-2 text-xs font-semibold flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
                                                currentIndex === idx
                                                    ? "bg-bg-secondary text-brand-primary border-brand-primary"
                                                    : "border-transparent text-text-muted hover:text-text-primary hover:bg-bg-tertiary"
                                            }`}
                                        >
                                            <span>Case {idx + 1}</span>
                                            {results && results[idx]?.verdict && (
                                                results[idx].verdict === "Running" ? (
                                                    <ClipLoader size={12} color="var(--brand-primary)" speedMultiplier={0.9} />
                                                ) : results[idx].verdict === "Passed" ? (
                                                    <FiCheck strokeWidth={3} className="text-status-success text-sm" />
                                                ) : (
                                                    <FiX strokeWidth={3} className="text-status-danger text-sm" />
                                                )
                                            )}

                                            {/* Only show remove button in editable mode */}
                                            {isEditable && (
                                                <span
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        if (window.confirm(`Are you sure you want to remove Test Case ${idx + 1}?`)) {
                                                            const updated = [...testCases];
                                                            updated.splice(idx, 1);
                                                            setTestCases(updated);
                                                            if (currentIndex >= updated.length) setCurrentIndex(Math.max(0, updated.length - 1));
                                                        }
                                                    }}
                                                    className="ml-1 text-sm text-status-danger-text hover:opacity-80 px-1 rounded cursor-pointer"
                                                    title="Remove Test Case"
                                                >
                                                    ×
                                                </span>
                                            )}
                                        </button>
                                    </div>
                                ))}

                                {/* Only show add button in editable mode */}
                                {isEditable && (
                                    <button
                                        onClick={() => {
                                            const updated = [...testCases, { input: "", output: "", hidden: false, marks: "10" }];
                                            setTestCases(updated);
                                            setCurrentIndex(updated.length - 1);
                                        }}
                                        className="px-3 py-1 ml-2 font-bold text-sm text-brand-primary hover:bg-bg-tertiary rounded-lg transition-colors cursor-pointer"
                                        title="Add Test Case"
                                    >
                                        + Add Case
                                    </button>
                                )}
                            </div>

                            {/* Test case content (Input/Output/Marks/Actual) */}
                            <div className="p-4 flex gap-4 overflow-y-auto" style={{ height: "calc(100% - 82px)" }}>
                                {/* Input */}
                                <div className="flex-1 flex flex-col">
                                    <div className="flex items-center justify-between mb-1.5">
                                        <span className="font-semibold text-xs text-text-secondary">Input</span>
                                        <div className="flex gap-2 items-center">
                                            <span className="text-[11px] font-semibold text-text-muted">Visibility</span>
                                            <div
                                                onClick={() => {
                                                    if (isEditable) {
                                                        const updated = [...testCases];
                                                        updated[currentIndex].hidden = !updated[currentIndex].hidden;
                                                        setTestCases(updated);
                                                    }
                                                }}
                                                className={`cursor-pointer ${isEditable ? "" : "opacity-50 pointer-events-none"}`}
                                            >
                                                {testCases[currentIndex]?.hidden ? (
                                                    <FiEyeOff className="text-status-danger-text" title="Hidden Test Case" />
                                                ) : (
                                                    <FiEye className="text-status-success-text" title="Public Test Case" />
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                    <textarea
                                        readOnly={!isEditable}
                                        value={testCases[currentIndex]?.input || ""}
                                        onChange={(e) => {
                                            const updated = [...testCases];
                                            updated[currentIndex].input = e.target.value;
                                            setTestCases(updated);
                                        }}
                                        className={`w-full flex-1 p-2 rounded-lg border border-border-primary bg-bg-input text-text-primary font-mono text-xs resize-none outline-none ${
                                            isEditable ? "focus:ring-1 focus:ring-brand-primary" : ""
                                        }`}
                                    />
                                </div>

                                {/* Expected Output */}
                                <div className="flex-1 flex flex-col">
                                    <span className="font-semibold text-xs text-text-secondary mb-1.5">Expected Output</span>
                                    <textarea
                                        readOnly={!isEditable}
                                        value={testCases[currentIndex]?.output || ""}
                                        onChange={(e) => {
                                            const updated = [...testCases];
                                            updated[currentIndex].output = e.target.value;
                                            setTestCases(updated);
                                        }}
                                        className={`w-full flex-1 p-2 rounded-lg border border-border-primary bg-bg-input text-text-primary font-mono text-xs resize-none outline-none ${
                                            isEditable ? "focus:ring-1 focus:ring-brand-primary" : ""
                                        }`}
                                    />
                                </div>

                                {/* Marks */}
                                <div className="w-24 flex flex-col">
                                    <span className="font-semibold text-xs text-text-secondary mb-1.5">Marks</span>
                                    <textarea
                                        readOnly={!isEditable}
                                        value={testCases[currentIndex]?.marks || ""}
                                        onChange={(e) => {
                                            const updated = [...testCases];
                                            updated[currentIndex].marks = e.target.value;
                                            setTestCases(updated);
                                        }}
                                        className={`w-full flex-1 p-2 rounded-lg border border-border-primary bg-bg-input text-text-primary font-mono text-xs resize-none outline-none ${
                                            isEditable ? "focus:ring-1 focus:ring-brand-primary" : ""
                                        }`}
                                    />
                                </div>

                                {/* Actual Output */}
                                <div className="flex-1 flex flex-col">
                                    <span className="font-semibold text-xs text-text-secondary mb-1.5">Your Output</span>
                                    <textarea
                                        readOnly
                                        value={results && results[currentIndex]?.actual ? results[currentIndex]?.actual : ""}
                                        className={`w-full flex-1 p-2 rounded-lg border font-mono text-xs resize-none outline-none ${
                                            results && results[currentIndex]?.actual === testCases[currentIndex]?.output
                                                ? "border-status-success-border text-status-success-text bg-status-success-bg/20"
                                                : results && results[currentIndex]?.actual
                                                    ? "border-status-danger-border text-status-danger-text bg-status-danger-bg/20"
                                                    : "border-border-primary bg-bg-input text-text-primary"
                                        }`}
                                    />
                                </div>
                            </div>
                        </>
                    )}

                    {/* Custom Input View */}
                    {activeTab === "custominput" && (
                        <div
                            className="p-4 bg-bg-secondary"
                            style={{ height: "calc(100% - 40px)" }}
                        >
                            <textarea
                                value={customInput}
                                onChange={(e) => setCustomInput(e.target.value)}
                                placeholder="Enter custom input here..."
                                className="w-full h-full p-3 rounded-lg border border-border-primary bg-bg-input text-text-primary font-mono text-xs resize-none outline-none focus:ring-1 focus:ring-brand-primary"
                            />
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default AdminTestCaseDock;
