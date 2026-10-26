import React from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2 } from 'lucide-react';

const validationSchema = Yup.object().shape({
    title: Yup.string().required('Title is required'),
    statement: Yup.string().required('Statement is required'),
    inputFormat: Yup.string().required('Input format is required'),
    outputFormat: Yup.string().required('Output format is required'),
    sampleInput: Yup.string().required('Sample input is required'),
    sampleOutput: Yup.string().required('Sample output is required'),
    tags: Yup.string().required('Tags are required'),
    difficulty: Yup.string().oneOf(['Easy', 'Medium', 'Hard']).required('Difficulty is required'),
    testCases: Yup.array().of(
        Yup.object().shape({
            input: Yup.string().required('Input is required'),
            output: Yup.string().required('Output is required'),
            marks: Yup.number()
                .typeError("Marks must be a number")
                .required("Marks are required"),
            hidden: Yup.boolean().required('Visibility is required'),
        })
    ).min(1, 'At least one test case is required'),
});

const initialValues = {
    title: '',
    statement: '',
    inputFormat: '',
    outputFormat: '',
    sampleInput: '',
    sampleOutput: '',
    tags: '',
    difficulty: 'Easy',
    testCases: [{ input: '', output: '', marks: 1, hidden: false }],
};

const AddQuestionForm = ({ onSubmit, onClose }) => {
    const navigate = useNavigate();
    const formik = useFormik({
        initialValues,
        validationSchema,
        validateOnChange: false,
        onSubmit: (values, { resetForm }) => {
            const formatted = {
                ...values,
                tags: values.tags
                    .split(',')
                    .map(tag => tag.trim())
                    .filter(tag => tag.length > 0)
            };
            if (onSubmit) {
                onSubmit(formatted);
            } else {
                toast.error('Internal Server Error!');
                onClose();
            }
            resetForm();
        },
    });

    const handleAddTestCase = () => {
        formik.setFieldValue('testCases', [...formik.values.testCases, { input: '', output: '', marks: 1, hidden: false }]);
    };

    const handleRemoveTestCase = (index) => {
        if (formik.values.testCases.length > 1) {
            const updated = [...formik.values.testCases];
            updated.splice(index, 1);
            formik.setFieldValue('testCases', updated);
        }
    };

    return (
        <div className="w-full text-text-primary">
            <h2 className="text-2xl font-bold mb-6 text-center text-text-primary">
                Add New Question
            </h2>

            <form onSubmit={formik.handleSubmit} className="space-y-5">
                {/* Title */}
                <div>
                    <label className="block text-sm font-semibold text-text-secondary mb-1">Title</label>
                    <input
                        {...formik.getFieldProps("title")}
                        placeholder="Enter question title"
                        className="w-full p-3 bg-bg-input text-text-primary border border-border-primary rounded-xl focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary/20 text-sm"
                    />
                    {formik.touched.title && formik.errors.title && (
                        <div className="text-status-danger text-xs mt-1">{formik.errors.title}</div>
                    )}
                </div>

                {/* Statement */}
                <div>
                    <label className="block text-sm font-semibold text-text-secondary mb-1">Problem Statement</label>
                    <textarea
                        {...formik.getFieldProps("statement")}
                        rows={4}
                        placeholder="Describe the problem statement"
                        className="w-full p-3 bg-bg-input text-text-primary border border-border-primary rounded-xl focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary/20 text-sm font-sans"
                    />
                    {formik.touched.statement && formik.errors.statement && (
                        <div className="text-status-danger text-xs mt-1">
                            {formik.errors.statement}
                        </div>
                    )}
                </div>

                {/* Input/Output Format */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-semibold text-text-secondary mb-1">Input Format</label>
                        <textarea
                            {...formik.getFieldProps("inputFormat")}
                            rows={3}
                            placeholder="Describe input format"
                            className="w-full p-3 bg-bg-input text-text-primary border border-border-primary rounded-xl focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary/20 text-sm"
                        />
                        {formik.touched.inputFormat && formik.errors.inputFormat && (
                            <div className="text-status-danger text-xs mt-1">
                                {formik.errors.inputFormat}
                            </div>
                        )}
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-text-secondary mb-1">Output Format</label>
                        <textarea
                            {...formik.getFieldProps("outputFormat")}
                            rows={3}
                            placeholder="Describe output format"
                            className="w-full p-3 bg-bg-input text-text-primary border border-border-primary rounded-xl focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary/20 text-sm"
                        />
                        {formik.touched.outputFormat && formik.errors.outputFormat && (
                            <div className="text-status-danger text-xs mt-1">
                                {formik.errors.outputFormat}
                            </div>
                        )}
                    </div>
                </div>

                {/* Sample Input/Output */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-semibold text-text-secondary mb-1">Sample Input</label>
                        <textarea
                            {...formik.getFieldProps("sampleInput")}
                            rows={3}
                            placeholder="Provide sample input"
                            className="w-full p-3 bg-bg-input text-text-primary font-mono border border-border-primary rounded-xl focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary/20 text-sm"
                        />
                        {formik.touched.sampleInput && formik.errors.sampleInput && (
                            <div className="text-status-danger text-xs mt-1">
                                {formik.errors.sampleInput}
                            </div>
                        )}
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-text-secondary mb-1">Sample Output</label>
                        <textarea
                            {...formik.getFieldProps("sampleOutput")}
                            rows={3}
                            placeholder="Provide sample output"
                            className="w-full p-3 bg-bg-input text-text-primary font-mono border border-border-primary rounded-xl focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary/20 text-sm"
                        />
                        {formik.touched.sampleOutput && formik.errors.sampleOutput && (
                            <div className="text-status-danger text-xs mt-1">
                                {formik.errors.sampleOutput}
                            </div>
                        )}
                    </div>
                </div>

                {/* Tags & Difficulty */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-semibold text-text-secondary mb-1">Tags (comma-separated)</label>
                        <input
                            {...formik.getFieldProps("tags")}
                            placeholder="e.g. arrays, dp, strings"
                            className="w-full p-3 bg-bg-input text-text-primary border border-border-primary rounded-xl focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary/20 text-sm"
                        />
                        {formik.touched.tags && formik.errors.tags && (
                            <div className="text-status-danger text-xs mt-1">
                                {formik.errors.tags}
                            </div>
                        )}
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-text-secondary mb-1">Difficulty</label>
                        <select
                            {...formik.getFieldProps("difficulty")}
                            className="w-full p-3 bg-bg-input text-text-primary border border-border-primary rounded-xl focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary/20 text-sm"
                        >
                            <option value="Easy">Easy</option>
                            <option value="Medium">Medium</option>
                            <option value="Hard">Hard</option>
                        </select>
                        {formik.touched.difficulty && formik.errors.difficulty && (
                            <div className="text-status-danger text-xs mt-1">
                                {formik.errors.difficulty}
                            </div>
                        )}
                    </div>
                </div>

                {/* Test Cases */}
                <div>
                    <div className="flex justify-between items-center mb-2">
                        <label className="text-sm font-semibold text-text-secondary">Test Cases</label>
                        <button
                            type="button"
                            onClick={handleAddTestCase}
                            className="flex items-center gap-1 text-xs font-semibold text-brand-primary hover:text-brand-hover"
                        >
                            <Plus size={14} /> Add Test Case
                        </button>
                    </div>

                    <div className="space-y-3">
                        {formik.values.testCases.map((tc, index) => (
                            <div
                                key={index}
                                className="bg-bg-tertiary/50 border border-border-primary p-4 rounded-xl space-y-3"
                            >
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                    <div>
                                        <label className="block text-xs font-medium text-text-muted mb-1">Input</label>
                                        <textarea
                                            name={`testCases.${index}.input`}
                                            value={tc.input}
                                            onChange={formik.handleChange}
                                            onBlur={formik.handleBlur}
                                            placeholder="Input"
                                            rows={2}
                                            className="w-full p-2 bg-bg-input text-text-primary border border-border-primary rounded-lg text-xs font-mono"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-text-muted mb-1">Expected Output</label>
                                        <textarea
                                            name={`testCases.${index}.output`}
                                            value={tc.output}
                                            onChange={formik.handleChange}
                                            onBlur={formik.handleBlur}
                                            placeholder="Expected Output"
                                            rows={2}
                                            className="w-full p-2 bg-bg-input text-text-primary border border-border-primary rounded-lg text-xs font-mono"
                                        />
                                    </div>
                                    <div className="flex flex-col justify-between">
                                        <div>
                                            <label className="block text-xs font-medium text-text-muted mb-1">Marks</label>
                                            <input
                                                type="number"
                                                name={`testCases.${index}.marks`}
                                                value={tc.marks}
                                                onChange={formik.handleChange}
                                                onBlur={formik.handleBlur}
                                                placeholder="Marks"
                                                className="w-full p-2 bg-bg-input text-text-primary border border-border-primary rounded-lg text-xs"
                                            />
                                        </div>
                                        <div className="flex items-center justify-between mt-2">
                                            <label className="flex items-center gap-2 text-xs font-medium text-text-secondary cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    name={`testCases.${index}.hidden`}
                                                    checked={tc.hidden}
                                                    onChange={(e) =>
                                                        formik.setFieldValue(
                                                            `testCases.${index}.hidden`,
                                                            e.target.checked
                                                        )
                                                    }
                                                    className="rounded border-border-primary text-brand-primary"
                                                />
                                                <span>Hidden Case</span>
                                            </label>

                                            {formik.values.testCases.length > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveTestCase(index)}
                                                    className="text-status-danger hover:opacity-80 text-xs flex items-center gap-1 cursor-pointer"
                                                >
                                                    <Trash2 size={13} /> Remove
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Submit Button */}
                <div className="text-right pt-4 border-t border-border-primary">
                    <button
                        type="submit"
                        className="bg-brand-primary hover:bg-brand-hover text-white font-semibold px-6 py-2.5 rounded-xl shadow-sm hover:shadow transition-all cursor-pointer text-sm"
                    >
                        Submit Question
                    </button>
                </div>
            </form>
        </div>
    );
};

export default AddQuestionForm;
