import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

function useQuery() {
  return new URLSearchParams(useLocation().search);
}

export default function SearchResults({ products = [], addToCart }) {
  const query = useQuery();
  const q = (query.get('q') || '').trim();
  const navigate = useNavigate();

  const results = q
    ? products.filter((p) => {
        const s = (p.title + ' ' + (p.description || '')).toLowerCase();
        return s.includes(q.toLowerCase());
      })
    : [];

  return (
    <section className="max-w-7xl mx-auto my-14 px-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Search results for "{q}"</h1>
        <button
          onClick={() => navigate(-1)}
          className="text-sm text-blue-600 underline"
        >
          Back
        </button>
      </div>

      {q === '' ? (
        <p className="text-gray-600">Enter a search term to find products.</p>
      ) : results.length === 0 ? (
        <p className="text-gray-600">No products found for "{q}".</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {results.map((p) => (
            <div key={p.id} className="p-4 bg-white rounded-lg shadow-sm">
              <div className="h-48 bg-gray-100 rounded-md mb-3 flex items-center justify-center overflow-hidden">
                <img src={p.frontImage} alt={p.title} className="max-w-full max-h-full object-contain" />
              </div>
              <h3 className="font-semibold text-lg">{p.title}</h3>
              <p className="text-yellow-600 font-bold">${p.price}</p>
              <div className="mt-3 flex gap-2">
                <button
                  onClick={() => navigate(`/product/${p.id}`)}
                  className="px-3 py-2 border rounded text-sm"
                >
                  View
                </button>
                <button
                  onClick={() => addToCart(p.id)}
                  className="px-3 py-2 bg-yellow-600 text-white rounded text-sm flex items-center gap-2"
                >
                  <i className="fa-solid fa-cart-plus" aria-hidden="true"></i>
                  Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
