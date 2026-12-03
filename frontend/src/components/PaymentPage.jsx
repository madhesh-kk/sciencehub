import React, { useState, useEffect } from "react";

export default function PaymentPage({ address, amount, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Load Razorpay script dynamically
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onerror = () => {
      setError("Failed to load Razorpay. Please refresh the page.");
    };
    document.head.appendChild(script);
    
    return () => {
      document.head.removeChild(script);
    };
  }, []);

  const handleRazorpay = async () => {
    setError(null);
    setLoading(true);

    try {
      if (!window.Razorpay) {
        throw new Error("Razorpay SDK not loaded. Please refresh the page.");
      }

      const razorpayKey = import.meta.env.VITE_RAZORPAY_KEY;
      if (!razorpayKey) {
        throw new Error("Razorpay key not configured");
      }

      if (!amount || amount <= 0) {
        throw new Error("Invalid payment amount");
      }

      console.log("Initiating Razorpay payment with key:", razorpayKey.substring(0, 15) + "...");

      const options = {
        key: razorpayKey,
        amount: Math.round(amount * 100),
        currency: "INR",
        name: "ScienceHub",
        description: "Order Payment",
        prefill: {
          name: address?.name || "Customer",
          contact: address?.phone || "",
          email: address?.email || "",
        },
        theme: {
          color: "#d97757",
        },
        handler: function (response) {
          console.log("Payment success:", response);
          setLoading(false);
          if (onSuccess) {
            onSuccess(response);
          }
        },
        modal: {
          ondismiss: function () {
            console.log("Payment modal closed");
            setLoading(false);
            setError("Payment cancelled");
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", function (response) {
        console.error("Payment failed:", response.error);
        setLoading(false);
        setError(`Payment failed: ${response.error.description}`);
      });
      
      rzp.open();
    } catch (err) {
      console.error("Razorpay error:", err);
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white p-6 rounded-lg shadow">
      <h3 className="text-xl font-bold mb-4">Confirm & Pay</h3>
      
      {error && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">
          {error}
        </div>
      )}
      
      <div className="mb-4">
        <p className="text-sm text-gray-600">
          <b>Deliver to:</b> {address?.name}, {address?.street}, {address?.city} - {address?.pincode} ({address?.phone})
        </p>
        <p className="mt-2">
          <b>Total Amount: ₹{amount}</b>
        </p>
      </div>
      
      <button 
        onClick={handleRazorpay} 
        disabled={loading}
        className="w-full bg-green-500 text-white px-4 py-3 rounded font-bold hover:bg-green-600 disabled:bg-gray-400"
      >
        {loading ? "Processing..." : "Pay with Razorpay"}
      </button>
      
      <p className="text-xs text-gray-500 mt-2">
        Test card: 4111 1111 1111 1111 | Expiry: 12/25 | CVV: 123
      </p>
    </div>
  );
}
