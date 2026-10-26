import React, { useState, useEffect, useCallback, useRef } from "react";
import AddUserForm from "./AddUserForm";
import { toast } from "react-toastify";
import { getAllUsers } from "../shared/networking/api/userApi/getAllUsers";
import { updateUser } from "../shared/networking/api/userApi/updateUser";
import { deleteUser } from "../shared/networking/api/userApi/deleteUser";
import { X, Upload, UserPlus, Info } from "lucide-react";
import { useSelector, useDispatch } from "react-redux";
import { setUsersList } from "../app/slices/usersSlice";
import { debounce } from "lodash";
import HashLoader from "react-spinners/HashLoader";
import { searchUser } from "../shared/networking/api/userApi/searchUser";
import { useNavigate } from "react-router-dom";
import { Save, XCircle, Pencil, Trash2 } from "lucide-react";
import { AlertTriangle } from "lucide-react";



const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editIndex, setEditIndex] = useState(null);
  const [editedUser, setEditedUser] = useState({});
  const [showPopUp, setShowPopUp] = useState(false);
  const [showFormat, setShowFormat] = useState(false);
  const [selectedUser, setSelectedUser] = useState({ index: null, id: null });
  const usersList = useSelector((state) => state.users.usersList);
  const [isLoading, setIsLoading] = useState(usersList.length === 0);
  const [searchInput, setSearchInput] = useState("");
  const [searchBy, setSearchBy] = useState("name");
  const inputref = useRef(null);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSearchChange = useCallback(
    debounce(async (query) => {
      if (query.trim() !== "") {
        try {
          const res = await searchUser(query.trim(), searchBy); // Backend API call
          if (res.error) {
            toast.error(res.error);
          } else {
            setUsers(res.users); // Replace displayed users with search results
          }
        } catch (error) {
          toast.error("Search failed.");
        }
      } else {
        setUsers(usersList); // Restore full list from Redux
      }
    }, 600),
    [usersList, searchBy]
  );

  useEffect(() => {
    const fetchUsers = async () => {
      setIsLoading(true);
      try {
        const res = await getAllUsers();
        console.log(res);
        if (res.status && res.status === 403) {
          toast.error("Unauthorized Access");
          // localStorage.removeItem("token");
          navigate("/login");
          return;
        }
        if (res.error) {
          // console.log("Here");
          toast.error(res.error);
          // if (res.error=="Unau")
        } else {
          dispatch(setUsersList(res.users));
          setUsers(res.users); // filtered view
        }
      } catch (err) {
        toast.error("Something went wrong");
      } finally {
        setIsLoading(false);
      }
    };

    if (usersList.length === 0) {
      fetchUsers();
    } else {
      setUsers(usersList); // initialize filtered view
    }
  }, []);

  const addUser = (newUser) => {
    console.log(newUser);
    setUsers([...users, { ...newUser }]);
    dispatch(setUsersList([...users, newUser]));
    setShowForm(false);
  };

  const handleEditClick = (index) => {
    setEditIndex(index);
    setEditedUser({
      ...users[index],
      rollno: users[index].rollno || "",
      course: users[index].course || "",
      session: users[index].session || "",
      role: users[index].role || "user",
    });
  };

  const handleSaveClick = async () => {
    const { id, name, ...updateData } = editedUser;
    const trimmedName = name?.trim();

    // validations
    if (!trimmedName) {
      toast.error("Name cannot be empty.");
      return;
    }
    if (trimmedName.length < 2) {
      toast.error("Name must be at least 2 characters.");
      return;
    }
    if (trimmedName.length > 50) {
      toast.error("Name cannot exceed 50 characters.");
      return;
    }
    if (!/^[A-Za-z0-9 ]+$/.test(trimmedName)) {
      toast.error("Name can only contain letters, numbers, and spaces.");
      return;
    }

    if (editedUser.role === "user") {
      if (!editedUser.rollno) {
        toast.error("Roll number is required.");
        return;
      }
      if (!editedUser.course?.trim()) {
        toast.error("Course is required.");
        return;
      }
      if (!/^\d{4}-\d{4}$/.test(editedUser.session || "")) {
        toast.error("Session must be in the format YYYY-YYYY.");
        return;
      }
    }

    const result = await updateUser(id, {
      ...updateData,
      name: trimmedName,
      fullname: trimmedName,
    });
    if (result.error) {
      toast.error(result.error);
      return;
    }

    // update master redux list
    const updatedMasterList = usersList.map((u) =>
      u.id === id ? result.updatedUser : u
    );
    dispatch(setUsersList(updatedMasterList));

    // re-filter local view based on current search
    if (searchInput.trim() !== "") {
      const filtered = updatedMasterList.filter(
        (u) =>
          u.name.toLowerCase().includes(searchInput.trim().toLowerCase()) ||
          u.email.toLowerCase().includes(searchInput.trim().toLowerCase())
      );
      setUsers(filtered);
    } else {
      setUsers(updatedMasterList);
    }

    toast.success(result.message || "User updated successfully.");
    setEditIndex(null);
    setEditedUser({});
  };

  const handleDelete = async (index, id) => {
    const result = await deleteUser(id);
    if (result.error) {
      toast.error(result.error);
      return;
    }

    const updatedMasterList = usersList.filter((u) => u.id !== id);
    dispatch(setUsersList(updatedMasterList));

    // re-filter
    if (searchInput.trim() !== "") {
      const filtered = updatedMasterList.filter(
        (u) =>
          u.name.toLowerCase().includes(searchInput.trim().toLowerCase()) ||
          u.email.toLowerCase().includes(searchInput.trim().toLowerCase())
      );
      setUsers(filtered);
    } else {
      setUsers(updatedMasterList);
    }

    toast.success(result.message);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditedUser((prev) => ({ ...prev, [name]: value }));
  };

  const handleExcelUpload = async (e) => {
    const file = e.target.files[0];

    if (!file) {
      toast.error("No file selected.");
      return;
    }

    const allowedTypes = [
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", // .xlsx
      "application/vnd.ms-excel", // .xls
    ];

    if (!allowedTypes.includes(file.type)) {
      toast.error("Only Excel files (.xlsx or .xls) are allowed.");
      e.target.value = null;
      return;
    }

    toast.success(`Uploaded: ${file.name}`);

    const formData = new FormData();
    formData.append("file", file);
    const token = localStorage.getItem("token");

    try {
      const response = await fetch(`${import.meta.env.VITE_SERVER_URL}/api/users/upload`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const result = await response.json();

      if (response.status === 200) {
        toast.success(`${result.inserted} users inserted successfully`);
        // console.log(result);
        setUsers([...users, ...result.validUsers]);
        dispatch(setUsersList([...users, ...result.validUsers]));
        setShowForm(false);
      } else if (response.status === 400) {
        const { insertedCount, failedCount, validUsers, failedFile } = result;
        // console.log(result);
        // Convert base64 -> blob for download
        const byteChars = atob(failedFile);
        const byteNumbers = new Array(byteChars.length);
        for (let i = 0; i < byteChars.length; i++) {
          byteNumbers[i] = byteChars.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], {
          type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        });

        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "failed-users.xlsx";
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);

        toast.error(
          `${failedCount} rejected. ${insertedCount} inserted. Failed list downloaded.`
        );

        setUsers([...users, ...validUsers]);
        dispatch(setUsersList([...users, ...validUsers]));
        setShowForm(false);
      } else {
        toast.error("Unexpected error during upload.");
      }
    } catch (err) {
      console.error("Upload error:", err);
      toast.error("Server error. Please try again later.");
    }
    e.target.value = null;
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 relative">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-text-primary tracking-tight">
            User Management
          </h2>
          <p className="text-sm text-text-secondary mt-0.5">
            Manage students, instructors, batch assignments, and bulk imports
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 items-center">
          <button
            title="Excel Format Instructions"
            onClick={() => setShowFormat(true)}
            className="flex items-center gap-1.5 bg-status-warning-bg text-status-warning border border-status-warning/40 hover:bg-status-warning hover:text-white px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer shadow-xs"
          >
            <AlertTriangle size={15} />
            <span>Format Info</span>
          </button>

          <button
            className="flex items-center gap-1.5 bg-status-success-bg text-status-success border border-status-success/40 hover:bg-status-success hover:text-white px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer shadow-xs"
            onClick={() => inputref.current && inputref.current.click()}
          >
            <Upload size={15} />
            <span>Import Excel</span>
          </button>

          <button
            className="flex items-center gap-1.5 bg-brand-primary hover:bg-brand-hover text-white px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer shadow-xs hover:shadow"
            onClick={() => setShowForm(true)}
          >
            <UserPlus size={15} />
            <span>Add User</span>
          </button>
        </div>
      </div>

      {isLoading && (
        <div className="flex items-center justify-center h-64">
          <HashLoader color="#3B82F6" size={60} />
        </div>
      )}

      {!isLoading && (
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-6">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder={`Search users by ${searchBy}...`}
              onChange={(e) => {
                let value = e.target.value;
                setSearchInput(value);
                handleSearchChange(value);
              }}
              className="w-full px-4 py-2 bg-bg-secondary text-text-primary placeholder:text-text-muted border border-border-primary rounded-xl text-sm focus:outline-none focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20 shadow-xs"
              value={searchInput}
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-text-secondary whitespace-nowrap">
              Search by:
            </span>
            <select
              className="px-3 py-2 bg-bg-secondary text-text-primary border border-border-primary rounded-xl text-sm font-medium focus:outline-none focus:border-brand-primary shadow-xs"
              value={searchBy}
              onChange={(e) => setSearchBy(e.target.value)}
            >
              <option value="name">Name</option>
              <option value="rollno">Roll No</option>
              <option value="course">Course</option>
              <option value="email">Email</option>
              <option value="session">Session</option>
              <option value="role">Role</option>
            </select>
          </div>
        </div>
      )}

      {isLoading ? null : users.length > 0 ? (
        <div className="bg-bg-secondary rounded-2xl border border-border-primary shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-border-primary text-left text-sm">
              <thead className="bg-bg-tertiary/60 text-xs font-semibold uppercase text-text-secondary tracking-wider border-b border-border-primary">
                <tr>
                  <th className="px-5 py-3.5 whitespace-nowrap">#</th>
                  <th className="px-5 py-3.5 whitespace-nowrap">Roll No</th>
                  <th className="px-5 py-3.5 whitespace-nowrap">Name</th>
                  <th className="px-5 py-3.5 whitespace-nowrap">Email</th>
                  <th className="px-5 py-3.5 whitespace-nowrap">Course</th>
                  <th className="px-5 py-3.5 whitespace-nowrap">Session</th>
                  <th className="px-5 py-3.5 whitespace-nowrap">Role</th>
                  <th className="px-5 py-3.5 whitespace-nowrap text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-primary text-text-primary">
                {users.map((user, index) => (
                  <tr
                    key={index}
                    className="hover:bg-bg-hover/80 transition-colors duration-150 even:bg-bg-tertiary/20"
                  >
                    <td className="px-5 py-3.5 whitespace-nowrap font-mono text-xs text-text-muted">
                      {index + 1}
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap font-mono text-xs">
                      {editIndex === index ? (
                        editedUser.role === "admin" ? (
                          user.rollno || "NA"
                        ) : (
                          <input
                            type="number"
                            name="rollno"
                            value={editedUser.rollno || ""}
                            onChange={handleInputChange}
                            className="bg-bg-input text-text-primary border border-border-primary px-2 py-1 rounded-lg w-28 text-xs"
                          />
                        )
                      ) : (
                        user.rollno || "NA"
                      )}
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap font-semibold text-text-primary">
                      {editIndex === index ? (
                        <input
                          name="name"
                          value={editedUser.name}
                          onChange={handleInputChange}
                          className="bg-bg-input text-text-primary border border-border-primary px-2 py-1 rounded-lg w-40 text-xs"
                        />
                      ) : (
                        user.name
                      )}
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap text-text-secondary text-xs">
                      {user.email}
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap capitalize text-xs">
                      {editIndex === index ? (
                        editedUser.role === "admin" ? (
                          user.course || "NA"
                        ) : (
                          <select
                            name="course"
                            value={editedUser.course || ""}
                            onChange={handleInputChange}
                            className="bg-bg-input text-text-primary border border-border-primary px-2 py-1 rounded-lg w-24 text-xs"
                          >
                            <option value="" disabled>
                              Select course
                            </option>
                            <option value="BCA">BCA</option>
                            <option value="MCA">MCA</option>
                          </select>
                        )
                      ) : (
                        user.course || "NA"
                      )}
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap text-xs font-mono">
                      {editIndex === index ? (
                        editedUser.role === "admin" ? (
                          user.session || "NA"
                        ) : (
                          <input
                            type="text"
                            name="session"
                            placeholder="2021-2024"
                            value={editedUser.session || ""}
                            onChange={handleInputChange}
                            className="bg-bg-input text-text-primary border border-border-primary px-2 py-1 rounded-lg w-28 text-xs"
                          />
                        )
                      ) : (
                        user.session || "NA"
                      )}
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap text-xs">
                      {editIndex === index ? (
                        <select
                          name="role"
                          value={editedUser.role}
                          onChange={handleInputChange}
                          className="bg-bg-input text-text-primary border border-border-primary px-2 py-1 rounded-lg w-full text-xs capitalize"
                        >
                          <option value="user">User</option>
                          <option value="admin">Admin</option>
                        </select>
                      ) : (
                        <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${
                          user.role === 'admin' 
                            ? 'bg-brand-light text-brand-primary border border-brand-border/40' 
                            : 'bg-bg-tertiary text-text-secondary border border-border-primary'
                        }`}>
                          {user.role}
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap text-center">
                      <div className="flex gap-2 justify-center">
                        {editIndex === index ? (
                          <>
                            <button
                              onClick={handleSaveClick}
                              className="flex items-center gap-1 bg-status-success text-white px-2.5 py-1.5 rounded-lg text-xs font-medium hover:opacity-90 transition cursor-pointer"
                            >
                              <Save size={13} />
                              Save
                            </button>

                            <button
                              onClick={() => {
                                setEditIndex(null);
                                setEditedUser({});
                              }}
                              className="flex items-center gap-1 bg-bg-tertiary text-text-secondary border border-border-primary px-2.5 py-1.5 rounded-lg text-xs font-medium hover:bg-bg-hover transition cursor-pointer"
                            >
                              <XCircle size={13} />
                              Cancel
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => handleEditClick(index)}
                              className="flex items-center gap-1 px-2.5 py-1.5 bg-brand-light text-brand-primary hover:bg-brand-primary hover:text-white border border-brand-border/40 rounded-lg text-xs font-semibold transition cursor-pointer"
                            >
                              <Pencil size={13} />
                              Edit
                            </button>

                            <button
                              onClick={() => {
                                setShowPopUp(true);
                                setSelectedUser({ index, id: user.id });
                              }}
                              className="flex items-center gap-1 px-2.5 py-1.5 bg-status-danger-bg text-status-danger hover:bg-status-danger hover:text-white border border-status-danger/30 rounded-lg text-xs font-semibold transition cursor-pointer"
                            >
                              <Trash2 size={13} />
                              Delete
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="text-center py-16 bg-bg-secondary border border-border-primary rounded-2xl">
          <h3 className="text-lg font-semibold text-text-muted">No users to display</h3>
          <p className="text-sm text-text-secondary mt-1">Add users individually or import an Excel file.</p>
        </div>
      )}

      {/* Format Info Modal */}
      {showFormat && (
        <div className="fixed inset-0 flex justify-center items-center bg-black/60 backdrop-blur-xs z-50 p-4">
          <div className="bg-bg-secondary border border-border-primary rounded-2xl shadow-2xl p-6 sm:p-8 w-full max-w-lg relative animate-fadeIn text-text-primary">
            <button
              onClick={() => setShowFormat(false)}
              className="absolute top-4 right-4 text-text-muted hover:text-text-primary p-1.5 rounded-lg hover:bg-bg-hover transition-colors cursor-pointer"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex flex-col items-center text-center mb-5">
              <div className="w-12 h-12 rounded-full bg-status-warning-bg text-status-warning flex items-center justify-center mb-3">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-bold text-text-primary">
                Excel Format Instructions
              </h2>
              <p className="text-xs text-text-secondary mt-1">
                Column headings must match exactly (case-sensitive)
              </p>
            </div>

            <div className="overflow-x-auto border border-border-primary rounded-xl mb-4">
              <table className="w-full text-left text-xs">
                <thead className="bg-bg-tertiary text-text-secondary">
                  <tr>
                    <th className="px-3 py-2 border-r border-border-primary font-mono">fullname</th>
                    <th className="px-3 py-2 border-r border-border-primary font-mono">role</th>
                    <th className="px-3 py-2 border-r border-border-primary font-mono">email</th>
                    <th className="px-3 py-2 border-r border-border-primary font-mono">rollno</th>
                    <th className="px-3 py-2 border-r border-border-primary font-mono">session</th>
                    <th className="px-3 py-2 font-mono">course</th>
                  </tr>
                </thead>
              </table>
            </div>

            <div className="bg-status-warning-bg border border-status-warning/30 rounded-xl p-3 text-xs text-text-secondary">
              <b className="text-status-warning">Note:</b> Fields
              <span className="font-semibold text-text-primary"> (rollno, course, session)</span> are
              mandatory <span className="font-semibold text-text-primary">only for student users</span>.
            </div>

            <div className="flex justify-center mt-6">
              <button
                onClick={() => setShowFormat(false)}
                className="bg-bg-tertiary text-text-primary px-6 py-2 rounded-xl font-semibold text-sm hover:bg-bg-hover transition cursor-pointer border border-border-primary"
              >
                Understood
              </button>
            </div>
          </div>
        </div>
      )}

      {showForm && (
        <AddUserForm onClose={() => setShowForm(false)} onAdd={addUser} />
      )}

      {showPopUp && (
        <div className="fixed inset-0 flex justify-center items-center bg-black/60 backdrop-blur-xs z-50 p-4">
          <div className="bg-bg-secondary border border-border-primary rounded-2xl shadow-2xl p-6 sm:p-8 w-full max-w-sm relative animate-fadeIn text-text-primary text-center">
            <button
              onClick={() => setShowPopUp(false)}
              className="absolute top-4 right-4 text-text-muted hover:text-text-primary p-1 rounded-lg"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-12 h-12 rounded-full bg-status-danger-bg text-status-danger flex items-center justify-center mx-auto mb-3">
              <Trash2 size={24} />
            </div>
            <h2 className="text-xl font-bold text-text-primary mb-1">
              Delete User?
            </h2>
            <p className="text-xs text-text-secondary mb-6">
              This action cannot be undone. All user data and records will be deleted.
            </p>

            <div className="flex gap-3 justify-center">
              <button
                className="px-4 py-2 rounded-xl border border-border-primary text-text-secondary hover:bg-bg-hover text-sm font-semibold transition cursor-pointer"
                onClick={() => setShowPopUp(false)}
              >
                Cancel
              </button>
              <button
                className="px-4 py-2 rounded-xl bg-status-danger hover:opacity-90 text-white text-sm font-semibold transition cursor-pointer shadow-xs"
                onClick={() => {
                  handleDelete(selectedUser.index, selectedUser.id);
                  setShowPopUp(false);
                }}
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
      <input type="file" hidden ref={inputref} onChange={handleExcelUpload} />
    </div>
  );
};

export default UserManagement;
