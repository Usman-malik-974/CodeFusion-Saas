import { useState } from "react";
import { useLocation, Link } from "react-router-dom";
import { ArrowLeft, UserCheck, Layers } from "lucide-react";
import AssignQuesToUserView from "../components/AssignQuesToUserView";
import AssignQuesToBatchesView from "../components/AssignQuesToBatchesView";

const AssignQuestion = () => {
    const location = useLocation();
    const questionID = location.state?.questionID;

    const [activeTab, setActiveTab] = useState("users");

    const tabs = [
        { id: "users", label: "Assign to Users", icon: UserCheck },
        { id: "batches", label: "Assign to Batches", icon: Layers },
    ];

    return (
        <div className="min-h-screen bg-bg-primary text-text-primary p-4 lg:p-8">
            <div className="max-w-7xl mx-auto">
                {/* Top header navigation */}
                <div className="flex items-center justify-between mb-6">
                    <Link
                        to="/admin"
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border-primary bg-bg-tertiary text-text-secondary hover:text-text-primary hover:border-brand-primary text-xs font-semibold transition-all"
                    >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Back to Question Bank</span>
                    </Link>
                </div>

                {/* Tab Navigation */}
                <div className="flex justify-center mb-6">
                    <div className="flex bg-bg-secondary p-1 rounded-xl border border-border-primary shadow-sm">
                        {tabs.map((tab) => {
                            const Icon = tab.icon;
                            const isActive = activeTab === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`flex items-center gap-2 py-2 px-5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                                        isActive
                                            ? "bg-brand-primary text-white shadow-sm"
                                            : "text-text-muted hover:text-text-primary"
                                    }`}
                                >
                                    <Icon className="w-4 h-4" />
                                    <span>{tab.label}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Tab Content */}
                <div className="bg-bg-secondary border border-border-primary shadow-sm rounded-2xl p-6">
                    {activeTab === "users" && (
                        <AssignQuesToUserView questionID={questionID} />
                    )}

                    {activeTab === "batches" && (
                        <AssignQuesToBatchesView questionID={questionID} />
                    )}
                </div>
            </div>
        </div>
    );
};

export default AssignQuestion;
