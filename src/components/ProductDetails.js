import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

const ProductDetails = ({ products, addToCart }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const product = products.find((p) => p.id === parseInt(id));

  const [size, setSize] = useState("M");

  if (!product)
    return (
      <div className="text-center py-20">
        <p>Product not found.</p>
      </div>
    );

  return (
    <div className="max-w-5xl mx-auto px-6 py-20 flex flex-col md:flex-row gap-10">
      <div className="flex-1 flex justify-center">
        <img
          src={product.frontImage}
          alt={product.title}
          className="max-h-[450px] rounded-xl object-contain"
        />
      </div>

      <div className="flex-1 space-y-5">
        <h2 className="text-3xl font-semibold">{product.title}</h2>
        <p className="text-yellow-700 text-2xl font-medium">${product.price}</p>
        <p className="text-gray-700 leading-relaxed">{product.description}</p>

        <div>
          <label className="font-semibold mb-2 block">Select Size:</label>
          <select
            value={size}
            onChange={(e) => setSize(e.target.value)}
            className="border rounded px-3 py-2 text-gray-800"
          >
            {["S", "M", "L", "XL"].map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="flex gap-4">
          <button
            onClick={() => {
              addToCart(product.id, size);
              navigate("/");
            }}
            className="px-8 py-3 bg-yellow-600 text-white rounded-full font-semibold hover:bg-yellow-500 transition"
          >
            Add to Cart
          </button>
          <button
            onClick={() => navigate(-1)}
            className="px-8 py-3 border border-gray-400 rounded-full font-semibold hover:bg-gray-100 transition"
          >
            Back
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
