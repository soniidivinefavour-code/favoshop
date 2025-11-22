import React from 'react';
import { Link } from 'react-router-dom';

export default function Accessory() {
  return (
    <section className="max-w-7xl mx-auto my-20 px-6">
      <h1 className="text-4xl font-bold text-yellow-600 mb-4">Accessories</h1>
      <p className="text-gray-700 mb-6">Small items to complete your look.</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {["Cap","Belt","Socks"].map((name, idx) => (
          <div key={idx} className="p-6 bg-white rounded-lg shadow-sm">
            <div className="h-44 bg-gray-100 rounded-md mb-4 flex items-center justify-center">{name}</div>
            <h3 className="font-semibold">{name}</h3>
            <p className="text-yellow-600 font-bold mt-2">$19.00</p>
            <Link to="/" className="inline-block mt-4 text-sm text-blue-600 underline">Back to shop</Link>
          </div>
        ))}
      </div>
    </section>
  );
}
