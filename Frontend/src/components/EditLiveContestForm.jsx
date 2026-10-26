import { useFormik } from "formik";
import { useState } from "react";
import * as Yup from "yup";
import { toast } from "react-toastify";
import { updateContestTime } from "../shared/networking/api/contestApi/updateContestTime";

const validationSchema = Yup.object({
    time: Yup.number()
        .required("Duration is required")
        .positive("Duration must be a positive number")
        .integer("Duration must be an integer"),
});

const EditLiveContestForm = ({ onClose, contestId, onLiveUpdateTime }) => {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const formik = useFormik({
        initialValues: {
            time: "",
        },
        validationSchema,
        validateOnChange: false,
        onSubmit: async (values, { resetForm }) => {
            setIsSubmitting(true);
            const res = await updateContestTime({
                contestId,
                minutes: values.time
            });
            if (res.error) {
                toast.error(res.error);
                return;
            }
            toast.success(res.message);
            resetForm();
            setIsSubmitting(false);
            onLiveUpdateTime(contestId, values.time);
            onClose();
        },
    });

    return (
        <div className="w-full text-text-primary relative">
            {/* Close Button */}
            <button
                onClick={onClose}
                className="absolute top-0 right-0 text-text-muted hover:text-text-primary p-1.5 rounded-lg hover:bg-bg-hover transition-colors text-xl font-bold cursor-pointer"
                aria-label="Close"
            >
                ✕
            </button>

            <h2 className="text-xl font-bold mb-5 text-center text-text-primary">
                Extend Live Contest Time
            </h2>

            <form className="space-y-4" onSubmit={formik.handleSubmit}>
                <div>
                    <label className="block text-xs font-semibold text-text-secondary mb-1">
                        Add Time (in minutes)
                    </label>
                    <input
                        {...formik.getFieldProps("time")}
                        type="number"
                        placeholder="e.g. 15"
                        className={`w-full px-3.5 py-2.5 bg-bg-input text-text-primary placeholder:text-text-muted border rounded-xl text-sm focus:outline-none ${
                            formik.errors.time
                                ? "border-status-danger"
                                : "border-border-primary focus:border-brand-primary focus:ring-1 focus:ring-brand-primary/20"
                        }`}
                    />
                    {formik.errors.time && (
                        <p className="text-status-danger text-xs mt-1">{formik.errors.time}</p>
                    )}
                </div>

                <div className="flex justify-end gap-3 pt-2">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 border border-border-primary text-text-secondary hover:bg-bg-hover rounded-xl text-sm font-semibold transition cursor-pointer"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="px-5 py-2 bg-brand-primary hover:bg-brand-hover text-white rounded-xl text-sm font-semibold transition cursor-pointer shadow-xs disabled:opacity-50"
                    >
                        {isSubmitting ? "Updating..." : "Add Time"}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default EditLiveContestForm;
