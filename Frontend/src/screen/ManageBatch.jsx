import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { UserMinus, UserPlus, Eye } from "lucide-react";
import { FaQuestionCircle, FaLayerGroup } from "react-icons/fa";
import { toast } from "react-toastify";
import { useSelector, useDispatch } from "react-redux";

import { getBatch } from "../shared/networking/api/batchApi/getBatch";
import { getRemainingUsers } from "../shared/networking/api/batchApi/getRemainingUsers";
import { getRemainingQuestions } from "../shared/networking/api/batchApi/getRemainingQuestions";
import { assignBatch } from "../shared/networking/api/batchApi/assignBatch";
import { assignQuestions } from "../shared/networking/api/batchApi/assignQuestions";
import { unassignBatch } from "../shared/networking/api/batchApi/unassignBatch";
import { unassignQuestiontoBatch } from "../shared/networking/api/questionApi/unassignQuestiontoBatch";
import { deleteBatch } from "../shared/networking/api/batchApi/deleteBatch";
import { setBatchesList } from "../app/slices/batchesSlice";
import { getBatchUsers } from "../shared/networking/api/batchApi/getBatchUsers";
import { getBatchQuestions } from "../shared/networking/api/batchApi/getBatchQuestions";
import { HashLoader } from "react-spinners";

import { Loader2, Trash2 } from "lucide-react";

