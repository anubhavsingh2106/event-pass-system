import React, { useState, useEffect, useRef } from "react";
import {
  Camera,
  CheckCircle,
  XCircle,
  Users,
  LogIn,
  LogOut,
  CreditCard,
  Search,
  ArrowLeft,
  RefreshCw,
  TrendingUp,
  AlertCircle,
  Power,
} from "lucide-react";
import {
  verifyQRCode,
  getDashboardStats,
  searchAttendees,
  getRecentActivity,
} from "../services/api";
import QRScanner from "./QRScanner";

const AdminDashboard = ({ onBack, onLogout }) => {
  const [view, setView] = useState("scan");
  const [confirmedScanMode, setConfirmedScanMode] = useState(null);
  const [scanMode, setScanMode] = useState(null); // 'entry' or 'exit'
  const scanLockRef = useRef(false);
  const lastScannedQRRef = useRef(null);
  const scanProcessedRef = useRef(false);
  const resetTimerRef = useRef(null);
  const [scanDay, setScanDay] = useState("day1");
  const [scanResult, setScanResult] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [scannerKey, setScannerKey] = useState(0);
  const [stats, setStats] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adminData, setAdminData] = useState(null);

  useEffect(() => {
    // Get admin data from localStorage
    const storedAdmin = localStorage.getItem("adminData");
    if (storedAdmin) {
      setAdminData(JSON.parse(storedAdmin));
    }

    loadDashboardData();

    // Auto-refresh stats every 30 seconds
    const interval = setInterval(loadDashboardData, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadDashboardData = async () => {
    try {
      const [statsData, activityData] = await Promise.all([
        getDashboardStats(),
        getRecentActivity(),
      ]);

      if (statsData.success) {
        setStats(statsData.stats);
      }

      if (activityData.success) {
        setRecentActivity(activityData.recentActivity);
      }
    } catch (error) {
      console.error("Failed to load dashboard data:", error);
      if (
        error.message?.includes("Token") ||
        error.message?.includes("denied")
      ) {
        onLogout();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleStartScan = (action) => {
    hardResetScanner(); // clean slate

    setScanMode(action);
    setConfirmedScanMode(action);

    setScannerKey((k) => k + 1); // fresh camera
    setScanning(true);
  };

  const handleStopScan = () => {
    if (resetTimerRef.current) {
      clearTimeout(resetTimerRef.current);
    }

    scanProcessedRef.current = false;
    setScanning(false);
    setScanMode(null);
    setConfirmedScanMode(null);
    setScanResult(null);
  };

  const handleQRScanSuccess = async (qrData) => {
    if (scanLockRef.current) return;

    scanLockRef.current = true;
    setScanning(false);

    try {
      const result = await verifyQRCode(qrData, scanMode, scanDay);
      setScanResult(result);

      // 🔥 FORCE CLEAN STATE AFTER 1 SECOND
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } catch (err) {
      setScanResult({
        success: false,
        message: err.message || "Scan failed",
      });

      // 🔥 ALSO RELOAD ON ERROR
      setTimeout(() => {
        window.location.reload();
      }, 1200);
    }
  };

  const handleQRScanError = (error) => {
    console.error("QR Scan Error:", error);
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;

    setSearching(true);
    try {
      const result = await searchAttendees(searchQuery);
      if (result.success) {
        setSearchResults(result.attendees);
      }
    } catch (error) {
      console.error("Search failed:", error);
    } finally {
      setSearching(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminData");
    onLogout();
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: "bg-yellow-100 text-yellow-700 border-yellow-300",
      paid: "bg-blue-100 text-blue-700 border-blue-300",
      "checked-in": "bg-green-100 text-green-700 border-green-300",
      "checked-out": "bg-gray-100 text-gray-700 border-gray-300",
      cancelled: "bg-red-100 text-red-700 border-red-300",
    };
    return colors[status] || "bg-gray-100 text-gray-700";
  };

  const formatTimestamp = (timestamp) => {
    return new Date(timestamp).toLocaleString("en-IN", {
      dateStyle: "short",
      timeStyle: "short",
    });
  };

  const resetScannerWithDelay = (delay = 1500) => {
    if (resetTimerRef.current) {
      clearTimeout(resetTimerRef.current);
    }

    resetTimerRef.current = setTimeout(() => {
      lastScannedQRRef.current = null; // allow future scan
      scanLockRef.current = false; // unlock scanner

      setScanResult(null); // hide message
      setScanMode(null);
      setConfirmedScanMode(null);
      setScanning(false); // 🚫 DO NOT auto-restart
    }, delay);
  };

  const hardResetScanner = () => {
    if (resetTimerRef.current) {
      clearTimeout(resetTimerRef.current);
    }

    scanLockRef.current = false;
    lastScannedQRRef.current = null;
    scanProcessedRef.current = false;

    setScanning(false);
    setScannerKey((k) => k + 1);

    setScanResult(null);
    setScanMode(null);
    setConfirmedScanMode(null);

    setScanDay("day1"); // 🔥 IMPORTANT RESET
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white text-lg">Loading Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 pb-8">
      {/* Header */}
      <div className="bg-white/10 backdrop-blur-lg border-b border-white/20">
        <div className="container mx-auto px-3 md:px-6 py-4 md:py-6">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-2 md:gap-4 flex-1 min-w-0">
              <button
                onClick={onBack}
                className="p-2 hover:bg-white/10 rounded-lg transition flex-shrink-0"
              >
                <ArrowLeft className="text-white" size={20} />
              </button>
              <div className="min-w-0">
                <h1 className="text-2xl md:text-4xl font-bold text-white truncate">
                  Admin Dashboard
                </h1>
                <p className="text-purple-200 text-xs md:text-sm truncate">
                  {adminData?.username} ({adminData?.role})
                </p>
              </div>
            </div>
            <div className="flex gap-2 md:gap-3">
              <button
                onClick={loadDashboardData}
                className="p-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition"
              >
                <RefreshCw size={18} className="md:w-5 md:h-5" />
              </button>
              <button
                onClick={handleLogout}
                className="px-3 md:px-4 py-2 bg-red-500/80 hover:bg-red-600 text-white rounded-lg transition flex items-center gap-1 md:gap-2 text-sm md:text-base"
              >
                <Power size={16} className="md:w-5 md:h-5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 mt-6">
        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 md:gap-4 mb-4 md:mb-6">
            {/* Total Bookings */}
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl md:rounded-2xl p-4 md:p-6 text-white shadow-xl transform hover:scale-105 transition">
              <Users size={24} className="md:w-8 md:h-8 mb-2 opacity-80" />
              <p className="text-2xl md:text-3xl font-bold">
                {stats.totalRegistrations}
              </p>
              <p className="text-blue-100 text-xs md:text-sm mt-1">
                Total Bookings
              </p>
            </div>

            {/* People Currently Inside */}
            <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl md:rounded-2xl p-4 md:p-6 text-white shadow-xl transform hover:scale-105 transition">
              <Users size={24} className="md:w-8 md:h-8 mb-2 opacity-80" />
              <p className="text-2xl md:text-3xl font-bold">
                {stats.currentlyInside || 0}
              </p>
              <p className="text-emerald-100 text-xs md:text-sm mt-1">
                Currently Inside
              </p>
            </div>

            {/* Group Bookings */}
            <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-xl md:rounded-2xl p-4 md:p-6 text-white shadow-xl transform hover:scale-105 transition">
              <Users size={24} className="md:w-8 md:h-8 mb-2 opacity-80" />
              <p className="text-2xl md:text-3xl font-bold">
                {stats.groupBookings}
              </p>
              <p className="text-indigo-100 text-xs md:text-sm mt-1">
                Group Bookings
              </p>
            </div>

            {/* Checked In */}
            <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl md:rounded-2xl p-4 md:p-6 text-white shadow-xl transform hover:scale-105 transition">
              <LogIn size={24} className="md:w-8 md:h-8 mb-2 opacity-80" />
              <p className="text-2xl md:text-3xl font-bold">
                {stats.checkedIn}
              </p>
              <p className="text-green-100 text-xs md:text-sm mt-1">
                Checked In
              </p>
            </div>

            {/* Checked Out */}
            <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl md:rounded-2xl p-4 md:p-6 text-white shadow-xl transform hover:scale-105 transition">
              <LogOut size={24} className="md:w-8 md:h-8 mb-2 opacity-80" />
              <p className="text-2xl md:text-3xl font-bold">
                {stats.checkedOut}
              </p>
              <p className="text-orange-100 text-xs md:text-sm mt-1">
                Checked Out
              </p>
            </div>

            {/* Revenue */}
            <div className="bg-gradient-to-br from-pink-500 to-pink-600 rounded-xl md:rounded-2xl p-4 md:p-6 text-white shadow-xl transform hover:scale-105 transition">
              <CreditCard size={24} className="md:w-8 md:h-8 mb-2 opacity-80" />
              <p className="text-2xl md:text-3xl font-bold">
                ₹{stats.revenue.toLocaleString()}
              </p>
              <p className="text-pink-100 text-xs md:text-sm mt-1">
                Total Revenue
              </p>
            </div>
          </div>
        )}

        {/* View Toggle */}
        <div className="flex gap-4 mb-6">
          <button
            onClick={() => {
              setView("scan");
              handleStopScan();
            }}
            className={`flex-1 px-6 py-3 rounded-xl font-semibold transition ${
              view === "scan"
                ? "bg-white text-purple-600 shadow-lg"
                : "bg-white/10 text-white hover:bg-white/20"
            }`}
          >
            <Camera className="inline mr-2" size={20} />
            QR Scanner
          </button>
          <button
            onClick={() => {
              setView("search");
              handleStopScan();
            }}
            className={`flex-1 px-6 py-3 rounded-xl font-semibold transition ${
              view === "search"
                ? "bg-white text-purple-600 shadow-lg"
                : "bg-white/10 text-white hover:bg-white/20"
            }`}
          >
            <Search className="inline mr-2" size={20} />
            Search
          </button>
          <button
            onClick={() => {
              setView("activity");
              handleStopScan();
            }}
            className={`flex-1 px-6 py-3 rounded-xl font-semibold transition ${
              view === "activity"
                ? "bg-white text-purple-600 shadow-lg"
                : "bg-white/10 text-white hover:bg-white/20"
            }`}
          >
            <TrendingUp className="inline mr-2" size={20} />
            Activity
          </button>
        </div>

        {/* QR Scanner View */}
        {view === "scan" && (
          <div className="bg-white rounded-3xl shadow-2xl p-8">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-r from-purple-500 to-pink-600 rounded-full mb-4">
                <Camera className="text-white" size={48} />
              </div>
              <h2 className="text-2xl font-bold text-gray-800">Scan QR Code</h2>
              <p className="text-gray-600 mt-2">
                Select action and scan attendee's QR code
              </p>
            </div>

            {/* Scanner Container */}
            {!scanning && !scanResult && (
              <>
                <div className="bg-gray-100 rounded-2xl h-80 mb-6 flex items-center justify-center relative overflow-hidden">
                  <div className="text-center">
                    <Camera className="text-gray-400 mx-auto mb-4" size={64} />
                    <p className="text-gray-600 font-medium">Camera Ready</p>
                    <p className="text-gray-500 text-sm">
                      Click a button below to start scanning
                    </p>
                  </div>
                </div>

                {/* Day Selection */}
                <div className="mb-4 bg-blue-50 border-2 border-blue-200 rounded-xl p-4">
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Select Day:
                  </label>
                  <div className="flex gap-3">
                    <button
                      onClick={() => setScanDay("day1")}
                      className={`flex-1 px-4 py-3 rounded-lg font-semibold transition ${
                        scanDay === "day1"
                          ? "bg-blue-600 text-white shadow-lg"
                          : "bg-white text-gray-700 border-2 border-blue-200 hover:bg-blue-50"
                      }`}
                    >
                      Day 1 (Dec 29)
                    </button>
                    <button
                      onClick={() => setScanDay("day2")}
                      className={`flex-1 px-4 py-3 rounded-lg font-semibold transition ${
                        scanDay === "day2"
                          ? "bg-green-600 text-white shadow-lg"
                          : "bg-white text-gray-700 border-2 border-green-200 hover:bg-green-50"
                      }`}
                    >
                      Day 2 (Dec 30)
                    </button>
                  </div>
                </div>

                {/* Scan Action Buttons */}
                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={() => handleStartScan("entry")}
                    className="px-6 py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl font-semibold hover:shadow-lg transition flex items-center justify-center gap-2"
                  >
                    <LogIn size={20} />
                    Scan for Entry
                  </button>

                  <button
                    onClick={() => handleStartScan("exit")}
                    className="px-6 py-4 bg-gradient-to-r from-orange-500 to-red-600 text-white rounded-xl font-semibold hover:shadow-lg transition flex items-center justify-center gap-2"
                  >
                    <LogOut size={20} />
                    Scan for Exit
                  </button>
                </div>
              </>
            )}
            {/* Active Scanner */}
            {scanning && (
              <div className="mb-6">
                <div className="flex justify-between items-center mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-gray-700 font-medium">
                      Scanning for{" "}
                      {confirmedScanMode === "entry" ? "Entry" : "Exit"}
                    </span>
                  </div>
                  <button
                    onClick={handleStopScan}
                    className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition flex items-center gap-2"
                  >
                    <XCircle size={16} />
                    Stop
                  </button>
                </div>

                {/* Day Selection for Scanner */}
                <div className="mb-4 bg-blue-50 border-2 border-blue-200 rounded-xl p-4">
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Select Day for{" "}
                    {confirmedScanMode === "entry" ? "Entry" : "Exit"}:
                  </label>
                  <div className="flex gap-3">
                    <button
                      onClick={() => setScanDay("day1")}
                      className={`flex-1 px-4 py-3 rounded-lg font-semibold transition ${
                        scanDay === "day1"
                          ? "bg-blue-600 text-white shadow-lg"
                          : "bg-white text-gray-700 border-2 border-blue-200 hover:bg-blue-50"
                      }`}
                    >
                      Day 1 (Dec 29)
                    </button>
                    <button
                      onClick={() => setScanDay("day2")}
                      className={`flex-1 px-4 py-3 rounded-lg font-semibold transition ${
                        scanDay === "day2"
                          ? "bg-green-600 text-white shadow-lg"
                          : "bg-white text-gray-700 border-2 border-green-200 hover:bg-green-50"
                      }`}
                    >
                      Day 2 (Dec 30)
                    </button>
                  </div>
                </div>

                <QRScanner
                  key={scannerKey}
                  onScanSuccess={handleQRScanSuccess}
                  onScanError={handleQRScanError}
                  isScanning={scanning}
                />

                {/* Manual Entry Fallback - Update to include day */}
                {/* ... existing manual entry code ... */}
              </div>
            )}

            {/* Scan Result */}
            {scanResult && (
              <div
                className={`p-6 rounded-2xl animate-fade-in ${
                  scanResult.success
                    ? "bg-green-50 border-2 border-green-200"
                    : "bg-red-50 border-2 border-red-200"
                }`}
              >
                {scanResult.success ? (
                  <>
                    <div className="flex items-center gap-2 text-green-700 mb-4">
                      <CheckCircle size={24} />
                      <span className="font-semibold text-lg">
                        {confirmedScanMode === "entry" ? "✅ Entry" : "🚪 Exit"}{" "}
                        Verified for {scanDay === "day1" ? "Day 1" : "Day 2"}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-700 mb-4">
                      <div className="bg-white rounded-lg p-3">
                        <p className="text-sm text-gray-500">Name</p>
                        <p className="font-semibold">
                          {scanResult.attendee.name}
                        </p>
                      </div>
                      <div className="bg-white rounded-lg p-3">
                        <p className="text-sm text-gray-500">Phone</p>
                        <p className="font-semibold">
                          {scanResult.attendee.phone}
                        </p>
                      </div>
                      <div className="bg-white rounded-lg p-3">
                        <p className="text-sm text-gray-500">Booking ID</p>
                        <p className="font-mono font-semibold text-sm">
                          {scanResult.attendee.bookingId}
                        </p>
                      </div>
                      <div className="bg-white rounded-lg p-3">
                        <p className="text-sm text-gray-500">Type</p>
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-semibold ${
                            scanResult.attendee.bookingType === "group"
                              ? "bg-purple-100 text-purple-700"
                              : "bg-blue-100 text-blue-700"
                          }`}
                        >
                          {scanResult.attendee.bookingType === "group"
                            ? `Group (${scanResult.attendee.totalPeople} people)`
                            : "Single"}
                        </span>
                      </div>
                      <div className="bg-white rounded-lg p-3">
                        <p className="text-sm text-gray-500">Valid Days</p>
                        <div className="flex gap-2 mt-1 flex-wrap">
                          {scanResult.attendee.selectedDays.map((day, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs font-semibold"
                            >
                              {day === "day1" ? "Day 1" : "Day 2"}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="bg-white rounded-lg p-3">
                        <p className="text-sm text-gray-500">Time</p>
                        <p className="font-semibold text-sm">
                          {confirmedScanMode === "entry"
                            ? new Date(
                                scanResult.attendee.entryTime
                              ).toLocaleTimeString("en-IN")
                            : new Date(
                                scanResult.attendee.exitTime
                              ).toLocaleTimeString("en-IN")}
                        </p>
                      </div>
                    </div>

                    {/* Group Members */}
                    {scanResult.attendee.bookingType === "group" &&
                      scanResult.attendee.groupMembers &&
                      scanResult.attendee.groupMembers.length > 0 && (
                        <div className="mt-4 p-4 bg-white rounded-lg">
                          <p className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                            <Users size={16} />
                            Group Members:
                          </p>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            {scanResult.attendee.groupMembers.map(
                              (member, idx) => (
                                <div
                                  key={idx}
                                  className="text-xs bg-gray-50 rounded p-2"
                                >
                                  <p className="font-medium text-gray-800">
                                    {idx + 2}. {member.name}
                                  </p>
                                  <p className="text-gray-600">
                                    {member.phone}
                                  </p>
                                </div>
                              )
                            )}
                          </div>
                        </div>
                      )}

                    <button
                      onClick={hardResetScanner}
                      className="mt-4 w-full px-4 py-3 bg-green-600 text-white rounded-xl font-semibold hover:bg-green-700 transition"
                    >
                      ✅ Done - Scan Next Person
                    </button>
                  </>
                ) : (
                  <>
                    <div className="flex items-start gap-3 text-red-700 mb-4">
                      <XCircle size={24} className="flex-shrink-0 mt-1" />
                      <div>
                        <p className="font-semibold text-lg mb-2">
                          {scanResult.message}
                        </p>
                        <div className="text-sm text-red-600 space-y-1">
                          <p>• Please check the QR code is valid</p>
                          <p>• Ensure payment is completed</p>
                          {confirmedScanMode === "exit" && (
                            <p>• Person must check in first before exit</p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <button
                        onClick={hardResetScanner}
                        className="flex-1 px-4 py-3 bg-red-600 text-white rounded-xl font-semibold hover:bg-red-700 transition"
                      >
                        🔄 Try Again
                      </button>
                      <button
                        onClick={hardResetScanner}
                        className="flex-1 px-4 py-3 border-2 border-red-300 text-red-700 rounded-xl font-semibold hover:bg-red-50 transition"
                      >
                        ❌ Cancel
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        )}

        {/* Search View */}
        {view === "search" && (
          <div className="bg-white rounded-3xl shadow-2xl p-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">
              Search Attendees
            </h2>

            <div className="flex gap-4 mb-6">
              <div className="flex-1 relative">
                <Search
                  className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400"
                  size={20}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                  placeholder="Search by name, phone, or booking ID"
                  className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:outline-none"
                />
              </div>
              <button
                onClick={handleSearch}
                disabled={searching || !searchQuery.trim()}
                className="px-8 py-3 bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-xl font-semibold hover:shadow-lg transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {searching ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Searching...
                  </>
                ) : (
                  <>
                    <Search size={20} />
                    Search
                  </>
                )}
              </button>
            </div>

            {/* Search Results */}
            <div className="space-y-4">
              {searchResults.length > 0 ? (
                searchResults.map((attendee) => (
                  <div
                    key={attendee._id}
                    className="p-4 border-2 border-gray-200 rounded-xl hover:border-purple-500 transition"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-800 text-lg">
                          {attendee.name}
                        </h3>
                        <p className="text-sm text-gray-600 font-mono">
                          {attendee.bookingId}
                        </p>
                        <p className="text-sm text-gray-600">
                          {attendee.phone}
                        </p>
                        {attendee.entryTime && (
                          <p className="text-xs text-gray-500 mt-1">
                            Entry: {formatTimestamp(attendee.entryTime)}
                          </p>
                        )}
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(
                          attendee.status
                        )}`}
                      >
                        {attendee.status}
                      </span>
                    </div>
                  </div>
                ))
              ) : searchQuery && !searching ? (
                <div className="text-center py-12">
                  <AlertCircle
                    className="mx-auto text-gray-400 mb-4"
                    size={48}
                  />
                  <p className="text-gray-600">
                    No results found for "{searchQuery}"
                  </p>
                </div>
              ) : (
                <div className="text-center py-12">
                  <Search className="mx-auto text-gray-300 mb-4" size={48} />
                  <p className="text-gray-500">
                    Search for attendees by name, phone, or booking ID
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Recent Activity View */}
        {view === "activity" && (
          <div className="bg-white rounded-3xl shadow-2xl p-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-800">
                Recent Activity
              </h2>
              <TrendingUp className="text-purple-600" size={24} />
            </div>

            <div className="space-y-3">
              {recentActivity.length > 0 ? (
                recentActivity.map((activity) => (
                  <div
                    key={activity._id}
                    className="p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition"
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="font-semibold text-gray-800">
                          {activity.name}
                        </p>
                        <p className="text-sm text-gray-600 font-mono">
                          {activity.bookingId}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {formatTimestamp(activity.createdAt)}
                        </p>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(
                          activity.status
                        )}`}
                      >
                        {activity.status}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12">
                  <Users className="mx-auto text-gray-300 mb-4" size={48} />
                  <p className="text-gray-500">No recent activity</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
