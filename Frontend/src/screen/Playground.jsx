import Editor from '@monaco-editor/react';
import { useEffect, useState } from 'react';
import { VscRunAll } from "react-icons/vsc";
import { ArrowLeft, Terminal } from 'lucide-react';
import { Link } from 'react-router-dom';
import { runCode } from '../shared/networking/api/codeApi/runCode';
import { ClipLoader } from "react-spinners";
import { useTheme } from '../theme/ThemeContext';
import ThemeToggle from '../components/common/ThemeToggle';

const Playground = () => {
    const { isDark } = useTheme();
    const [language, setLanguage] = useState("c");
    const [code, setCode] = useState();
    const [stdin, setStdin] = useState("");
    const [output, setOutput] = useState("");
    const [loader, showLoader] = useState(false);

    useEffect(() => {
        if (language === 'c') {
            setCode(`#include <stdio.h>
int main()
{
    printf("Hello, World!");
    return 0;
}`)
        }
        else if (language === 'cpp') {
            setCode(`#include <bits/stdc++.h>
using namespace std;

int main() 
{
    cout << "Hello, World!";
    return 0;
}`)
        }
        else if (language === 'java') {
            setCode(`import java.util.*;

public class Main {
    public static void main(String[] args) {
      System.out.println("Hello, World!");
  }
}`)
        }
        else if (language === 'python') {
            setCode(`print("Hello, World!")`)
        }
        else if (language === 'javascript') {
            setCode(`console.log("Hello, World!");`)
        }
    }, [language]);

    const handleRun = async () => {
        showLoader(true);
        setOutput("");
        const res = await runCode(code.trim(), language, stdin.trim());
        showLoader(false)
        if (res.error) {
            setOutput(res.error);
        }
        else setOutput(res.output);
    }

    return (
        <div className="w-full h-screen flex flex-col overflow-hidden bg-bg-primary text-text-primary">
            {/* Top Navigation Bar */}
            <header className="h-14 px-4 flex items-center justify-between border-b border-border-primary bg-bg-secondary/90 backdrop-blur-md">
                <div className="flex items-center gap-3">
                    <Link
                        to="/"
                        className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-border-primary bg-bg-tertiary text-text-secondary hover:text-text-primary hover:border-brand-primary transition-all"
                    >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Home</span>
                    </Link>
                    <div className="h-4 w-px bg-border-primary" />
                    <div className="flex items-center gap-2">
                        <Terminal className="w-4 h-4 text-brand-primary" />
                        <span className="font-bold text-sm tracking-tight text-text-primary">CodeFusion Playground</span>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <select
                        onChange={(e) => {
                            setCode("");
                            setLanguage(e.target.value);
                        }}
                        value={language}
                        className="rounded-lg px-3 py-1.5 text-xs font-semibold border border-border-primary bg-bg-input text-text-primary outline-none focus:ring-1 focus:ring-brand-primary transition-all cursor-pointer"
                    >
                        <option value="c">C</option>
                        <option value="cpp">C++</option>
                        <option value="java">Java</option>
                        <option value="python">Python</option>
                        <option value="javascript">JavaScript</option>
                    </select>

                    <button
                        onClick={handleRun}
                        disabled={loader}
                        className="bg-brand-primary hover:bg-brand-secondary disabled:opacity-50 text-white flex items-center gap-1.5 px-4 py-1.5 rounded-lg font-semibold text-xs shadow-sm hover:shadow transition-all cursor-pointer disabled:cursor-not-allowed"
                    >
                        {loader ? (
                            <ClipLoader size={16} color="#ffffff" />
                        ) : (
                            <>
                                <VscRunAll className="w-4 h-4" />
                                <span>Run Code</span>
                            </>
                        )}
                    </button>

                    <ThemeToggle />
                </div>
            </header>

            {/* Split Screen Workspace */}
            <div className="flex-1 flex overflow-hidden">
                {/* Left Editor Panel */}
                <div className="w-1/2 flex flex-col border-r border-border-primary bg-bg-primary">
                    <div className="flex-1">
                        <Editor
                            language={language}
                            value={code}
                            onChange={(value) => setCode(value)}
                            theme={isDark ? 'vs-dark' : 'vs-light'}
                            options={{
                                fontSize: 14,
                                lineNumbers: 'on',
                                glyphMargin: false,
                                lineNumbersMinChars: 3,
                                minimap: { enabled: false },
                                padding: { top: 12, bottom: 12 },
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
                </div>

                {/* Right Output + STDIN Panel */}
                <div className="w-1/2 flex flex-col bg-bg-secondary">
                    {/* Output Area */}
                    <div className="flex-1 flex flex-col p-4 overflow-hidden">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-semibold tracking-wider uppercase text-text-muted">Console Output</span>
                            {output && (
                                <button
                                    onClick={() => setOutput("")}
                                    className="text-[11px] text-text-muted hover:text-text-primary transition-colors cursor-pointer"
                                >
                                    Clear
                                </button>
                            )}
                        </div>
                        <div className="flex-1 p-3 rounded-lg border border-border-primary bg-bg-input font-mono text-xs overflow-auto text-text-primary shadow-inner">
                            {output ? (
                                <pre className="whitespace-pre-wrap">{output}</pre>
                            ) : (
                                <span className="text-text-muted italic">Run your code to see output here...</span>
                            )}
                        </div>
                    </div>

                    {/* STDIN Input */}
                    <div className="h-44 p-4 border-t border-border-primary flex flex-col">
                        <span className="text-xs font-semibold tracking-wider uppercase text-text-muted mb-2">Standard Input (STDIN)</span>
                        <textarea
                            className="flex-1 w-full p-3 rounded-lg border border-border-primary bg-bg-input text-text-primary font-mono text-xs outline-none focus:ring-1 focus:ring-brand-primary resize-none placeholder:text-text-muted transition-all"
                            placeholder="Enter custom input (passed via standard input)..."
                            value={stdin}
                            onChange={(e) => setStdin(e.target.value)}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Playground;
