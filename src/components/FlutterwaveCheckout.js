import React from "react";
import { useFlutterwave, closePaymentModal } from "flutterwave-react-v3";

export default function FlutterwaveCheckout({ cartProducts, totalAmount }) {
  // cartProducts: array of { id, title, price, frontImage }
  // totalAmount: number

  const config = {
    public_key: "FLWPUBK_TEST-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx-X", // Replace with your Flutterwave test public key
    tx_ref: Date.now(),
    amount: totalAmount,
    currency: "USD",
    payment_options: "mobilemoneyrw,mobilemoneylb",
    customer: {
      email: "customer@example.com", // You can make this dynamic
      phone_number: "250700000000", // Dummy Rwanda number
      name: "John Doe",
    },
    customizations: {
      title: "Your Store Checkout",
      description: "Payment for items in cart",
      logo: "https://yourstore.com/logo.png", // optional
    },
  };

  const handleFlutterPayment = useFlutterwave(config);

  const onClickPay = () => {
    handleFlutterPayment({
      callback: (response) => {
        console.log(response);
        if (response.status === "successful") {
          alert("Payment Successful! Thank you.");
          closePaymentModal(); // closes modal programmatically
          // You can also redirect or clear cart here
        } else {
          alert("Payment not successful. Please try again.");
          closePaymentModal();
        }
      },
      onClose: () => {
        console.log("Payment closed.");
      },
    });
  };

  return (
    <div className="max-w-4xl mx-auto p-6 border rounded-lg shadow-md bg-white">
      <h2 className="text-2xl font-semibold mb-4">Order Summary</h2>

      {/* Show Cart Products */}
      <div className="mb-6">
        {cartProducts.length === 0 ? (
          <p>Your cart is empty.</p>
        ) : (
          <ul>
            {cartProducts.map((item) => (
              <li
                key={item.id}
                className="flex items-center gap-4 mb-3 border-b pb-3"
              >
                <img
                  src={item.frontImage}
                  alt={item.title}
                  className="w-16 h-16 object-contain rounded"
                />
                <div>
                  <p className="font-semibold">{item.title}</p>
                  <p className="text-yellow-700">${item.price}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Total */}
      <div className="mb-6 flex justify-between text-lg font-semibold border-t pt-4">
        <span>Total</span>
        <span>${totalAmount.toFixed(2)}</span>
      </div>

      {/* Payment Options Info */}
      <div className="mb-4 text-gray-700">
        <p>
          Available Payment Methods:{" "}
          <strong>Mobile Money Rwanda</strong> and{" "}
          <strong>Mobile Money Liberia</strong>.
        </p>
        <p className="text-sm italic text-gray-500">
          Note: This is a test integration using Flutterwave sandbox.
        </p>
      </div>

      {/* Pay Button */}
      <button
        onClick={onClickPay}
        className="w-full bg-yellow-600 hover:bg-yellow-500 text-white py-3 rounded-lg font-semibold transition"
      >
        Pay Now
      </button>
    </div>
  );
}
