import { useEffect, useState } from "react";
import { getAssignedBatches } from "../shared/networking/api/questionApi/getAssignedBatches";
import { getUnassignedBatches } from "../shared/networking/api/questionApi/getUnassignedBatches";
import { assignQuestiontoBatch } from "../shared/networking/api/questionApi/assignQuestiontoBatch";
import { unassignQuestiontoBatch } from "../shared/networking/api/questionApi/unassignQuestiontoBatch";
import { HashLoader } from "react-spinners";
import { toast } from "react-toastify";

const AssignQuesToBatchesView = ({ questionID }) => {
    const [activeSubTab, setActiveSubTab] = useState("assigned");
    const [assignedBatches, setAssignedBatches] = useState([]);
    const [unAssignedBatches, setUnAssignedBatches] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [removingBatchId, setRemovingBatchId] = useState(null);
    const [assigningBatchId, setAssigningBatchId] = useState(null);

    const subTabs = [
        { id: "assigned", label: "Assigned Batches" },
        { id: "not-assigned", label: "Available Batches" },
    ];

    useEffect(() => {
        async function getBatches() {
            if (!questionID) return;
            setIsLoading(true);
            if (activeSubTab === "assigned") {
                const res = await getAssignedBatches(questionID);
                setAssignedBatches(res.batches || []);
            } else if (activeSubTab === "not-assigned") {
                const res = await getUnassignedBatches(questionID);
                setUnAssignedBatches(res.batches || []);
            }
            setIsLoading(false);
        }
        getBatches();
    }, [activeSubTab, questionID]);

    const handleAssignBatch = async (batchId) => {
        setAssigningBatchId(batchId);
        const res = await assignQuestiontoBatch(questionID, batchId);
        if (res.error) {
            toast.error(res.error);
            setAssigningBatchId(null);
            return;
        }
        setUnAssignedBatches(unAssignedBatches.filter((batch) => batch.id !== batchId));
        toast.success(res.message);
        setAssigningBatchId(null);
    };

    const handleRemoveBatch = async (batchId) => {
        setRemovingBatchId(batchId);
        const res = await unassignQuestiontoBatch(questionID, batchId);
        if (res.error) {
            toast.error(res.error);
            setRemovingBatchId(null);
            return;
        }
        setAssignedBatches(assignedBatches.filter((batch) => batch.id !== batchId));
        toast.success(res.message);
        setRemovingBatchId(null);
    };

    return (
        <div className="text-text-primary">
            {/* Sub Tabs */}
            <div className="flex border-b border-border-primary mb-6">
                {subTabs.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveSubTab(tab.id)}
                        className={`py-2 px-4 text-xs font-semibold border-b-2 transition-all cursor-pointer ${
                            activeSubTab === tab.id
                                ? "border-brand-primary text-brand-primary"
                                : "border-transparent text-text-muted hover:text-text-primary"
                        }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Loader */}
            {isLoading && (
                <div className="flex items-center justify-center h-48">
                    <HashLoader color="#3B82F6" size={60} />
                </div>
            )}

            {/* Content */}
            <div className="mt-4">
                {activeSubTab === "assigned" && !isLoading && (
                    assignedBatches.length > 0 ? (
                        <div className="border border-border-primary rounded-xl overflow-hidden shadow-sm">
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-border-primary text-xs">
                                    <thead className="bg-bg-tertiary text-left uppercase font-semibold text-text-muted">
                                        <tr>
                                            <th className="px-4 py-3">#</th>
                                            <th className="px-4 py-3">Batch Name</th>
                                            <th className="px-4 py-3">Total Students</th>
                                            <th className="px-4 py-3">Assigned Questions</th>
                                            <th className="px-4 py-3 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border-primary bg-bg-secondary text-text-primary">
                                        {assignedBatches.map((batch, index) => (
                                            <tr key={batch.id} className="hover:bg-bg-tertiary/40 transition">
                                                <td className="px-4 py-3 font-semibold text-text-muted">{index + 1}</td>
                                                <td className="px-4 py-3 font-semibold text-text-primary">{batch.batchName}</td>
                                                <td className="px-4 py-3 text-text-secondary">{batch.users?.length || 0}</td>
                                                <td className="px-4 py-3 text-text-secondary">{batch.assignedQuestions?.length || 0}</td>
                                                <td className="px-4 py-3 text-right">
                                                    <button
                                                        onClick={() => handleRemoveBatch(batch.id)}
                                                        className="border border-status-danger-border bg-status-danger-bg text-status-danger-text px-3 py-1 font-semibold rounded-lg text-xs hover:opacity-80 transition cursor-pointer disabled:opacity-50"
                                                        disabled={removingBatchId === batch.id}
                                                    >
                                                        {removingBatchId === batch.id ? "Removing..." : "Remove"}
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    ) : (
                        <div className="py-12 text-center text-text-muted">
                            <p className="text-sm">This question is not assigned to any batches.</p>
                        </div>
                    )
                )}

                {activeSubTab === "not-assigned" && !isLoading && (
                    unAssignedBatches.length > 0 ? (
                        <div className="border border-border-primary rounded-xl overflow-hidden shadow-sm">
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-border-primary text-xs">
                                    <thead className="bg-bg-tertiary text-left uppercase font-semibold text-text-muted">
                                        <tr>
                                            <th className="px-4 py-3">#</th>
                                            <th className="px-4 py-3">Batch Name</th>
                                            <th className="px-4 py-3">Total Students</th>
                                            <th className="px-4 py-3">Assigned Questions</th>
                                            <th className="px-4 py-3 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border-primary bg-bg-secondary text-text-primary">
                                        {unAssignedBatches.map((batch, index) => (
                                            <tr key={batch.id} className="hover:bg-bg-tertiary/40 transition">
                                                <td className="px-4 py-3 font-semibold text-text-muted">{index + 1}</td>
                                                <td className="px-4 py-3 font-semibold text-text-primary">{batch.batchName}</td>
                                                <td className="px-4 py-3 text-text-secondary">{batch.users?.length || 0}</td>
                                                <td className="px-4 py-3 text-text-secondary">{batch.assignedQuestions?.length || 0}</td>
                                                <td className="px-4 py-3 text-right">
                                                    <button
                                                        onClick={() => handleAssignBatch(batch.id)}
                                                        className="bg-brand-primary hover:bg-brand-secondary text-white px-3.5 py-1 font-semibold rounded-lg text-xs transition cursor-pointer shadow-sm hover:shadow disabled:opacity-50"
                                                        disabled={assigningBatchId === batch.id}
                                                    >
                                                        {assigningBatchId === batch.id ? "Assigning..." : "Assign"}
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    ) : (
                        <div className="py-12 text-center text-text-muted">
                            <p className="text-sm">All batches currently have this question assigned.</p>
                        </div>
                    )
                )}
            </div>
        </div>
    );
};

export default AssignQuesToBatchesView;
