import React, { useState, useEffect } from 'react';
import { CreditCard, Phone, ArrowLeft, CheckCircle, Smartphone, Users, Calendar } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { createPaymentOrder, verifyPayment } from '../services/api';

const Payment = ({ bookingData, onComplete, onBack }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [orderId, setOrderId] = useState(null);
  const [error, setError] = useState(null);
  const amount = bookingData?.amount || 500;

  useEffect(() => {
    if (!bookingData) {
      navigate('/');
      return;
    }
    initializePayment();
  }, [bookingData, navigate]);

  const initializePayment = async () => {
    if (!bookingData?.bookingId) return;
    
    try {
      const result = await createPaymentOrder(bookingData.bookingId);
      if (result.success) {
        setOrderId(result.orderId);
      }
    } catch (err) {
      setError('Failed to initialize payment');
    }
  };

  const handlePayment = async () => {
    setLoading(true);
    setError(null);

    try {
      // Demo mode - simulate payment
      await new Promise(resolve => setTimeout(resolve, 2000));

      const paymentDataToSend = {
        bookingId: bookingData.bookingId,
        paymentId: 'PAY_' + Date.now(),
        orderId: orderId,
        signature: 'demo_signature'
      };

      const result = await verifyPayment(paymentDataToSend);

      if (result.success) {
        // Merge all data for success page
        const completeData = {
          ...bookingData,
          ...result.booking,
          paymentId: paymentDataToSend.paymentId
        };
        
        console.log('✅ Complete payment data:', completeData);
        
        onComplete(completeData);
        navigate('/success');
      } else {
        setError(result.message || 'Payment verification failed');
      }
    } catch (err) {
      console.error('❌ Payment error:', err);
      setError(err.message || 'Payment failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getDayLabel = (day) => {
    return day === 'day1' ? 'Day 1 (Dec 29)' : 'Day 2 (Dec 30)';
  };

  if (!bookingData) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-400 via-blue-500 to-purple-600 flex items-center justify-center p-3 md:p-4">
      <div className="bg-white rounded-2xl md:rounded-3xl shadow-2xl max-w-2xl w-full p-5 md:p-8 animate-fade-in max-h-[95vh] overflow-y-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-green-500 to-blue-600 rounded-full mb-4">
            <CreditCard className="text-white" size={32} />
          </div>
          <h1 className="text-3xl font-bold text-gray-800">Payment</h1>
          <p className="text-gray-600 mt-2">
            Booking ID: <span className="font-mono font-semibold">{bookingData.bookingId}</span>
          </p>
        </div>

        {/* Booking Summary */}
        <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-2xl p-6 mb-6 border-2 border-blue-100">
          <h3 className="font-bold text-gray-800 mb-4 text-lg">Booking Summary</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div className="bg-white rounded-lg p-3">
              <p className="text-xs text-gray-500 mb-1">Lead Person</p>
              <p className="font-semibold text-gray-800">{bookingData.name}</p>
              <p className="text-sm text-gray-600">{bookingData.phone}</p>
            </div>

            <div className="bg-white rounded-lg p-3">
              <p className="text-xs text-gray-500 mb-1">Booking Type</p>
              <div className="flex items-center gap-2">
                {bookingData.bookingType === 'group' ? (
                  <>
                    <Users size={18} className="text-purple-600" />
                    <span className="font-semibold text-gray-800">
                      Group Pass ({bookingData.totalPeople} People)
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
          </div>

          <div className="bg-white rounded-lg p-3 mb-4">
            <p className="text-xs text-gray-500 mb-2">Valid Days</p>
            <div className="flex flex-wrap gap-2">
              {bookingData.selectedDays && bookingData.selectedDays.map((day, idx) => (
                <span key={idx} className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm font-semibold flex items-center gap-1">
                  <Calendar size={14} />
                  {getDayLabel(day)}
                </span>
              ))}
            </div>
          </div>

          {/* Group Members Preview */}
          {bookingData.bookingType === 'group' && bookingData.groupMembers && bookingData.groupMembers.length > 0 && (
            <div className="bg-white rounded-lg p-3">
              <p className="text-xs text-gray-500 mb-2">Group Members</p>
              <div className="grid grid-cols-2 gap-2">
                {bookingData.groupMembers.map((member, idx) => (
                  <div key={idx} className="text-xs bg-gray-50 rounded p-2">
                    <p className="font-medium text-gray-800">{idx + 2}. {member.name}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-between items-center mt-4 pt-4 border-t-2 border-blue-200">
            <span className="text-gray-700 font-semibold text-lg">Total Amount</span>
            <span className="text-3xl font-bold text-blue-600">₹{amount}</span>
          </div>
        </div>

        {/* Payment Methods */}
        <div className="space-y-4 mb-6">
          <h3 className="font-semibold text-gray-700">Select Payment Method</h3>
          
          <button
            onClick={() => setPaymentMethod('card')}
            className={`w-full p-4 border-2 rounded-xl flex items-center gap-3 transition ${
              paymentMethod === 'card' 
                ? 'border-blue-500 bg-blue-50 shadow-md' 
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <CreditCard className={paymentMethod === 'card' ? 'text-blue-500' : 'text-gray-400'} size={24} />
            <div className="text-left flex-1">
              <p className="font-medium text-gray-800">Credit/Debit Card</p>
              <p className="text-xs text-gray-500">Visa, Mastercard, RuPay</p>
            </div>
            {paymentMethod === 'card' && <CheckCircle className="text-blue-500" size={20} />}
          </button>

          <button
            onClick={() => setPaymentMethod('upi')}
            className={`w-full p-4 border-2 rounded-xl flex items-center gap-3 transition ${
              paymentMethod === 'upi' 
                ? 'border-blue-500 bg-blue-50 shadow-md' 
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <Smartphone className={paymentMethod === 'upi' ? 'text-blue-500' : 'text-gray-400'} size={24} />
            <div className="text-left flex-1">
              <p className="font-medium text-gray-800">UPI</p>
              <p className="text-xs text-gray-500">Google Pay, PhonePe, Paytm</p>
            </div>
            {paymentMethod === 'upi' && <CheckCircle className="text-blue-500" size={20} />}
          </button>
        </div>

        {/* Payment Form */}
        {paymentMethod === 'card' && (
          <div className="space-y-4 mb-6">
            <input 
              type="text" 
              placeholder="Card Number (1234 5678 9012 3456)" 
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none transition" 
              maxLength={19}
            />
            <div className="flex gap-4">
              <input 
                type="text" 
                placeholder="MM/YY" 
                className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none transition" 
                maxLength={5}
              />
              <input 
                type="text" 
                placeholder="CVV" 
                className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none transition" 
                maxLength={3}
              />
            </div>
            <input 
              type="text" 
              placeholder="Cardholder Name" 
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none transition" 
            />
          </div>
        )}

        {paymentMethod === 'upi' && (
          <div className="mb-6">
            <input 
              type="text" 
              placeholder="Enter UPI ID (yourname@paytm)" 
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none transition" 
            />
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3">
          <button
            onClick={() => navigate(-1)}
            className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition flex items-center gap-2"
          >
            <ArrowLeft size={20} />
            Back
          </button>
          <button
            onClick={handlePayment}
            disabled={loading}
            className="flex-1 px-6 py-4 bg-gradient-to-r from-green-500 to-blue-600 text-white rounded-xl font-semibold text-lg hover:shadow-lg transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Processing...
              </>
            ) : (
              <>
                Pay ₹{amount}
              </>
            )}
          </button>
        </div>

        {/* Security Badge */}
        <div className="mt-6 text-center">
          <p className="text-xs text-gray-500 flex items-center justify-center gap-2">
            <span className="text-green-600">🔒</span>
            Secured by Razorpay (Demo Mode)
          </p>
        </div>
      </div>
    </div>
  );
};

export default Payment;

  /* 
  // FOR PRODUCTION - Real Razorpay Integration
  const handleRazorpayPayment = () => {
    const options = {
      key: 'YOUR_RAZORPAY_KEY_ID',
      amount: amount * 100,
      currency: 'INR',
      name: 'Event Registration',
      description: 'Event Ticket',
      order_id: orderId,
      handler: async function (response) {
        try {
          const result = await verifyPayment({
            bookingId: bookingData.bookingId,
            paymentId: response.razorpay_payment_id,
            orderId: response.razorpay_order_id,
            signature: response.razorpay_signature
          });
          
          if (result.success) {
            onComplete(result.booking);
          }
        } catch (error) {
          setError('Payment verification failed');
        }
      },
      prefill: {
        name: bookingData.name,
        contact: bookingData.phone
      },
      theme: {
        color: '#6366f1'
      }
    };

    const razorpay = new window.Razorpay(options);
    razorpay.open();
  };
  */