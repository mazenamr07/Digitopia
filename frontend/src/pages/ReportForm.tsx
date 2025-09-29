import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  FileText,
  MapPin,
  Calendar,
  Upload,
  AlertCircle,
  Shield,
} from "lucide-react";
import { reportsAPI } from "../services/api";

interface ReportFormData {
  crimeType: string;
  description: string;
  location: {
    address: string;
    city: string;
    state: string;
    zipCode?: string;
  };
  incidentDate: string;
  additionalInfo: {
    witnesses?: string;
    evidence?: string;
    suspectDescription?: string;
  };
  contactPreferences: {
    allowFollowUp?: boolean;
    preferredContactMethod?: string;
    contactInfo?: string;
  };
  attachments?: FileList;
}

const schema = yup.object({
  crimeType: yup.string().required("Please select a crime type"),
  description: yup
    .string()
    .min(10, "Description must be at least 10 characters")
    .max(5000, "Description must not exceed 5000 characters")
    .required("Description is required"),
  location: yup.object({
    address: yup
      .string()
      .min(5, "Address must be at least 5 characters")
      .max(500, "Address must not exceed 500 characters")
      .required("Address is required"),
    city: yup
      .string()
      .min(2, "City must be at least 2 characters")
      .max(100, "City must not exceed 100 characters")
      .required("City is required"),
    state: yup
      .string()
      .min(2, "State must be at least 2 characters")
      .max(100, "State must not exceed 100 characters")
      .required("State is required"),
    zipCode: yup.string().max(20, "ZIP code must not exceed 20 characters"),
  }),
  incidentDate: yup.string().required("Incident date is required"),
  additionalInfo: yup.object({
    witnesses: yup
      .string()
      .max(1000, "Witnesses info must not exceed 1000 characters"),
    evidence: yup
      .string()
      .max(1000, "Evidence info must not exceed 1000 characters"),
    suspectDescription: yup
      .string()
      .max(1000, "Suspect description must not exceed 1000 characters"),
  }),
  contactPreferences: yup
    .object({
      allowFollowUp: yup.boolean().optional(),
      preferredContactMethod: yup.string().optional(),
      contactInfo: yup
        .string()
        .max(200, "Contact info must not exceed 200 characters")
        .optional(),
    })
    .required(),
  attachments: yup.mixed<FileList>().optional(),
});

const crimeTypes = [
  { value: "theft", label: "Theft" },
  { value: "burglary", label: "Burglary" },
  { value: "robbery", label: "Robbery" },
  { value: "assault", label: "Assault" },
  { value: "vandalism", label: "Vandalism" },
  { value: "fraud", label: "Fraud" },
  { value: "cybercrime", label: "Cybercrime" },
  { value: "domestic_violence", label: "Domestic Violence" },
  { value: "drug_related", label: "Drug Related" },
  { value: "traffic_violation", label: "Traffic Violation" },
  { value: "public_disturbance", label: "Public Disturbance" },
  { value: "other", label: "Other" },
];

