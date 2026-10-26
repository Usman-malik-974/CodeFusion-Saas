import { useEffect, useState } from "react";
import { getUnassignedUsers } from "../shared/networking/api/questionApi/getUnassignedUsers";
import { getAssignedUsers } from "../shared/networking/api/questionApi/getAssignedUsers";
import { HashLoader } from "react-spinners";
import { assignQuestiontoUser } from "../shared/networking/api/questionApi/assignQuestiontoUser";
import { unassignQuestiontoUser } from "../shared/networking/api/questionApi/unassignQuestiontoUser";
import { toast } from "react-toastify";

const AssignQuesToUserView = ({ questionID }) => {
    const [activeSubTab, setActiveSubTab] = useState("assigned");
    const [assignedUsers, setAssignedUsers] = useState([]);
    const [UnAssignedUsers, setUnAssignedUsers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [removingUserId, setRemovingUserId] = useState(null);
    const [assigningUserId, setAssigningUserId] = useState(null);

    const subTabs = [
        { id: "assigned", label: "Assigned Users" },
        { id: "not-assigned", label: "Available Users" },
    ];

    useEffect(() => {
        async function getUsers() {
            if (!questionID) return;
            setIsLoading(true);
            if (activeSubTab === 'assigned') {
                const res = await getAssignedUsers(questionID);
                setIsLoading(false);
                setAssignedUsers(res.users || []);
            } else if (activeSubTab === 'not-assigned') {
                const res = await getUnassignedUsers(questionID);
                setIsLoading(false);
                setUnAssignedUsers(res.users || []);
            }
        }
        getUsers();
    }, [activeSubTab, questionID]);

    const handleAssignUser = async (userid) => {
        setAssigningUserId(userid);
        const res = await assignQuestiontoUser(questionID, userid);
        if (res.error) {
            toast.error(res.error);
            setAssigningUserId(null);
            return;
        }
        setUnAssignedUsers(UnAssignedUsers.filter((user) => user.id !== userid));
        toast.success(res.message);
        setAssigningUserId(null);
    };

    const handleRemoveUser = async (userid) => {
        setRemovingUserId(userid);
        const res = await unassignQuestiontoUser(questionID, userid);
        if (res.error) {
            toast.error(res.error);
            setRemovingUserId(null);
            return;
        }
        setAssignedUsers(assignedUsers.filter((user) => user.id !== userid));
        toast.success(res.message);
        setRemovingUserId(null);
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

            {/* Content */}
            {isLoading ? (
                <div className="flex items-center justify-center h-48">
                    <HashLoader color="#3B82F6" size={60} />
                </div>
            ) : (
                <div>
                    {activeSubTab === "assigned" && (
                        assignedUsers.length > 0 ? (
                            <div className="border border-border-primary rounded-xl overflow-hidden shadow-sm">
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-border-primary text-xs">
                                        <thead className="bg-bg-tertiary text-left uppercase font-semibold text-text-muted">
                                            <tr>
                                                <th className="px-4 py-3">#</th>
                                                <th className="px-4 py-3">Roll Number</th>
                                                <th className="px-4 py-3">Name</th>
                                                <th className="px-4 py-3">Email</th>
                                                <th className="px-4 py-3">Course</th>
                                                <th className="px-4 py-3">Session</th>
                                                <th className="px-4 py-3 text-right">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-border-primary bg-bg-secondary text-text-primary">
                                            {assignedUsers.map((user, index) => (
                                                <tr key={user.id} className="hover:bg-bg-tertiary/40 transition">
                                                    <td className="px-4 py-3 font-semibold text-text-muted">{index + 1}</td>
                                                    <td className="px-4 py-3 font-mono text-text-secondary">{user.rollno || "NA"}</td>
                                                    <td className="px-4 py-3 font-semibold">{user.name}</td>
                                                    <td className="px-4 py-3 text-text-secondary">{user.email}</td>
                                                    <td className="px-4 py-3 text-text-secondary">{user.course || "NA"}</td>
                                                    <td className="px-4 py-3 text-text-secondary">{user.session || "NA"}</td>
                                                    <td className="px-4 py-3 text-right">
                                                        <button
                                                            onClick={() => handleRemoveUser(user.id)}
                                                            className="border border-status-danger-border bg-status-danger-bg text-status-danger-text px-3 py-1 font-semibold rounded-lg text-xs hover:opacity-80 transition cursor-pointer disabled:opacity-50"
                                                            disabled={removingUserId === user.id}
                                                        >
                                                            {removingUserId === user.id ? "Removing..." : "Remove"}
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
                                <p className="text-sm">This question is not assigned to any individual users.</p>
                            </div>
                        )
                    )}

                    {activeSubTab === "not-assigned" && (
                        UnAssignedUsers.length > 0 ? (
                            <div className="border border-border-primary rounded-xl overflow-hidden shadow-sm">
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-border-primary text-xs">
                                        <thead className="bg-bg-tertiary text-left uppercase font-semibold text-text-muted">
                                            <tr>
                                                <th className="px-4 py-3">#</th>
                                                <th className="px-4 py-3">Roll Number</th>
                                                <th className="px-4 py-3">Name</th>
                                                <th className="px-4 py-3">Email</th>
                                                <th className="px-4 py-3">Course</th>
                                                <th className="px-4 py-3">Session</th>
                                                <th className="px-4 py-3 text-right">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-border-primary bg-bg-secondary text-text-primary">
                                            {UnAssignedUsers.map((user, index) => (
                                                <tr key={user.id} className="hover:bg-bg-tertiary/40 transition">
                                                    <td className="px-4 py-3 font-semibold text-text-muted">{index + 1}</td>
                                                    <td className="px-4 py-3 font-mono text-text-secondary">{user.rollno || "NA"}</td>
                                                    <td className="px-4 py-3 font-semibold">{user.name}</td>
                                                    <td className="px-4 py-3 text-text-secondary">{user.email}</td>
                                                    <td className="px-4 py-3 text-text-secondary">{user.course || "NA"}</td>
                                                    <td className="px-4 py-3 text-text-secondary">{user.session || "NA"}</td>
                                                    <td className="px-4 py-3 text-right">
                                                        <button
                                                            onClick={() => handleAssignUser(user.id)}
                                                            className="bg-brand-primary hover:bg-brand-secondary text-white px-3.5 py-1 font-semibold rounded-lg text-xs transition cursor-pointer shadow-sm hover:shadow disabled:opacity-50"
                                                            disabled={assigningUserId === user.id}
                                                        >
                                                            {assigningUserId === user.id ? "Assigning..." : "Assign"}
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
                                <p className="text-sm">All available users already have this question assigned.</p>
                            </div>
                        )
                    )}
                </div>
            )}
        </div>
    );
};

export default AssignQuesToUserView;
