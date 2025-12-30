import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  User,
  Phone,
  CreditCard,
  Upload,
  CheckCircle,
  XCircle,
  ArrowLeft,
  ArrowRight,
  Users,
  Calendar,
} from "lucide-react";
import {
  validateAadhaar,
  validatePhone,
  formatAadhaar,
  validateFile,
} from "../utils/validation";
import { createBooking } from "../services/api";

const Registration = ({ onComplete, onBack }) => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    bookingType: "single",
    selectedDays: [],
    name: "",
    phone: "",
    aadhaar: "",
    idProof: null,
    groupMembers: [
      { name: "", phone: "", aadhaar: "" },
      { name: "", phone: "", aadhaar: "" },
      { name: "", phone: "", aadhaar: "" },
      { name: "", phone: "", aadhaar: "" },
    ],
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [aadhaarValidations, setAadhaarValidations] = useState({
    lead: null,
    members: [null, null, null, null],
  });

  // Pricing structure
  const pricing = {
    day1: { single: 150, group: 600 },
    day2: { single: 200, group: 800 },
  };

  const calculateTotal = () => {
    let total = 0;
    formData.selectedDays.forEach((day) => {
      total += pricing[day][formData.bookingType];
    });
    return total;
  };

  const validateStep = (currentStep) => {
    const newErrors = {};

    if (currentStep === 1) {
      if (!formData.bookingType) {
        newErrors.bookingType = "Please select booking type";
      }
    }

    if (currentStep === 2) {
      if (formData.selectedDays.length === 0) {
        newErrors.selectedDays = "Please select at least one day";
      }
    }

    if (currentStep === 3) {
      if (!formData.name.trim()) {
        newErrors.name = "Name is required";
      } else if (formData.name.trim().length < 3) {
        newErrors.name = "Name must be at least 3 characters";
      }

      if (!formData.phone) {
        newErrors.phone = "Phone number is required";
      } else if (!validatePhone(formData.phone)) {
        newErrors.phone = "Invalid Indian mobile number";
      }

      const validation = validateAadhaar(formData.aadhaar);
      if (!validation.valid) {
        newErrors.aadhaar = validation.message;
      }
    }

    if (currentStep === 4 && formData.bookingType === "group") {
      formData.groupMembers.forEach((member, index) => {
        if (!member.name.trim()) {
          newErrors[`member${index}Name`] = `Member ${
            index + 2
          } name is required`;
        }
        if (!member.phone || !validatePhone(member.phone)) {
          newErrors[`member${index}Phone`] = `Member ${
            index + 2
          } phone is invalid`;
        }
        const validation = validateAadhaar(member.aadhaar);
        if (!validation.valid) {
          newErrors[`member${index}Aadhaar`] = `Member ${index + 2}: ${
            validation.message
          }`;
        }
      });
    }

    if (currentStep === 5) {
      if (!formData.idProof) {
        newErrors.idProof = "ID proof upload is required before payment";
      } else {
        const fileValidation = validateFile(formData.idProof);
        if (!fileValidation.valid) {
          newErrors.idProof = fileValidation.message;
        }
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      // Skip group members step if booking type is single
      if (step === 3 && formData.bookingType === "single") {
        setStep(5);
      } else {
        setStep(step + 1);
      }
    }
  };

  const handleBack = () => {
    if (step > 1) {
      // Skip group members step when going back if single booking
      if (step === 5 && formData.bookingType === "single") {
        setStep(3);
      } else {
        setStep(step - 1);
      }
      setErrors({});
    }
  };

  const handleSubmit = async () => {
    if (!validateStep(5)) return;

    setLoading(true);
    setErrors({});

    try {
      const data = new FormData();
      data.append("bookingType", formData.bookingType);
      data.append("selectedDays", JSON.stringify(formData.selectedDays));
      data.append("name", formData.name.trim());
      data.append("phone", formData.phone);
      data.append("aadhaarLast4", formData.aadhaar.slice(-4));
      data.append("aadhaarFull", formData.aadhaar);

      console.log("📤 Submitting booking:", {
        bookingType: formData.bookingType,
        selectedDays: formData.selectedDays,
        name: formData.name,
        phone: formData.phone,
      });

      if (formData.bookingType === "group") {
        const members = formData.groupMembers.map((m) => ({
          name: m.name.trim(),
          phone: m.phone,
          aadhaarLast4: m.aadhaar.slice(-4),
          aadhaarFull: m.aadhaar,
        }));
        console.log("👥 Group members:", members);
        data.append("groupMembers", JSON.stringify(members));
      }

      if (formData.idProof) {
        data.append("idProof", formData.idProof);
      }

      const result = await createBooking(data);
      console.log("✅ Booking result:", result);

      if (result.success) {
        // Pass booking data and navigate to payment
        onComplete(result.booking);
        navigate("/payment");
      } else {
        setErrors({ submit: result.message || "Registration failed" });
      }
    } catch (error) {
      console.error("❌ Registration error:", error);
      setErrors({
        submit: error.message || "Registration failed. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAadhaarChange = (value, type, index = null) => {
    const cleaned = value.replace(/\D/g, "").slice(0, 12);

    if (type === "lead") {
      setFormData({ ...formData, aadhaar: cleaned });

      if (cleaned.length === 12) {
        const validation = validateAadhaar(cleaned);
        setAadhaarValidations({ ...aadhaarValidations, lead: validation });
      } else {
        setAadhaarValidations({ ...aadhaarValidations, lead: null });
      }
    } else if (type === "member") {
      const newMembers = [...formData.groupMembers];
      newMembers[index].aadhaar = cleaned;
      setFormData({ ...formData, groupMembers: newMembers });

      if (cleaned.length === 12) {
        const validation = validateAadhaar(cleaned);
        const newValidations = [...aadhaarValidations.members];
        newValidations[index] = validation;
        setAadhaarValidations({
          ...aadhaarValidations,
          members: newValidations,
        });
      } else {
        const newValidations = [...aadhaarValidations.members];
        newValidations[index] = null;
        setAadhaarValidations({
          ...aadhaarValidations,
          members: newValidations,
        });
      }
    }
  };

  const handleMemberChange = (index, field, value) => {
    const newMembers = [...formData.groupMembers];
    if (field === "phone") {
      newMembers[index][field] = value.replace(/\D/g, "").slice(0, 10);
    } else {
      newMembers[index][field] = value;
    }
    setFormData({ ...formData, groupMembers: newMembers });
  };

  const toggleDay = (day) => {
    const newDays = formData.selectedDays.includes(day)
      ? formData.selectedDays.filter((d) => d !== day)
      : [...formData.selectedDays, day];
    setFormData({ ...formData, selectedDays: newDays });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const validation = validateFile(file);
      if (validation.valid) {
        setFormData({ ...formData, idProof: file });
        setErrors({ ...errors, idProof: null });
      } else {
        setErrors({ ...errors, idProof: validation.message });
        e.target.value = "";
      }
    }
  };

  const totalSteps = formData.bookingType === "group" ? 5 : 4;
  const currentDisplayStep =
    step === 5 && formData.bookingType === "single" ? 4 : step;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center p-3 md:p-4">
      <div className="bg-white rounded-2xl md:rounded-3xl shadow-2xl max-w-2xl w-full p-5 md:p-8 animate-fade-in max-h-[95vh] overflow-y-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full mb-4">
            <User className="text-white" size={32} />
          </div>
          <h1 className="text-3xl font-bold text-gray-800">
            Event Registration
          </h1>
          <p className="text-gray-600 mt-2">
            Step {currentDisplayStep} of {totalSteps}
          </p>
        </div>
        {/* Progress Bar */}
        <div className="flex justify-between mb-8">
          {[...Array(totalSteps)].map((_, i) => (
            <div
              key={i}
              className={`h-2 flex-1 rounded-full mx-1 transition-all duration-300 ${
                i < currentDisplayStep
                  ? "bg-gradient-to-r from-indigo-500 to-purple-600"
                  : "bg-gray-200"
              }`}
            />
          ))}
        </div>
        {/* Step 1: Booking Type */}
        {step === 1 && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-gray-800 text-center">
              Select Booking Type
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Single Pass */}
              <button
                onClick={() =>
                  setFormData({ ...formData, bookingType: "single" })
                }
                className={`p-6 border-3 rounded-2xl transition-all ${
                  formData.bookingType === "single"
                    ? "border-indigo-500 bg-indigo-50 shadow-lg scale-105"
                    : "border-gray-200 hover:border-indigo-300"
                }`}
              >
                <User
                  className={`mx-auto mb-3 ${
                    formData.bookingType === "single"
                      ? "text-indigo-600"
                      : "text-gray-400"
                  }`}
                  size={40}
                />
                <h3 className="font-bold text-lg text-gray-800 mb-2">
                  Single Pass
                </h3>
                <p className="text-sm text-gray-600 mb-3">For 1 person</p>
                <div className="space-y-1 text-sm">
                  <p className="text-gray-700">
                    Day 1: <span className="font-semibold">₹150</span>
                  </p>
                  <p className="text-gray-700">
                    Day 2: <span className="font-semibold">₹200</span>
                  </p>
                  <p className="text-gray-700">
                    Both Days:{" "}
                    <span className="font-semibold text-green-600">₹350</span>
                  </p>
                </div>
              </button>

              {/* Group Pass */}
              <button
                onClick={() =>
                  setFormData({ ...formData, bookingType: "group" })
                }
                className={`p-6 border-3 rounded-2xl transition-all ${
                  formData.bookingType === "group"
                    ? "border-purple-500 bg-purple-50 shadow-lg scale-105"
                    : "border-gray-200 hover:border-purple-300"
                }`}
              >
                <Users
                  className={`mx-auto mb-3 ${
                    formData.bookingType === "group"
                      ? "text-purple-600"
                      : "text-gray-400"
                  }`}
                  size={40}
                />
                <h3 className="font-bold text-lg text-gray-800 mb-2">
                  Group Pass
                </h3>
                <p className="text-sm text-gray-600 mb-3">For 5 people</p>
                <div className="space-y-1 text-sm">
                  <p className="text-gray-700">
                    Day 1: <span className="font-semibold">₹600</span>
                  </p>
                  <p className="text-gray-700">
                    Day 2: <span className="font-semibold">₹800</span>
                  </p>
                  <p className="text-gray-700">
                    Both Days:{" "}
                    <span className="font-semibold text-green-600">₹1400</span>
                  </p>
                </div>
                <div className="mt-3 px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-semibold">
                  Save ₹
                  {formData.bookingType === "group" &&
                  formData.selectedDays.length === 2
                    ? "350"
                    : "150-200"}{" "}
                  per person!
                </div>
              </button>
            </div>

            {errors.bookingType && (
              <p className="text-red-500 text-sm flex items-center gap-2 justify-center">
                <XCircle size={16} />
                {errors.bookingType}
              </p>
            )}
          </div>
        )}
        {/* Step 2: Day Selection */}
        {step === 2 && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-gray-800 text-center">
              Select Days
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Day 1 */}
              <button
                onClick={() => toggleDay("day1")}
                className={`p-6 border-3 rounded-2xl transition-all ${
                  formData.selectedDays.includes("day1")
                    ? "border-blue-500 bg-blue-50 shadow-lg"
                    : "border-gray-200 hover:border-blue-300"
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <Calendar
                    className={
                      formData.selectedDays.includes("day1")
                        ? "text-blue-600"
                        : "text-gray-400"
                    }
                    size={32}
                  />
                  {formData.selectedDays.includes("day1") && (
                    <CheckCircle className="text-blue-600" size={24} />
                  )}
                </div>
                <h3 className="font-bold text-lg text-gray-800 mb-2">Day 1</h3>
                <p className="text-sm text-gray-600 mb-3">December 29, 2025</p>
                <p className="text-2xl font-bold text-blue-600">
                  ₹{pricing.day1[formData.bookingType]}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {formData.bookingType === "group"
                    ? "For 5 people"
                    : "Per person"}
                </p>
              </button>

              {/* Day 2 */}
              <button
                onClick={() => toggleDay("day2")}
                className={`p-6 border-3 rounded-2xl transition-all ${
                  formData.selectedDays.includes("day2")
                    ? "border-green-500 bg-green-50 shadow-lg"
                    : "border-gray-200 hover:border-green-300"
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <Calendar
                    className={
                      formData.selectedDays.includes("day2")
                        ? "text-green-600"
                        : "text-gray-400"
                    }
                    size={32}
                  />
                  {formData.selectedDays.includes("day2") && (
                    <CheckCircle className="text-green-600" size={24} />
                  )}
                </div>
                <h3 className="font-bold text-lg text-gray-800 mb-2">Day 2</h3>
                <p className="text-sm text-gray-600 mb-3">December 30, 2025</p>
                <p className="text-2xl font-bold text-green-600">
                  ₹{pricing.day2[formData.bookingType]}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {formData.bookingType === "group"
                    ? "For 5 people"
                    : "Per person"}
                </p>
              </button>
            </div>

            {/* Both Days Option */}
            {formData.selectedDays.length === 2 && (
              <div className="bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-purple-200 rounded-2xl p-6 text-center">
                <CheckCircle
                  className="text-purple-600 mx-auto mb-3"
                  size={32}
                />
                <h3 className="font-bold text-lg text-gray-800 mb-2">
                  Both Days Selected! 🎉
                </h3>
                <p className="text-3xl font-bold text-purple-600 mb-2">
                  ₹{calculateTotal()}
                </p>
                <p className="text-sm text-gray-600">
                  {formData.bookingType === "group"
                    ? "For 5 people"
                    : "Per person"}
                </p>
              </div>
            )}

            {errors.selectedDays && (
              <p className="text-red-500 text-sm flex items-center gap-2 justify-center">
                <XCircle size={16} />
                {errors.selectedDays}
              </p>
            )}

            {formData.selectedDays.length > 0 && (
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                <p className="text-sm text-blue-800 text-center">
                  <strong>Total Amount:</strong> ₹{calculateTotal()}
                  {formData.bookingType === "group" &&
                    ` (₹${(calculateTotal() / 5).toFixed(0)} per person)`}
                </p>
              </div>
            )}
          </div>
        )}
        {/* Step 3: Lead Person Details */}
        {step === 3 && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-gray-800">
              {formData.bookingType === "group"
                ? "Lead Person Details"
                : "Your Details"}
            </h2>

            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Full Name
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                placeholder="Enter full name"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-indigo-500 focus:outline-none transition"
              />
              {errors.name && (
                <p className="text-red-500 text-sm mt-1">{errors.name}</p>
              )}
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Mobile Number
              </label>
              <div className="flex items-center border-2 border-gray-200 rounded-xl focus-within:border-indigo-500 transition">
                <Phone className="ml-4 text-gray-400" size={20} />
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      phone: e.target.value.replace(/\D/g, "").slice(0, 10),
                    })
                  }
                  placeholder="10-digit mobile number"
                  className="w-full px-4 py-3 focus:outline-none"
                />
              </div>
              {errors.phone && (
                <p className="text-red-500 text-sm mt-1">{errors.phone}</p>
              )}
            </div>

            {/* Aadhaar */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Aadhaar Number
              </label>
              <input
                type="text"
                value={formatAadhaar(formData.aadhaar)}
                onChange={(e) => handleAadhaarChange(e.target.value, "lead")}
                placeholder="XXXX XXXX XXXX"
                maxLength={14}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-indigo-500 focus:outline-none transition font-mono"
              />
              {aadhaarValidations.lead && (
                <div
                  className={`flex items-center gap-2 p-3 rounded-lg mt-2 ${
                    aadhaarValidations.lead.valid
                      ? "bg-green-50 text-green-700"
                      : "bg-red-50 text-red-700"
                  }`}
                >
                  {aadhaarValidations.lead.valid ? (
                    <CheckCircle size={20} />
                  ) : (
                    <XCircle size={20} />
                  )}
                  <span className="text-sm">
                    {aadhaarValidations.lead.message}
                  </span>
                </div>
              )}
              {errors.aadhaar && (
                <p className="text-red-500 text-sm mt-1">{errors.aadhaar}</p>
              )}
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <p className="text-xs text-blue-800">
                <strong>Privacy:</strong> Only last 4 digits will be stored.
                Full number used for validation only.
              </p>
            </div>
          </div>
        )}
        {/* Step 4: Group Members (Only for Group Booking) */}
        {step === 4 && formData.bookingType === "group" && (
          <div className="space-y-6 max-h-[500px] overflow-y-auto pr-2">
            <h2 className="text-xl font-semibold text-gray-800 sticky top-0 bg-white pb-4">
              Add 4 More Members
            </h2>

            {formData.groupMembers.map((member, index) => (
              <div key={index} className="bg-gray-50 rounded-xl p-4 space-y-3">
                <h3 className="font-semibold text-gray-700 flex items-center gap-2">
                  <User size={18} />
                  Member {index + 2}
                </h3>

                <input
                  type="text"
                  value={member.name}
                  onChange={(e) =>
                    handleMemberChange(index, "name", e.target.value)
                  }
                  placeholder="Full Name"
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none transition"
                />
                {errors[`member${index}Name`] && (
                  <p className="text-red-500 text-xs">
                    {errors[`member${index}Name`]}
                  </p>
                )}

                <input
                  type="tel"
                  value={member.phone}
                  onChange={(e) =>
                    handleMemberChange(index, "phone", e.target.value)
                  }
                  placeholder="Mobile Number"
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none transition"
                />
                {errors[`member${index}Phone`] && (
                  <p className="text-red-500 text-xs">
                    {errors[`member${index}Phone`]}
                  </p>
                )}

                <input
                  type="text"
                  value={formatAadhaar(member.aadhaar)}
                  onChange={(e) =>
                    handleAadhaarChange(e.target.value, "member", index)
                  }
                  placeholder="Aadhaar Number"
                  maxLength={14}
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none transition font-mono"
                />
                {aadhaarValidations.members[index] && (
                  <div
                    className={`flex items-center gap-2 p-2 rounded-lg text-xs ${
                      aadhaarValidations.members[index].valid
                        ? "bg-green-50 text-green-700"
                        : "bg-red-50 text-red-700"
                    }`}
                  >
                    {aadhaarValidations.members[index].valid ? (
                      <CheckCircle size={16} />
                    ) : (
                      <XCircle size={16} />
                    )}
                    <span>{aadhaarValidations.members[index].message}</span>
                  </div>
                )}
                {errors[`member${index}Aadhaar`] && (
                  <p className="text-red-500 text-xs">
                    {errors[`member${index}Aadhaar`]}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
        {/* Step 5: ID Proof Upload */}
        {step === 5 && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-gray-800">
              Upload ID Proof <span className="text-red-500">(Required)</span>
            </h2>

            <label className="border-2 border-dashed border-gray-300 rounded-xl p-8 flex flex-col items-center cursor-pointer hover:border-indigo-500 transition group">
              <Upload
                className="text-gray-400 mb-2 group-hover:text-indigo-500 transition"
                size={40}
              />
              <span className="text-sm text-gray-600 font-medium">
                Click to upload
              </span>
              <span className="text-xs text-gray-400 mt-1">
                Aadhaar/PAN/DL (PDF/Image, Max 5MB)
              </span>
              <input
                type="file"
                onChange={handleFileChange}
                accept="image/jpeg,image/jpg,image/png,application/pdf"
                className="hidden"
              />
            </label>

            {formData.idProof && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-3 flex items-center gap-2">
                <CheckCircle size={20} className="text-green-600" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-green-800">
                    {formData.idProof.name}
                  </p>
                  <p className="text-xs text-green-600">
                    {(formData.idProof.size / 1024).toFixed(2)} KB
                  </p>
                </div>
                <button
                  onClick={() => setFormData({ ...formData, idProof: null })}
                  className="text-red-500 hover:text-red-700"
                >
                  <XCircle size={20} />
                </button>
              </div>
            )}

            {errors.idProof && (
              <p className="text-red-500 text-sm flex items-center gap-2">
                <XCircle size={16} />
                {errors.idProof}
              </p>
            )}

            {/* Summary */}
            <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border-2 border-indigo-200 rounded-xl p-6">
              <h3 className="font-bold text-gray-800 mb-4">Booking Summary</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Type:</span>
                  <span className="font-semibold text-gray-800 capitalize">
                    {formData.bookingType}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">People:</span>
                  <span className="font-semibold text-gray-800">
                    {formData.bookingType === "group" ? "5" : "1"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Days:</span>
                  <span className="font-semibold text-gray-800">
                    {formData.selectedDays
                      .map((d) => (d === "day1" ? "Day 1" : "Day 2"))
                      .join(", ")}
                  </span>
                </div>
                <div className="flex justify-between pt-3 border-t-2 border-indigo-200">
                  <span className="text-gray-800 font-bold">Total Amount:</span>
                  <span className="text-2xl font-bold text-indigo-600">
                    ₹{calculateTotal()}
                  </span>
                </div>
              </div>
            </div>

            {errors.submit && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-red-700 text-sm flex items-center gap-2">
                  <XCircle size={16} />
                  {errors.submit}
                </p>
              </div>
            )}
          </div>
        )}
        {/* Navigation Buttons */}
        <div className="flex gap-3 mt-8">
          {step > 1 && (
            <button
              onClick={handleBack}
              className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition flex items-center justify-center gap-2"
            >
              <ArrowLeft size={20} />
              Back
            </button>
          )}
          {step === 1 && (
            <button
              onClick={onBack}
              className="flex-1 px-6 py1:09 pm

-3 border-2 border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition"
            >
              {" "}
              Cancel{" "}
            </button>
          )}{" "}
          <button
            onClick={step === 5 ? handleSubmit : handleNext}
            disabled={loading}
            className="flex-1 px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl font-semibold hover:shadow-lg transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {" "}
            {loading ? (
              <>
                {" "}
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />{" "}
                Processing...{" "}
              </>
            ) : step === 5 ? (
              <>
                {" "}
                <CheckCircle size={20} /> Continue to Payment{" "}
              </>
            ) : (
              <>
                {" "}
                Next <ArrowRight size={20} />{" "}
              </>
            )}{" "}
          </button>{" "}
        </div>{" "}
      </div>{" "}
    </div>
  );
};

export default Registration;
