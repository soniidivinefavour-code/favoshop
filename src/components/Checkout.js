import React, { useState, useMemo, useEffect } from "react";
import { FlutterWaveButton, closePaymentModal } from "flutterwave-react-v3";

export default function Checkout({ cart, products, totalPrice }) {
  const [formData, setFormData] = useState({
    fullname: "",
    email: "",
    phone: "",
    currency: "",
  });

  const [convertedTotal, setConvertedTotal] = useState(totalPrice);
  const [rate, setRate] = useState(1);
  const [loadingRate, setLoadingRate] = useState(false);

  // Map of currencies to supported payment methods
  const paymentOptionsMap = {
    USD: "card, ussd, banktransfer, barter",
    GHS: "card, mobilemoneyghana, ussd, banktransfer, barter",
    UGX: "card, mobilemoneyuganda, ussd, banktransfer, barter",
    KES: "card, mobilemoneykenya, ussd, banktransfer, barter",
    RWF: "card, mobilemoneyrwanda, ussd, banktransfer, barter",
    XOF: "card, mobilemoneyci, ussd, banktransfer, barter",
    ZAR: "card, eft, banktransfer, barter",
    LRD: "card, mobilemoneyliberia, ussd, banktransfer, barter",
  };

  // Fallback manual rates (approximate, for when API doesn’t have it)
  const fallbackRates = {
    RWF: 1350,
    XOF: 600,
    LRD: 190,
    UGX: 3700,
    KES: 128,
    GHS: 15,
    ZAR: 18,
  };

  // Fetch exchange rate whenever currency changes
  useEffect(() => {
    const fetchRate = async () => {
      if (!formData.currency || formData.currency === "USD") {
        setRate(1);
        setConvertedTotal(totalPrice);
        return;
      }

      setLoadingRate(true);
      try {
        const res = await fetch(
          `https://api.exchangerate.host/convert?from=USD&to=${formData.currency}`
        );
        const data = await res.json();

        if (data.result) {
          setRate(data.result);
          setConvertedTotal(totalPrice * data.result);
        } else {
          // fallback if API doesn’t provide result
          const fallback = fallbackRates[formData.currency] || 1;
          setRate(fallback);
          setConvertedTotal(totalPrice * fallback);
        }
      } catch (error) {
        console.error("Error fetching exchange rate:", error);
        const fallback = fallbackRates[formData.currency] || 1;
        setRate(fallback);
        setConvertedTotal(totalPrice * fallback);
      } finally {
        setLoadingRate(false);
      }
    };

    fetchRate();
  }, [formData.currency, totalPrice]);

  const handleChange = (e) =>
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const productNames = useMemo(() => {
    return cart
      .map((id) => products.find((p) => p.id === id))
      .filter(Boolean)
      .map((p) => p.title)
      .join(", ");
  }, [cart, products]);

  const isPaymentDisabled = !formData.currency || cart.length === 0;

  const config = {
    public_key: "FLWPUBK_TEST-13a4bbe33b7c2ee8bfd9e527ae1d49c2-X",
    tx_ref: Date.now(),
    amount: convertedTotal.toFixed(2),
    currency: formData.currency || "USD",
    payment_options:
      paymentOptionsMap[formData.currency] || "card, ussd, banktransfer, barter",
    customer: {
      email: formData.email,
      phonenumber: formData.phone,
      name: formData.fullname,
    },
    customizations: {
      title: "My Store Checkout",
      description: `Payment for: ${productNames}`,
      logo: "/logo.png",
    },
  };

  const handleFlutterwaveSuccess = (response) => {
    alert("Payment successful! Transaction ID: " + response.transaction_id);
    closePaymentModal();
  };

  const handleFlutterwaveClose = () => {
    console.log("Payment modal closed.");
  };

  return (
    <div className="max-w-7xl mx-auto p-6 md:p-12 flex flex-col md:flex-row gap-10">
      {/* Left: Checkout Form */}
      <div className="flex-1 bg-gray-50 p-8 rounded-lg shadow-md">
        <h1 className="text-3xl font-bold mb-6 text-yellow-600">Checkout</h1>

        <form
          onSubmit={(e) => e.preventDefault()}
          className="space-y-5"
          aria-label="Checkout form"
        >
          <div>
            <label htmlFor="fullname" className="block font-semibold mb-1">
              Full Name
            </label>
            <input
              type="text"
              name="fullname"
              id="fullname"
              required
              value={formData.fullname}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-md p-2"
              placeholder="John Doe"
            />
          </div>

          <div>
            <label htmlFor="email" className="block font-semibold mb-1">
              Email Address
            </label>
            <input
              type="email"
              name="email"
              id="email"
              required
              value={formData.email}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-md p-2"
              placeholder="john@example.com"
            />
          </div>

          <div>
            <label htmlFor="phone" className="block font-semibold mb-1">
              Phone Number
            </label>
            <input
              type="tel"
              name="phone"
              id="phone"
              required
              value={formData.phone}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-md p-2"
              placeholder="+1234567890"
            />
          </div>

          <div>
            <label htmlFor="currency" className="block font-semibold mb-1">
              Select Currency
            </label>
            <select
              name="currency"
              id="currency"
              value={formData.currency}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-md p-2"
            >
              <option value="" disabled>
                -- Select Currency --
              </option>
              <option value="USD">USD - US Dollar</option>
              <option value="GHS">GHS - Ghana Cedi</option>
              <option value="UGX">UGX - Ugandan Shilling</option>
              <option value="KES">KES - Kenyan Shilling</option>
              <option value="RWF">RWF - Rwandan Franc</option>
              <option value="XOF">XOF - West African CFA Franc</option>
              <option value="ZAR">ZAR - South African Rand</option>
              <option value="LRD">LRD - Liberian Dollar</option>
            </select>
          </div>
        </form>
      </div>

      {/* Right: Order Summary */}
      <div className="w-full md:w-96 bg-white p-8 rounded-lg shadow-md flex flex-col justify-between">
        <div>
          <h2 className="text-xl font-semibold mb-4">Order Summary</h2>
          {loadingRate && (
            <p className="text-yellow-600 mb-3 text-sm">
              Converting to {formData.currency}...
            </p>
          )}
          <ul className="divide-y divide-gray-300 mb-6">
            {cart.length === 0 && (
              <p className="text-gray-500">No items in cart.</p>
            )}
            {cart.map((id, idx) => {
              const p = products.find((pr) => pr.id === id);
              if (!p) return null;

              const convertedPrice = (p.price * rate).toFixed(2);

              return (
                <li key={idx} className="py-3 flex gap-3 items-center">
                  <img
                    src={p.image}
                    alt={p.title}
                    className="w-16 h-16 object-cover rounded"
                  />
                  <div className="flex flex-col flex-1">
                    <span className="font-semibold">{p.title}</span>
                    <span className="text-yellow-600 font-bold">
                      {formData.currency || "USD"} {convertedPrice}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="flex justify-between font-bold text-lg mb-6">
            <span>Total:</span>
            <span>
              {formData.currency || "USD"} {convertedTotal.toFixed(2)}
            </span>
          </div>
        </div>

        <FlutterWaveButton
          className={`w-full py-3 rounded-lg font-semibold text-white transition cursor-pointer ${
            isPaymentDisabled
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-yellow-600 hover:bg-yellow-500"
          }`}
          {...config}
          callback={handleFlutterwaveSuccess}
          onClose={handleFlutterwaveClose}
          disabled={isPaymentDisabled}
          text="Pay Now"
        />
      </div>
    </div>
  );
}