const ManageBatch = () => {
    const [batch, setBatch] = useState({});
    const [activeTab, setActiveTab] = useState("users");
    const [searchInput, setSearchInput] = useState("");
    const [popUpsearchBy, setPopupSearchBy] = useState("name");

    const [popupVisible, setPopupVisible] = useState(false);
    const [popupType, setPopupType] = useState(""); // "users" or "questions"
    const [popupSearch, setPopupSearch] = useState("");
    const [unAssignedUsers, setUnAssignedUsers] = useState([]);
    const [unAssignedQuestions, setUnAssignedQuestions] = useState([]);
    const [selectedItems, setSelectedItems] = useState([]);
    const [isAssigning, setIsAssigning] = useState(false);
    const [removingId, setRemovingId] = useState(null); // disables remove button
    const [isLoading, setIsLoading] = useState(true);
    const [selectAllCheckbox, setSelectAllCheckbox] = useState(false);
    const [unsolvedModalVisible, setUnsolvedModalVisible] = useState(false);
    const [currentUnsolvedUsers, setCurrentUnsolvedUsers] = useState([]);
    const [currentQuestionTitle, setCurrentQuestionTitle] = useState("");
    // const [searchBy, setSearchBy] = useState("name");

    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    const batchID = location.state?.batchID;
    const batchesList = useSelector((state) => state.batches.batchesList);

    // Fetch batch details
    useEffect(() => {
        if (!batchID) return;
        (async () => {
            setIsLoading(true);
            const res = await getBatch(batchID);
            if (res.error) {
                setIsLoading(false);
                return toast.error(res.error);
            }
            const batch = res.batch;
            const [users, questions] = await Promise.all([
                getBatchUsers(batch.id),
                getBatchQuestions(batch.id)
            ]);
            batch.users = users;
            batch.questions = questions.questions;
            // this is the data of the unsolved user per question
            //   batch.questions.forEach((q)=>{
            //     q.unsolvedUsers.forEach((u)=> console.log(u.rollno,u.fullname))
            //   })
            setIsLoading(false);
            setBatch(batch);
        })();
    }, [batchID]);

    // Fetch unassigned users/questions
    const fetchUnassigned = async (type) => {
        try {
            if (type === "users") {
                const res = await getRemainingUsers(batchID);
                if (res.error) return toast.error(res.error);
                setUnAssignedUsers(res.users);
            } else {
                const res = await getRemainingQuestions(batchID);
                if (res.error) return toast.error(res.error);
                setUnAssignedQuestions(res.questions);
            }
        } catch (err) {
            toast.error("Error fetching unassigned items.");
        }
    };

    // Open popup
    const openPopup = async (type) => {
        setPopupType(type);
        setPopupVisible(true);
        setPopupSearch("");
        setSelectedItems([]);
        await fetchUnassigned(type);
    };

    // Assign selected items
    const assignSelectedItems = async () => {
        if (selectedItems.length === 0 || isAssigning) return;
        setIsAssigning(true);
        try {
            if (popupType === "users") {
                const res = await assignBatch(batch.id, selectedItems);
                const assignedUsers = unAssignedUsers.filter((u) =>
                    res.summary.assigned.includes(u.id)
                );
                setBatch((prev) => ({
                    ...prev,
                    users: [...prev.users, ...assignedUsers]
                }));
                setUnAssignedUsers((prev) =>
                    prev.filter((u) => !res.summary.assigned.includes(u.id))
                );
                toast.success(res.message);
            } else {
                const res = await assignQuestions(selectedItems, batch.id);
                const assignedQuestions = unAssignedQuestions.filter((q) =>
                    res.summary.assigned.includes(q.id)
                );
                setBatch((prev) => ({
                    ...prev,
                    questions: [...prev.questions, ...assignedQuestions]
                }));
                setUnAssignedQuestions((prev) =>
                    prev.filter((q) => !res.summary.assigned.includes(q.id))
                );
                toast.success(res.message);
            }
        } catch (err) {
            toast.error("Assignment failed.");
        } finally {
            setSelectedItems([]);
            setPopupVisible(false);
            setSelectAllCheckbox(false);
            setIsAssigning(false);
        }
    };

    // Remove user/question
    const removeItem = async (id, type) => {
        setRemovingId(id);
        try {
            if (type === "users") {
                const res = await unassignBatch(batch.id, id);
                if (res.error) return toast.error(res.error);
                setBatch((prev) => ({
                    ...prev,
                    users: prev.users.filter((u) => u.id !== id)
                }));
            } else {
                const res = await unassignQuestiontoBatch(id, batch.id);
                if (res.error) return toast.error(res.error);
                setBatch((prev) => ({
                    ...prev,
                    questions: prev.questions.filter((q) => q.id !== id)
                }));
            }
            toast.success("Removed successfully");
        } catch (err) {
            toast.error("Failed to remove");
        } finally {
            setRemovingId(null);
        }
    };

    // Delete batch
    const handleDeleteBatch = async () => {
        if (!window.confirm("Are you sure you want to delete?")) return;
        try {
            const res = await deleteBatch(batch.id);
            if (res.error) return toast.error(res.error);
            dispatch(setBatchesList(batchesList.filter((b) => b.id !== batch.id)));
            toast.success(res.message);
            navigate(-1);
        } catch {
            toast.error("Something went wrong.");
        }
    };

    // Toggle selection in popup
    const toggleSelection = (id) => {
        setSelectedItems((prev) =>
            prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
        );
    };

    // Filter helpers
    const handleSearch = (item) => {
        if (!searchInput) return true;
        const val = searchInput.toLowerCase();
        if (activeTab === "users") {
            console.log(item);
            return (
                item.name?.toLowerCase().includes(val) ||
                item.rollno?.toLowerCase().includes(val) ||
                item.email?.toLowerCase().includes(val) ||
                item.course?.toLowerCase().includes(val) ||
                item.session?.toLowerCase().includes(val)
            );
        } else {
            return (
                item.title.toLowerCase().includes(val) ||
                item.difficulty.toLowerCase().includes(val)
            );
        }
    };

    // Difficulty badge color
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

    // for unsolved user on the question tab
    const getRemainingBadgeColor = (unsolved, total) => {
        if (unsolved === 0) return "bg-status-success-bg text-status-success-text border border-status-success-border";
        if (unsolved < total / 2) return "bg-status-warning-bg text-status-warning-text border border-status-warning-border";
        return "bg-status-danger-bg text-status-danger-text border border-status-danger-border";
    };

    //for question solved count on user tab
    const getSolvedBadgeColor = (solved, total) => {
        if (total === 0) return "bg-bg-tertiary text-text-muted";
        if (solved === total) return "bg-status-success-bg text-status-success-text border border-status-success-border";
        if (solved > total / 2) return "bg-brand-primary/15 text-brand-primary border border-brand-primary/30";
        return "bg-status-danger-bg text-status-danger-text border border-status-danger-border";
    };


    // Filtered lists
    const filteredUsers = batch.users?.filter(handleSearch) || [];
    const filteredQuestions = batch.questions?.filter(handleSearch) || [];

    const downloadUnsolvedCSV = () => {
        if (!currentUnsolvedUsers || currentUnsolvedUsers.length === 0) return;
        const rows = [["Roll No", "Name"]];
        currentUnsolvedUsers.forEach((u) => {
            rows.push([
                u.rollno || "",
                u.fullname || u.name || "",
                // u.email || ""
            ]);
        });

        const csv = rows
            .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
            .join("\r\n");

        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        const safeTitle = (currentQuestionTitle || "unsolved").replace(/[^a-z0-9]/gi, "_").toLowerCase();
        a.download = `${safeTitle}_unsolved.csv`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
    };


    //for unassigned parts
    const filteredItems = (popupType === "users" ? unAssignedUsers : unAssignedQuestions)
        .filter(item => {
            // console.log(item);
            if (!popupSearch) return true;
            const search = popupSearch.toLowerCase();

            if (popupType === "users") {
                if (popUpsearchBy === "name") return item.name.toLowerCase().includes(search);
                if (popUpsearchBy === "email") return item.email.toLowerCase().includes(search);
                if (popUpsearchBy === "rollno") return item.rollno?.toLowerCase().includes(search);
                if (popUpsearchBy === "course") return item.course?.toLowerCase().includes(search);
                if (popUpsearchBy === "session") return item.session?.toLowerCase().includes(search);
                if (popUpsearchBy === "role") return item.role?.toLowerCase().includes(search);
            } else {
                if (popUpsearchBy === "title") return item.title.toLowerCase().includes(search);
                if (popUpsearchBy === "difficulty") return item.difficulty.toLowerCase().includes(search);
                if (popUpsearchBy === "tags") {
                    return item.tags.some(tag =>
                        tag.toLowerCase().includes(search)
                    );
                }

            }

            return true;
        });



    return (
        <div className="p-4 lg:p-8 bg-bg-primary text-text-primary min-h-screen">

            {isLoading ?
                <div className="flex justify-center items-center h-96">
                    <HashLoader color="#3B82F6" size={60} />
                </div>
                :
                <div>

                    {/* Header */}
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-2xl font-bold tracking-tight text-text-primary">{batch.name || "Batch Details"}</h3>
                    </div>

                    {/* Tabs */}
                    <div className="flex border-b border-border-primary mb-6">
                        <button
                            onClick={() => {
                                setActiveTab("users");
                                setSearchInput("");
                            }}
                            className={`px-5 py-2.5 font-semibold text-xs border-b-2 transition-all cursor-pointer ${
                                activeTab === "users"
                                    ? "border-brand-primary text-brand-primary"
                                    : "border-transparent text-text-muted hover:text-text-primary"
                            }`}
                        >
                            Users
                        </button>
                        <button
                            onClick={() => {
                                setActiveTab("questions");
                                setSearchInput("");
                            }}
                            className={`px-5 py-2.5 font-semibold text-xs border-b-2 transition-all cursor-pointer ${
                                activeTab === "questions"
                                    ? "border-brand-primary text-brand-primary"
                                    : "border-transparent text-text-muted hover:text-text-primary"
                            }`}
                        >
                            Questions
                        </button>
                    </div>

                    {/* Search + Buttons */}
                    <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-6">
                        <input
                            type="text"
                            placeholder={`Search ${activeTab}...`}
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                            className="p-2.5 rounded-xl border border-border-primary bg-bg-input text-text-primary text-xs placeholder:text-text-muted outline-none focus:ring-1 focus:ring-brand-primary w-full md:w-1/2"
                        />
                        <div className="flex items-center gap-2.5 w-full md:w-auto justify-end">
                            {activeTab === "users" && (
                                <button
                                    onClick={() => openPopup("users")}
                                    className="flex items-center gap-1.5 bg-brand-primary hover:bg-brand-secondary text-white px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer shadow-sm hover:shadow"
                                >
                                    <UserPlus size={15} /> Add User
                                </button>
                            )}
                            {activeTab === "questions" && (
                                <button
                                    onClick={() => openPopup("questions")}
                                    className="flex items-center gap-1.5 bg-brand-primary hover:bg-brand-secondary text-white px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer shadow-sm hover:shadow"
                                >
                                    <FaQuestionCircle size={15} /> Add Question
                                </button>
                            )}
                            <button
                                onClick={handleDeleteBatch}
                                className="flex items-center gap-1.5 border border-status-danger-border bg-status-danger-bg text-status-danger-text px-4 py-2 rounded-xl text-xs font-semibold hover:opacity-90 transition cursor-pointer"
                            >
                                <FaLayerGroup size={14} /> Delete Batch
                            </button>
                        </div>
                    </div>

                    {/* Tables */}
                    <div className="bg-bg-secondary border border-border-primary rounded-2xl shadow-sm overflow-hidden">
                        <div className="overflow-x-auto">
                            {activeTab === "users" && (
                                <table className="min-w-full divide-y divide-border-primary text-xs">
                                    <thead className="bg-bg-tertiary text-left uppercase font-semibold text-text-muted">
                                        <tr>
                                            <th className="px-4 py-3">#</th>
                                            <th className="px-4 py-3">Roll No</th>
                                            <th className="px-4 py-3">Name</th>
                                            <th className="px-4 py-3">Email</th>
                                            <th className="px-4 py-3">Course</th>
                                            <th className="px-4 py-3">Session</th>
                                            <th className="px-4 py-3 text-center">Solved</th>
                                            <th className="px-4 py-3 text-right">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border-primary bg-bg-secondary text-text-primary">
                                        {filteredUsers.length > 0 ? (
                                            filteredUsers.map((user, idx) => (
                                                <tr
                                                    key={user.id}
                                                    className="hover:bg-bg-tertiary/40 transition"
                                                >
                                                    <td className="px-4 py-3 font-semibold text-text-muted">{idx + 1}</td>
                                                    <td className="px-4 py-3 font-mono text-text-secondary">{user.rollno || "NA"}</td>
                                                    <td className="px-4 py-3 font-semibold text-text-primary">{user.name || "NA"}</td>
                                                    <td className="px-4 py-3 text-text-secondary">{user.email || "NA"}</td>
                                                    <td className="px-4 py-3 text-text-secondary">{user.course || "NA"}</td>
                                                    <td className="px-4 py-3 text-text-secondary">{user.session || "NA"}</td>
                                                    <td className="px-4 py-3 text-center">
                                                        <span
                                                            className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${getSolvedBadgeColor(
                                                                user.solvedQuestions,
                                                                batch.questions?.length || 0
                                                            )}`}
                                                        >
                                                            {user.solvedQuestions}/{batch.questions?.length || 0}
                                                        </span>
                                                    </td>

                                                    <td className="px-4 py-3 text-right">
                                                        <button
                                                            onClick={() => removeItem(user.id, "users")}
                                                            disabled={removingId === user.id}
                                                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border border-status-danger-border bg-status-danger-bg text-status-danger-text hover:opacity-80 transition cursor-pointer disabled:opacity-50"
                                                        >
                                                            {removingId === user.id ? (
                                                                <>
                                                                    <Loader2 size={13} className="animate-spin" />
                                                                    Removing...
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <Trash2 size={13} />
                                                                    Remove
                                                                </>
                                                            )}
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="8" className="text-center py-8 text-text-muted">
                                                    No users found in this batch.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            )}
                            {activeTab === "questions" && (
                                <table className="min-w-full divide-y divide-border-primary text-xs">
                                    <thead className="bg-bg-tertiary text-left uppercase font-semibold text-text-muted">
                                        <tr>
                                            <th className="px-4 py-3">#</th>
                                            <th className="px-4 py-3">Title</th>
                                            <th className="px-4 py-3">Tags</th>
                                            <th className="px-4 py-3">Difficulty</th>
                                            <th className="px-4 py-3">Remaining By</th>
                                            <th className="px-4 py-3 text-right">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border-primary bg-bg-secondary text-text-primary">
                                        {filteredQuestions.length > 0 ? (
                                            filteredQuestions.map((q, idx) => (
                                                <tr key={q.id} className="hover:bg-bg-tertiary/40 transition">
                                                    <td className="px-4 py-3 font-semibold text-text-muted">{idx + 1}</td>
                                                    <td className="px-4 py-3 font-semibold text-text-primary">{q.title}</td>
                                                    <td className="px-4 py-3">
                                                        <div className="flex flex-wrap gap-1">
                                                            {q.tags?.map((tag, i) => (
                                                                <span key={i} className="bg-bg-tertiary text-text-secondary border border-border-primary px-2 py-0.5 rounded-full text-[11px] font-medium">
                                                                    {tag}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${getDifficultyBadgeColor(q.difficulty)}`}>
                                                            {q.difficulty}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <div className="flex items-center gap-2">
                                                            <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${getRemainingBadgeColor(q.unsolvedCount, batch.users?.length || 0)}`}>
                                                                {`${q.unsolvedCount !== undefined ? q.unsolvedCount : batch.users?.length || 0}/${batch.users?.length || 0}`}
                                                            </span>

                                                            <button
                                                                title="View unsolved users"
                                                                onClick={() => {
                                                                    setCurrentUnsolvedUsers(q.unsolvedUsers || []);
                                                                    setCurrentQuestionTitle(q.title || "Question Unsolved Users");
                                                                    setUnsolvedModalVisible(true);
                                                                }}
                                                                className="flex items-center justify-center w-7 h-7 rounded-lg border border-border-primary bg-bg-tertiary hover:border-brand-primary text-text-muted hover:text-text-primary transition cursor-pointer"
                                                            >
                                                                <Eye size={14} />
                                                            </button>
                                                        </div>
                                                    </td>

                                                    <td className="px-4 py-3 text-right">
                                                        <button
                                                            onClick={() => removeItem(q.id, "questions")}
                                                            disabled={removingId === q.id}
                                                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border border-status-danger-border bg-status-danger-bg text-status-danger-text hover:opacity-80 transition cursor-pointer disabled:opacity-50"
                                                        >
                                                            {removingId === q.id ? (
                                                                <>
                                                                    <Loader2 size={13} className="animate-spin" />
                                                                    Removing...
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <Trash2 size={13} />
                                                                    Remove
                                                                </>
                                                            )}
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="6" className="text-center py-8 text-text-muted">
                                                    No questions found in this batch.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>

                    {/* Popup for adding users/questions */}
                    {popupVisible && (
                        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                            <div className="bg-bg-secondary border border-border-primary rounded-2xl shadow-2xl w-full max-w-4xl p-6 flex flex-col max-h-[85vh]">
                                <h2 className="text-lg font-bold mb-4 text-text-primary">
                                    {popupType === "users" ? "Add User to Batch" : "Add Question to Batch"}
                                </h2>
                                <div className="flex flex-col md:flex-row w-full items-center gap-3 mb-4">
                                    <input
                                        type="text"
                                        placeholder="Search..."
                                        value={popupSearch}
                                        onChange={(e) => setPopupSearch(e.target.value)}
                                        className="flex-1 p-2.5 rounded-xl border border-border-primary bg-bg-input text-text-primary text-xs placeholder:text-text-muted outline-none focus:ring-1 focus:ring-brand-primary w-full"
                                    />

                                    <div className="flex items-center gap-2">
                                        <span className="text-xs font-semibold text-text-muted">Filter By</span>
                                        <select
                                            className="p-2.5 border border-border-primary rounded-xl bg-bg-input text-xs font-semibold text-text-primary outline-none focus:ring-1 focus:ring-brand-primary cursor-pointer"
                                            value={popUpsearchBy}
                                            onChange={(e) => setPopupSearchBy(e.target.value)}
                                        >
                                            {popupType === 'users' ? (
                                                <>
                                                    <option value="name">Name</option>
                                                    <option value="rollno">Roll No</option>
                                                    <option value="course">Course</option>
                                                    <option value="email">Email</option>
                                                    <option value="session">Session</option>
                                                    <option value="role">Role</option>
                                                </>
                                            ) : (
                                                <>
                                                    <option value="title">Title</option>
                                                    <option value="difficulty">Difficulty</option>
                                                    <option value="tags">Tags</option>
                                                </>
                                            )}
                                        </select>
                                    </div>

                                    <label className="flex items-center gap-2 cursor-pointer select-none md:ml-auto">
                                        <input
                                            type="checkbox"
                                            id="select"
                                            name="select"
                                            className="h-4 w-4 rounded border-border-primary text-brand-primary focus:ring-brand-primary cursor-pointer"
                                            onChange={() => {
                                                const newValue = !selectAllCheckbox;
                                                setSelectAllCheckbox(newValue);
                                                if (newValue) {
                                                    setSelectedItems(filteredItems.map(item => item.id));
                                                } else {
                                                    setSelectedItems([]);
                                                }
                                            }}
                                            checked={selectAllCheckbox}
                                        />
                                        <span className="text-xs font-semibold text-text-secondary">{selectAllCheckbox ? "Unselect All" : "Select All"}</span>
                                    </label>
                                </div>

                                <div className="flex-1 overflow-y-auto border border-border-primary rounded-xl">
                                    <table className="w-full text-xs divide-y divide-border-primary">
                                        <thead className="bg-bg-tertiary text-text-muted uppercase font-semibold sticky top-0">
                                            <tr>
                                                {popupType === "users" ? (
                                                    <>
                                                        <th className="p-3 text-left">Roll No</th>
                                                        <th className="p-3 text-left">Name</th>
                                                        <th className="p-3 text-left">Email</th>
                                                        <th className="p-3 text-left">Course</th>
                                                        <th className="p-3 text-right">Action</th>
                                                    </>
                                                ) : (
                                                    <>
                                                        <th className="p-3 text-left">Title</th>
                                                        <th className="p-3 text-left">Tags</th>
                                                        <th className="p-3 text-left">Difficulty</th>
                                                        <th className="p-3 text-right">Action</th>
                                                    </>
                                                )}
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-border-primary bg-bg-secondary text-text-primary">
                                            {filteredItems.map((item) => {
                                                const isSelected = selectedItems.includes(item.id);
                                                return (
                                                    <tr key={item.id} className={`hover:bg-bg-tertiary/40 transition cursor-pointer ${isSelected ? "bg-brand-primary/10" : ""}`}>
                                                        {popupType === "users" ? (
                                                            <>
                                                                <td className="p-3 font-mono text-text-muted">{item.rollno || "NA"}</td>
                                                                <td className="p-3 font-semibold">{item.name || "NA"}</td>
                                                                <td className="p-3 text-text-secondary">{item.email || "NA"}</td>
                                                                <td className="p-3 text-text-secondary">{item.course || "NA"}</td>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <td className="p-3 font-semibold">{item.title}</td>
                                                                <td className="p-3">
                                                                    <div className="flex flex-wrap gap-1">
                                                                        {item.tags?.map((t, i) => (
                                                                            <span key={i} className="bg-bg-tertiary text-text-secondary border border-border-primary px-2 py-0.5 rounded-full text-[10px]">
                                                                                {t}
                                                                            </span>
                                                                        ))}
                                                                    </div>
                                                                </td>
                                                                <td className="p-3">
                                                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${getDifficultyBadgeColor(item.difficulty)}`}>
                                                                        {item.difficulty}
                                                                    </span>
                                                                </td>
                                                            </>
                                                        )}
                                                        <td className="p-3 text-right">
                                                            <button
                                                                onClick={() => toggleSelection(item.id)}
                                                                className={`px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                                                                    isSelected
                                                                        ? "border border-status-danger-border bg-status-danger-bg text-status-danger-text hover:opacity-80"
                                                                        : "bg-brand-primary hover:bg-brand-secondary text-white"
                                                                }`}
                                                            >
                                                                {isSelected ? "Remove" : "Add"}
                                                            </button>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                                <div className="mt-4 flex justify-end gap-2.5 pt-2">
                                    <button
                                        onClick={() => {
                                            setPopupVisible(false);
                                            setSelectAllCheckbox(false);
                                        }}
                                        className="px-4 py-2 border border-border-primary bg-bg-tertiary text-text-secondary hover:text-text-primary rounded-xl text-xs font-semibold transition cursor-pointer"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={assignSelectedItems}
                                        disabled={selectedItems.length === 0 || isAssigning}
                                        className="px-5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer bg-brand-primary hover:bg-brand-secondary text-white disabled:opacity-50 disabled:cursor-not-allowed shadow-sm hover:shadow"
                                    >
                                        {isAssigning ? "Assigning..." : "Assign Selected"}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {unsolvedModalVisible && (
                        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                            <div className="bg-bg-secondary border border-border-primary rounded-2xl shadow-2xl w-full max-w-4xl max-h-[85vh] flex flex-col p-6">
                                <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4 gap-3">
                                    <h3 className="text-base font-bold text-text-primary truncate">
                                        {currentQuestionTitle} <span className="text-xs text-text-muted font-normal">(Unsolved Users)</span>
                                    </h3>
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={downloadUnsolvedCSV}
                                            className="px-3.5 py-1.5 bg-status-success-bg text-status-success-text border border-status-success-border rounded-xl font-semibold text-xs hover:opacity-90 transition cursor-pointer"
                                        >
                                            Download CSV
                                        </button>
                                        <button
                                            onClick={() => setUnsolvedModalVisible(false)}
                                            className="px-3.5 py-1.5 border border-border-primary bg-bg-tertiary text-text-secondary hover:text-text-primary rounded-xl font-semibold text-xs transition cursor-pointer"
                                        >
                                            Close
                                        </button>
                                    </div>
                                </div>

                                <div className="overflow-y-auto flex-1 border border-border-primary rounded-xl">
                                    <table className="w-full text-xs divide-y divide-border-primary">
                                        <thead className="bg-bg-tertiary text-text-muted uppercase font-semibold sticky top-0">
                                            <tr>
                                                <th className="p-3 text-left">#</th>
                                                <th className="p-3 text-left">Roll No</th>
                                                <th className="p-3 text-left">Name</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-border-primary bg-bg-secondary text-text-primary">
                                            {currentUnsolvedUsers && currentUnsolvedUsers.length > 0 ? (
                                                currentUnsolvedUsers.map((u, i) => (
                                                    <tr key={i} className="hover:bg-bg-tertiary/40">
                                                        <td className="p-3 font-semibold text-text-muted">{i + 1}</td>
                                                        <td className="p-3 font-mono text-text-secondary">{u.rollno || "NA"}</td>
                                                        <td className="p-3 font-semibold text-text-primary">{u.fullname || u.name || "NA"}</td>
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td colSpan="3" className="p-8 text-center text-text-muted">No unsolved users</td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            }
        </div>
    );
};

export default ManageBatch;
