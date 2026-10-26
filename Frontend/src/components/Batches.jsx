import { useEffect, useState } from "react";
import { FaUser, FaLayerGroup } from "react-icons/fa";
import { useFormik } from "formik";
import * as Yup from "yup";
import { toast } from "react-toastify";
import { getAllBatches } from "../shared/networking/api/batchApi/getAllBatches";
import { createBatch } from "../shared/networking/api/batchApi/createBatch";
import { updateBatchName } from "../shared/networking/api/batchApi/updateBatchName";

import { HashLoader } from "react-spinners";
import { useNavigate } from "react-router-dom";
import { FaQuestionCircle } from "react-icons/fa";
import { useSelector, useDispatch } from "react-redux";
import { setBatchesList } from "../app/slices/batchesSlice";
import { EditIcon, Save, Search, Plus, X } from "lucide-react";

const Batches = () => {
  const batchesList = useSelector((state) => state.batches.batchesList);
  const [isLoading, setIsLoading] = useState(batchesList.length === 0);
  const [searchInput, setSearchInput] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [batches, setBatches] = useState([]);
  const [editingBatchId, setEditingBatchId] = useState(null);
  const [editedBatchName, setEditedBatchName] = useState("");
  const [saving, setSaving] = useState(false);
  const filteredBatches = batches.filter((batch) =>
    batch.batchName.toLowerCase().includes(searchInput.toLowerCase())
  );
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const validationSchema = Yup.object({
    batchName: Yup.string()
      .required("Batch name is required")
      .min(3, "Batch name must be at least 3 characters"),
  });

  const startEditing = (batch) => {
    setEditingBatchId(batch.id);
    setEditedBatchName(batch.batchName);
  };

  const handleSave = async (batchId) => {
    const originalName = batches.find(b => b.id === batchId)?.batchName;
    if (originalName === editedBatchName.trim()) {
      setEditingBatchId(null);
      return;
    }
    if (!editedBatchName.trim()) {
      toast.error("Batch name cannot be empty");
      return;
    }

    try {
      setSaving(true);
      const res = await updateBatchName(batchId, editedBatchName.trim());

      if (res.error) {
        toast.error(res.error);
        return;
      }

      setBatches((prev) =>
        prev.map((batch) =>
          batch.id === batchId
            ? { ...batch, batchName: editedBatchName.trim() }
            : batch
        )
      );

      dispatch(
        setBatchesList(
          batches.map((batch) =>
            batch.id === batchId
              ? { ...batch, batchName: editedBatchName.trim() }
              : batch
          )
        )
      );

      toast.success("Batch name updated");
      setEditingBatchId(null);
    } catch (err) {
      toast.error("Failed to update batch");
    } finally {
      setSaving(false);
    }
  };

  const formik = useFormik({
    initialValues: { batchName: "" },
    validationSchema,
    onSubmit: async (values, { resetForm }) => {
      const newBatch = { batchName: values.batchName };

      try {
        const res = await createBatch(newBatch);

        if (res.error) {
          toast.error(res.error);
          return;
        }

        setBatches([...batches, res.batch]);
        dispatch(setBatchesList([...batches, res.batch]));
        toast.success(res.message);
        resetForm();
        setShowForm(false);
      } catch (error) {
        toast.error("Something went wrong");
      }
    },
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const data = await getAllBatches();
        setBatches(data.batches);
        dispatch(setBatchesList(data.batches));
        setIsLoading(false);
      } catch (e) {
        setIsLoading(false);
        toast.error("Something went wrong");
      }
    };
    if (batchesList.length === 0) {
      fetchData();
    } else {
      setBatches(batchesList);
    }
  }, []);

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-text-primary tracking-tight">
            Batches Management
          </h2>
          <p className="text-sm text-text-secondary mt-0.5">
            Organize student cohorts, track aggregate progress, and distribute question sets
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative flex-1 sm:w-72">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
            <input
              type="text"
              placeholder="Search batches..."
              className="w-full pl-10 pr-4 py-2 bg-bg-secondary text-text-primary placeholder:text-text-muted border border-border-primary rounded-xl text-sm focus:outline-none focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20 shadow-xs"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>

          <button
            className="flex items-center gap-2 bg-brand-primary hover:bg-brand-hover text-white text-sm font-semibold px-4 py-2 rounded-xl shadow-xs hover:shadow transition-all cursor-pointer shrink-0"
            onClick={() => setShowForm(true)}
          >
            <Plus size={16} />
            <span>Create Batch</span>
          </button>
        </div>
      </div>

      {isLoading && (
        <div className="flex items-center justify-center h-64">
          <HashLoader color="#3B82F6" size={60} />
        </div>
      )}

      {/* Batch Cards Grid */}
      {!isLoading && filteredBatches.length > 0 && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBatches.map((batch) => (
            <div
              key={batch.id}
              className="bg-bg-secondary rounded-2xl p-6 border border-border-primary hover:border-brand-border shadow-xs hover:shadow-md flex flex-col items-center text-center cursor-pointer transition-all duration-200 group"
              onClick={() => {
                navigate("/admin/batch", {
                  state: { batchID: batch.id },
                });
              }}
            >
              <div className="flex items-center gap-2 mb-4 w-full justify-center">
                {editingBatchId === batch.id ? (
                  <div className="flex items-center gap-2 w-full justify-center">
                    <input
                      type="text"
                      value={editedBatchName}
                      autoFocus
                      onChange={(e) => setEditedBatchName(e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                      className="bg-bg-input text-text-primary border border-border-primary px-3 py-1 rounded-lg text-sm focus:outline-none focus:border-brand-primary w-2/3"
                    />
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSave(batch.id);
                      }}
                      disabled={saving}
                      className={`text-status-success hover:opacity-80 p-1.5 rounded-lg bg-status-success-bg cursor-pointer ${
                        saving ? "opacity-50 cursor-not-allowed" : ""
                      }`}
                      title="Save"
                    >
                      <Save size={16} />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <h4 className="text-lg font-bold text-text-primary group-hover:text-brand-primary transition-colors">
                      {batch.batchName}
                    </h4>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        startEditing(batch);
                      }}
                      className="text-text-muted hover:text-brand-primary p-1 rounded-lg transition-colors cursor-pointer"
                      title="Edit Name"
                    >
                      <EditIcon size={15} />
                    </button>
                  </div>
                )}
              </div>

              <div className="flex gap-2.5 w-full justify-center mt-2">
                <div className="flex items-center gap-2 text-text-secondary bg-bg-tertiary border border-border-primary px-4 py-2 rounded-full text-xs font-semibold">
                  <FaUser className="text-brand-primary" />
                  <span>{batch.users.length} Users</span>
                </div>

                <div className="flex items-center gap-2 text-text-secondary bg-bg-tertiary border border-border-primary px-4 py-2 rounded-full text-xs font-semibold">
                  <FaQuestionCircle className="text-status-success" />
                  <span>
                    {batch.assignedQuestions?.length || 0} Questions
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {!isLoading && filteredBatches.length === 0 && (
        <div className="text-center py-16 bg-bg-secondary border border-border-primary rounded-2xl">
          <h3 className="text-lg font-semibold text-text-muted">No batches found</h3>
          <p className="text-sm text-text-secondary mt-1">Create a new batch to start organizing users and assignments.</p>
        </div>
      )}

      {/* Modal: Create Batch */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex justify-center items-center z-50 p-4">
          <div className="bg-bg-secondary border border-border-primary rounded-2xl shadow-2xl p-6 sm:p-8 w-full max-w-md relative text-text-primary animate-fadeIn">
            <button
              onClick={() => setShowForm(false)}
              className="absolute top-4 right-4 text-text-muted hover:text-text-primary p-1.5 rounded-lg hover:bg-bg-hover transition-colors cursor-pointer"
              aria-label="Close"
            >
              <X size={18} />
            </button>

            <h3 className="text-xl font-bold mb-4 text-text-primary">Create New Batch</h3>
            
            <form onSubmit={formik.handleSubmit} className="space-y-4">
              <div>
                <label className="block mb-1.5 text-xs font-semibold text-text-secondary">
                  Batch Name
                </label>
                <input
                  type="text"
                  name="batchName"
                  placeholder="e.g. Full Stack 2026 Batch A"
                  value={formik.values.batchName}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className={`w-full px-3.5 py-2.5 bg-bg-input text-text-primary placeholder:text-text-muted border rounded-xl text-sm focus:outline-none ${
                    formik.touched.batchName && formik.errors.batchName
                      ? "border-status-danger"
                      : "border-border-primary focus:border-brand-primary focus:ring-1 focus:ring-brand-primary/20"
                  }`}
                />
                {formik.touched.batchName && formik.errors.batchName && (
                  <div className="text-status-danger text-xs mt-1">
                    {formik.errors.batchName}
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  className="px-4 py-2 border border-border-primary text-text-secondary rounded-xl hover:bg-bg-hover text-sm font-semibold transition cursor-pointer"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formik.isSubmitting}
                  className="px-5 py-2 bg-brand-primary hover:bg-brand-hover text-white rounded-xl text-sm font-semibold transition cursor-pointer shadow-xs"
                >
                  Create Batch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Batches;
