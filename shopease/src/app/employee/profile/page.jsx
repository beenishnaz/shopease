
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import {
    FaUser,
    FaEnvelope,
    FaPhone,
    FaBuilding,
    FaBriefcase,
    FaMoneyBillWave,
    FaCalendarAlt,
    FaCheckCircle,
    FaIdBadge,
    FaLock,
    FaEye,
    FaEyeSlash,
    FaKey
} from "react-icons/fa";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function EmployeeProfile() {
    const router = useRouter();

    const [employee, setEmployee] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [changingPassword, setChangingPassword] = useState(false);

    const [passwordForm, setPasswordForm] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
    });

    const [showPasswords, setShowPasswords] = useState({
        current: false,
        new: false,
        confirm: false
    });

    const [passwordError, setPasswordError] = useState("");

    // Fetch employee profile
    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const token = localStorage.getItem("token");
                const user = JSON.parse(
                    localStorage.getItem("user") || "null"
                );

                if (!token || user?.role !== "employee") {
                    localStorage.removeItem("token");
                    localStorage.removeItem("user");
                    router.replace("/employee/login");
                    return;
                }

                const response = await axios.get(
                    `${API_URL}/api/employee-profile/my`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                setEmployee(response.data.employee);

            } catch (err) {
                if (
                    err.response?.status === 401 ||
                    err.response?.status === 403
                ) {
                    localStorage.removeItem("token");
                    localStorage.removeItem("user");
                    router.replace("/employee/login");
                    return;
                }

                setError(
                    err.response?.data?.message ||
                    "Unable to load employee profile"
                );
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, [router]);

    // Password input change
    const handlePasswordChange = (e) => {
        setPasswordForm({
            ...passwordForm,
            [e.target.name]: e.target.value
        });
    };

    // Show or hide password
    const togglePassword = (field) => {
        setShowPasswords((previous) => ({
            ...previous,
            [field]: !previous[field]
        }));
    };

    // Change employee password
    const handlePasswordSubmit = async (e) => {
        e.preventDefault();

        setPasswordError("");
        setSuccess("");

        if (passwordForm.newPassword.length < 8) {
            setPasswordError(
                "New password must contain at least 8 characters."
            );
            return;
        }

        if (
            passwordForm.newPassword !==
            passwordForm.confirmPassword
        ) {
            setPasswordError(
                "New password and confirm password do not match."
            );
            return;
        }

        if (
            passwordForm.currentPassword ===
            passwordForm.newPassword
        ) {
            setPasswordError(
                "New password must be different from current password."
            );
            return;
        }

        setChangingPassword(true);

        try {
            const token = localStorage.getItem("token");

            const response = await axios.put(
                `${API_URL}/api/employee-profile/change-password`,
                passwordForm,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setPasswordForm({
                currentPassword: "",
                newPassword: "",
                confirmPassword: ""
            });

            setSuccess(response.data.message);

            localStorage.removeItem("token");
            localStorage.removeItem("user");

            setTimeout(() => {
                router.replace("/employee/login");
            }, 1800);

        } catch (err) {
            setPasswordError(
                err.response?.data?.message ||
                "Unable to change password."
            );
        } finally {
            setChangingPassword(false);
        }
    };

    // Reusable password field
    const passwordInput = (name, label, field) => (
        <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
                {label}
            </label>

            <div className="relative">
                <input
                    type={showPasswords[field] ? "text" : "password"}
                    name={name}
                    value={passwordForm[name]}
                    onChange={handlePasswordChange}
                    required
                    minLength={8}
                    autoComplete="off"
                    placeholder={`Enter ${label.toLowerCase()}`}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 pr-12 outline-none focus:border-[#B18B4D] focus:ring-2 focus:ring-[#D4AF70]/20"
                />

                <button
                    type="button"
                    onClick={() => togglePassword(field)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-[#172B3F]"
                    aria-label={`Toggle ${label}`}
                >
                    {showPasswords[field] ? (
                        <FaEyeSlash />
                    ) : (
                        <FaEye />
                    )}
                </button>
            </div>
        </div>
    );

    const profileFields = [
        {
            label: "Full Name",
            value: employee?.name,
            icon: <FaUser />
        },
        {
            label: "Email Address",
            value: employee?.email,
            icon: <FaEnvelope />
        },
        {
            label: "Phone Number",
            value: employee?.phone,
            icon: <FaPhone />
        },
        {
            label: "Department",
            value: employee?.department,
            icon: <FaBuilding />
        },
        {
            label: "Designation",
            value: employee?.designation,
            icon: <FaBriefcase />
        },
        {
            label: "Salary",
            value: employee?.salary != null
                ? `Rs. ${Number(employee.salary).toLocaleString("en-PK")}`
                : null,
            icon: <FaMoneyBillWave />
        },
        {
            label: "Joining Date",
            value: employee?.joiningDate
                ? new Date(employee.joiningDate).toLocaleDateString("en-GB")
                : null,
            icon: <FaCalendarAlt />
        },
        {
            label: "Employment Status",
            value: employee?.status,
            icon: <FaCheckCircle />
        }
    ];

    return (
        <main className="min-h-screen bg-[#F5F1E9] p-5 md:p-10">

            <div className="max-w-5xl mx-auto">

                <div className="mb-8">
                    <p className="text-sm font-semibold text-[#B18B4D] uppercase tracking-wider">
                        Employee Portal
                    </p>

                    <h1 className="text-3xl md:text-4xl font-bold text-[#172B3F] mt-2">
                        My Profile
                    </h1>

                    <p className="text-gray-600 mt-2">
                        View your personal and employment information.
                    </p>
                </div>

                {loading ? (
                    <div className="bg-white rounded-2xl p-12 text-center shadow-sm">
                        <div className="w-10 h-10 border-4 border-[#D4AF70] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>

                        <p className="text-gray-600">
                            Loading your profile...
                        </p>
                    </div>
                ) : error ? (
                    <div className="bg-white rounded-2xl p-8 text-center shadow-sm">
                        <p className="text-red-600 font-medium">
                            {error}
                        </p>

                        <button
                            onClick={() => window.location.reload()}
                            className="mt-5 bg-[#172B3F] text-white px-6 py-2 rounded-lg"
                        >
                            Try Again
                        </button>
                    </div>
                ) : employee ? (
                    <>
                        {/* Employee Summary */}
                        <div className="bg-white rounded-2xl shadow-sm p-6 md:p-8 mb-6 border border-gray-100">

                            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">

                                <div className="w-20 h-20 rounded-full bg-[#F5F1E9] flex items-center justify-center text-[#B18B4D] text-3xl">
                                    <FaUser />
                                </div>

                                <div className="text-center sm:text-left flex-1">
                                    <h2 className="text-2xl font-bold text-[#172B3F]">
                                        {employee.name}
                                    </h2>

                                    <p className="text-gray-500 mt-1">
                                        {employee.designation || "Employee"}
                                    </p>

                                    <span className={`inline-flex mt-3 px-4 py-1 rounded-full text-sm font-semibold ${
                                        employee.status === "Active"
                                            ? "bg-green-100 text-green-700"
                                            : "bg-red-100 text-red-700"
                                    }`}>
                                        {employee.status || "Not specified"}
                                    </span>
                                </div>

                                <div className="sm:ml-auto text-center sm:text-right">
                                    <p className="text-sm text-gray-500">
                                        Department
                                    </p>

                                    <p className="font-semibold text-[#172B3F] mt-1">
                                        {employee.department || "Not provided"}
                                    </p>
                                </div>

                            </div>
                        </div>

                        {/* Employee Information */}
                        <div className="bg-white rounded-2xl shadow-sm p-6 md:p-8 mb-6 border border-gray-100">

                            <div className="flex items-center gap-3 mb-7">
                                <FaIdBadge className="text-[#B18B4D] text-xl" />

                                <h2 className="text-xl font-bold text-[#172B3F]">
                                    Employment Information
                                </h2>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                                {profileFields.map((field) => (
                                    <div
                                        key={field.label}
                                        className="bg-[#FAF9F6] border border-gray-100 rounded-xl p-5"
                                    >
                                        <div className="flex items-center gap-3 mb-3">
                                            <span className="text-[#B18B4D]">
                                                {field.icon}
                                            </span>

                                            <p className="text-sm text-gray-500 font-medium">
                                                {field.label}
                                            </p>
                                        </div>

                                        <p className="text-[#172B3F] font-semibold break-words">
                                            {field.value || "Not provided"}
                                        </p>
                                    </div>
                                ))}

                            </div>
                        </div>

                        {/* Account Security */}
                        <div className="bg-white rounded-2xl shadow-sm p-6 md:p-8 border border-gray-100">

                            <div className="flex items-center gap-3 mb-6">
                                <FaLock className="text-[#B18B4D] text-xl" />

                                <div>
                                    <h2 className="text-xl font-bold text-[#172B3F]">
                                        Account Security
                                    </h2>

                                    <p className="text-sm text-gray-500 mt-1">
                                        Manage your account password.
                                    </p>
                                </div>
                            </div>

                            <div className="bg-[#FAF9F6] rounded-xl p-4 mb-6 flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500">
                                        Saved Password
                                    </p>

                                    <p className="font-semibold tracking-widest text-[#172B3F] mt-1">
                                        ••••••••••
                                    </p>
                                </div>

                                <span className="text-xs font-semibold text-green-700 bg-green-100 px-3 py-1 rounded-full">
                                    Protected
                                </span>
                            </div>

                            {passwordError && (
                                <div className="bg-red-50 border border-red-100 text-red-600 p-3 rounded-lg mb-5 text-sm">
                                    {passwordError}
                                </div>
                            )}

                            {success && (
                                <div className="bg-green-50 border border-green-100 text-green-700 p-3 rounded-lg mb-5 text-sm">
                                    {success} Redirecting to login...
                                </div>
                            )}

                            <form
                                onSubmit={handlePasswordSubmit}
                                className="space-y-5"
                            >

                                {passwordInput(
                                    "currentPassword",
                                    "Current Password",
                                    "current"
                                )}

                                {passwordInput(
                                    "newPassword",
                                    "New Password",
                                    "new"
                                )}

                                {passwordInput(
                                    "confirmPassword",
                                    "Confirm New Password",
                                    "confirm"
                                )}

                                <p className="text-xs text-gray-500">
                                    Your new password must contain at least 8 characters.
                                </p>

                                <button
                                    type="submit"
                                    disabled={changingPassword || Boolean(success)}
                                    className="w-full sm:w-auto flex items-center justify-center gap-2 bg-[#172B3F] text-white px-7 py-3 rounded-xl font-semibold hover:bg-[#B18B4D] transition disabled:opacity-60"
                                >
                                    <FaKey />

                                    {changingPassword
                                        ? "Updating Password..."
                                        : "Update Password"}
                                </button>

                            </form>
                        </div>
                    </>
                ) : (
                    <div className="bg-white rounded-2xl p-8 text-center shadow-sm">
                        <p className="text-gray-600">
                            Employee profile information is not available.
                        </p>
                    </div>
                )}

            </div>
        </main>
    );
}
