import React, { useState, useEffect } from 'react';
import { CheckCircle, Download, Home, QrCode as QrCodeIcon, Users, Calendar } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Success = ({ paymentData, onBackToHome }) => {
  const navigate = useNavigate();
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (!paymentData) {
      navigate('/');
    }
  }, [paymentData, navigate]);

  const handleDownloadQR = () => {
    setDownloading(true);
    
    const link = document.createElement('a');
    link.href = paymentData.qrCode;
    link.download = `ticket-${paymentData.bookingId}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    setTimeout(() => setDownloading(false), 1000);
  };

  const handlePrintTicket = () => {
    window.print();
  };

  const getDayLabel = (day) => {
    return day === 'day1' ? 'Day 1 (Dec 29)' : 'Day 2 (Dec 30)';
  };

  if (!paymentData) {
    return null;
  }

  console.log('🎟️ Payment Data on Success:', paymentData);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-400 via-emerald-500 to-teal-600 flex items-center justify-center p-3 md:p-4">
      <div className="bg-white rounded-2xl md:rounded-3xl shadow-2xl max-w-2xl w-full p-5 md:p-8 text-center animate-fade-in max-h-[95vh] overflow-y-auto">
        {/* Success Icon */}
        <div className="inline-flex items-center justify-center w-20 h-20 bg-green-500 rounded-full mb-6 animate-bounce">
          <CheckCircle className="text-white" size={48} />
        </div>
        
        {/* Success Message */}
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Payment Successful!</h1>
        <p className="text-gray-600 mb-2">
          {paymentData.bookingType === 'group' ? 'Group tickets' : 'Your ticket'} generated successfully
        </p>
        <p className="text-sm text-gray-500 font-mono mb-8">
          Booking ID: {paymentData.bookingId} | Payment ID: {paymentData.paymentId}
        </p>

        {/* Ticket Details Card */}
        <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-6 mb-6 border-2 border-gray-200">
          {/* QR Code */}
          <div className="bg-white p-4 rounded-xl mb-4 inline-block">
            <img 
              src={paymentData.qrCode} 
              alt="QR Code" 
              className="w-64 h-64 mx-auto"
            />
          </div>
          
          {/* Ticket Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
            {/* Left Column */}
            <div className="space-y-3">
              <div className="bg-white rounded-lg p-3">
                <p className="text-xs text-gray-500 mb-1">Lead Person</p>
                <p className="font-semibold text-gray-800">{paymentData.name}</p>
                <p className="text-sm text-gray-600">{paymentData.phone}</p>
              </div>
              
              <div className="bg-white rounded-lg p-3">
                <p className="text-xs text-gray-500 mb-1">Booking Type</p>
                <div className="flex items-center gap-2">
                  {paymentData.bookingType === 'group' ? (
                    <>
                      <Users size={18} className="text-purple-600" />
                      <span className="font-semibold text-gray-800">
                        Group Pass ({paymentData.totalPeople} People)
                      </span>
                    </>
                  ) : (
                    <>
                      <Users size={18} className="text-blue-600" />
                      <span className="font-semibold text-gray-800">Single Pass</span>
                    </>
                  )}
                </div>
              </div>

              <div className="bg-white rounded-lg p-3">
                <p className="text-xs text-gray-500 mb-1">Status</p>
                <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-semibold">
                  {paymentData.status || 'Paid'}
                </span>
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-3">
              <div className="bg-white rounded-lg p-3">
                <p className="text-xs text-gray-500 mb-1">Valid For</p>
                <div className="space-y-1">
                  {paymentData.selectedDays && paymentData.selectedDays.length > 0 ? (
                    paymentData.selectedDays.map((day, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <Calendar size={16} className="text-indigo-600" />
                        <span className="font-semibold text-gray-800">{getDayLabel(day)}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-500 text-sm">No days selected</p>
                  )}
                </div>
              </div>

              <div className="bg-white rounded-lg p-3">
                <p className="text-xs text-gray-500 mb-1">Amount Paid</p>
                {paymentData.amount ? (
                  <p className="text-2xl font-bold text-green-600">₹{paymentData.amount}</p>
                ) : (
                  <p className="text-gray-500">Amount not available</p>
                )}
              </div>
            </div>
          </div>

          {/* Group Members */}
          {paymentData.bookingType === 'group' && paymentData.groupMembers && paymentData.groupMembers.length > 0 && (
            <div className="mt-4 bg-white rounded-lg p-4">
              <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                <Users size={18} />
                Group Members
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-left">
                {paymentData.groupMembers.map((member, idx) => (
                  <div key={idx} className="bg-gray-50 rounded p-2">
                    <p className="text-sm font-medium text-gray-800">{idx + 2}. {member.name}</p>
                    <p className="text-xs text-gray-600">{member.phone}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Important Notice */}
        <div className="bg-yellow-50 border-2 border-yellow-200 rounded-xl p-4 mb-6">
          <div className="flex items-start gap-3">
            <QrCodeIcon className="text-yellow-600 flex-shrink-0 mt-1" size={20} />
            <div className="text-left">
              <p className="text-sm text-yellow-800 font-semibold mb-2">
                Important Instructions:
              </p>
              <ul className="text-xs text-yellow-700 space-y-1 list-disc list-inside">
                <li>Show this QR code at event entrance</li>
                <li>One QR code valid for {paymentData.bookingType === 'group' ? 'all 5 members' : 'entry'}</li>
                <li>QR must be scanned for {paymentData.selectedDays?.map(d => getDayLabel(d)).join(' and ')}</li>
                <li>Download or take screenshot for offline access</li>
                {paymentData.bookingType === 'group' && (
                  <li className="font-semibold">All group members must enter together</li>
                )}
              </ul>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <button
            onClick={handleDownloadQR}
            disabled={downloading}
            className="w-full px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl font-semibold hover:shadow-lg transition disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <Download size={20} />
            {downloading ? 'Downloading...' : 'Download QR Code'}
          </button>

          <button
            onClick={handlePrintTicket}
            className="w-full px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
            </svg>
            Print Ticket
          </button>

          <button
            onClick={() => navigate('/')}
            className="w-full px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl font-semibold hover:shadow-lg transition flex items-center justify-center gap-2"
          >
            <Home size={20} />
            Back to Home
          </button>
        </div>

        {/* Support Info */}
        <div className="mt-6 pt-6 border-t border-gray-200">
          <p className="text-xs text-gray-500">
            Need help? Contact support at <span className="text-blue-600 font-semibold">support@event.com</span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Success;