const ReportForm: React.FC = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [attachments, setAttachments] = useState<FileList | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = useForm<ReportFormData>({
    resolver: yupResolver<ReportFormData>(schema),
    defaultValues: {
      additionalInfo: {
        witnesses: "",
        evidence: "",
        suspectDescription: "",
      },
      contactPreferences: {
        allowFollowUp: false,
        preferredContactMethod: "none",
        contactInfo: "",
      },
    },
  });

  const allowFollowUp = watch("contactPreferences.allowFollowUp");

  const onSubmit = async (data: ReportFormData) => {
    setIsSubmitting(true);

    try {
      const formData = new FormData();

      // Add all form fields
      formData.append("crimeType", data.crimeType);
      formData.append("description", data.description);
      formData.append("location", JSON.stringify(data.location));
      formData.append("incidentDate", data.incidentDate);
      formData.append("additionalInfo", JSON.stringify(data.additionalInfo));
      formData.append(
        "contactPreferences",
        JSON.stringify(data.contactPreferences)
      );

      // Add attachments if any
      if (attachments) {
        Array.from(attachments).forEach((file) => {
          formData.append("attachments", file);
        });
      }

      const response = await reportsAPI.submit(formData);

      if (response.data.success) {
        toast.success("Report submitted successfully!");
        navigate(`/status/${response.data.reportId}`);
      } else {
        toast.error("Failed to submit report. Please try again.");
      }
    } catch (error: any) {
      console.error("Submission error:", error);
      toast.error(
        error.response?.data?.message ||
          "Failed to submit report. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setAttachments(e.target.files);
    }
  };

  return (
    <div
      className="min-h-screen py-8"
      style={{ backgroundColor: "var(--bg-app)" }}
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div
              className="p-3 rounded-full"
              style={{ backgroundColor: "#12122b" }}
            >
              <FileText className="h-8 w-8 text-blue-400" />
            </div>
          </div>
          <h1 className="text-3xl font-bold mb-2">Anonymous Crime Report</h1>
          <p className="text-lg text-[var(--text-secondary)]">
            Help make your community safer by reporting crimes anonymously
          </p>
        </div>

        {/* Privacy Notice */}
        <div
          className="rounded-lg p-4 mb-8"
          style={{ backgroundColor: "#3a3b3e" }}
        >
          <div className="flex items-start">
            <Shield className="h-5 w-5 text-blue-400 mt-0.5 mr-3 flex-shrink-0" />
            <div>
              <h3 className="text-sm font-medium mb-1">
                Your Privacy is Protected
              </h3>
              <p className="text-sm text-[var(--text-secondary)]">
                This form is completely anonymous. No personal information is
                required or stored. Your report will be assigned a unique ID for
                tracking purposes only.
              </p>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="card-dark">
          <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
            {/* Crime Type */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Crime Type *
              </label>
              <select
                {...register("crimeType")}
                className="w-full px-3 py-2 rounded-md bg-[#2a2a2d] outline-none"
              >
                <option value="">Select a crime type</option>
                {crimeTypes.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
              {errors.crimeType && (
                <p className="mt-1 text-sm text-red-400">
                  {errors.crimeType.message}
                </p>
              )}
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Description *
              </label>
              <textarea
                {...register("description")}
                rows={6}
                className="w-full px-3 py-2 rounded-md bg-[#2a2a2d] outline-none resize-y"
                placeholder="Please provide a detailed description of the incident..."
              />
              {errors.description && (
                <p className="mt-1 text-sm text-red-400">
                  {errors.description.message}
                </p>
              )}
            </div>

            {/* Location */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium flex items-center">
                <MapPin className="h-5 w-5 mr-2 text-[var(--text-secondary)]" />
                Location Information
              </h3>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Address *
                </label>
                <input
                  {...register("location.address")}
                  type="text"
                  className="w-full px-3 py-2 rounded-md bg-[#2a2a2d] outline-none"
                  placeholder="Street address where the incident occurred"
                />
                {errors.location?.address && (
                  <p className="mt-1 text-sm text-red-400">
                    {errors.location.address.message}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    City *
                  </label>
                  <input
                    {...register("location.city")}
                    type="text"
                    className="w-full px-3 py-2 rounded-md bg-[#2a2a2d] outline-none"
                    placeholder="City"
                  />
                  {errors.location?.city && (
                    <p className="mt-1 text-sm text-red-400">
                      {errors.location.city.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    State *
                  </label>
                  <input
                    {...register("location.state")}
                    type="text"
                    className="w-full px-3 py-2 rounded-md bg-[#2a2a2d] outline-none"
                    placeholder="State"
                  />
                  {errors.location?.state && (
                    <p className="mt-1 text-sm text-red-400">
                      {errors.location.state.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    ZIP Code
                  </label>
                  <input
                    {...register("location.zipCode")}
                    type="text"
                    className="w-full px-3 py-2 rounded-md bg-[#2a2a2d] outline-none"
                    placeholder="ZIP Code"
                  />
                  {errors.location?.zipCode && (
                    <p className="mt-1 text-sm text-red-400">
                      {errors.location.zipCode.message}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Incident Date */}
            <div>
              <label className="text-sm font-medium mb-2 flex items-center">
                <Calendar className="h-4 w-4 mr-2 text-[var(--text-secondary)]" />
                Incident Date and Time *
              </label>
              <input
                {...register("incidentDate")}
                type="datetime-local"
                className="w-full px-3 py-2 rounded-md bg-[#2a2a2d] outline-none"
              />
              {errors.incidentDate && (
                <p className="mt-1 text-sm text-red-400">
                  {errors.incidentDate.message}
                </p>
              )}
            </div>

            {/* Additional Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Additional Information</h3>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Witnesses (Optional)
                </label>
                <textarea
                  {...register("additionalInfo.witnesses")}
                  rows={3}
                  className="w-full px-3 py-2 rounded-md bg-[#2a2a2d] outline-none resize-y"
                  placeholder="Any witnesses to the incident..."
                />
                {errors.additionalInfo?.witnesses && (
                  <p className="mt-1 text-sm text-red-400">
                    {errors.additionalInfo.witnesses.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Evidence (Optional)
                </label>
                <textarea
                  {...register("additionalInfo.evidence")}
                  rows={3}
                  className="w-full px-3 py-2 rounded-md bg-[#2a2a2d] outline-none resize-y"
                  placeholder="Any evidence or additional details..."
                />
                {errors.additionalInfo?.evidence && (
                  <p className="mt-1 text-sm text-red-400">
                    {errors.additionalInfo.evidence.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Suspect Description (Optional)
                </label>
                <textarea
                  {...register("additionalInfo.suspectDescription")}
                  rows={3}
                  className="w-full px-3 py-2 rounded-md bg-[#2a2a2d] outline-none resize-y"
                  placeholder="Description of any suspects..."
                />
                {errors.additionalInfo?.suspectDescription && (
                  <p className="mt-1 text-sm text-red-400">
                    {errors.additionalInfo.suspectDescription.message}
                  </p>
                )}
              </div>
            </div>

            {/* File Attachments */}
            <div>
              <label className="text-sm font-medium mb-2 flex items-center">
                <Upload className="h-4 w-4 mr-2 text-[var(--text-secondary)]" />
                Attachments (Optional)
              </label>
              <input
                type="file"
                multiple
                accept="image/*,.pdf,.doc,.docx,.txt"
                onChange={handleFileChange}
                className="block w-full text-sm text-[var(--text-secondary)] file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-[#2a2a2d] file:text-white hover:file:bg-[#3a3b3e]"
              />
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                You can upload up to 5 files (images, PDFs, documents). Maximum
                10MB per file.
              </p>
            </div>

            {/* Contact Preferences */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">
                Contact Preferences (Optional)
              </h3>

              <div className="flex items-center">
                <input
                  {...register("contactPreferences.allowFollowUp")}
                  type="checkbox"
                  className="h-4 w-4 text-blue-400 focus:ring-blue-500 border-[#2a2a2d] rounded"
                />
                <label className="ml-2 text-sm text-[var(--text-secondary)]">
                  Allow follow-up contact regarding this report
                </label>
              </div>

              {allowFollowUp && (
                <div className="space-y-4 pl-6">
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Preferred Contact Method
                    </label>
                    <select
                      {...register("contactPreferences.preferredContactMethod")}
                      className="w-full px-3 py-2 rounded-md bg-[#2a2a2d] outline-none"
                    >
                      <option value="email">Email</option>
                      <option value="phone">Phone</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Contact Information
                    </label>
                    <input
                      {...register("contactPreferences.contactInfo")}
                      type="text"
                      className="w-full px-3 py-2 rounded-md bg-[#2a2a2d] outline-none"
                      placeholder="Your email or phone number"
                    />
                    {errors.contactPreferences?.contactInfo && (
                      <p className="mt-1 text-sm text-red-400">
                        {errors.contactPreferences.contactInfo.message}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Submit Button */}
            <div className="flex justify-end space-x-4 pt-6 border-t border-[#2a2a2d]">
              <button
                type="button"
                onClick={() => navigate("/")}
                className="bg-[#2a2a2d] text-white font-medium py-2 px-4 rounded-md"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="accent-pill px-5 py-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-black mr-2"></div>
                    Submitting...
                  </div>
                ) : (
                  "Submit Report"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ReportForm;
