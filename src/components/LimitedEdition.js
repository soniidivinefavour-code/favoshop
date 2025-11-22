import React from "react";

export default function LimitedEdition({ products, addToCart }) {
  const limitedProductId = 2; // Your limited edition product ID
  const product = products.find((p) => p.id === limitedProductId);

  if (!product) {
    return (
      <section
        aria-label="Limited Edition unavailable"
        className="max-w-4xl mx-auto my-20 px-6 text-center"
      >
        <h1 className="text-4xl font-bold text-yellow-600 mb-6">Limited Edition</h1>
        <p className="text-gray-600 text-lg">
          Sorry, this exclusive item is not available right now.
        </p>
      </section>
    );
  }

  return (
    <section aria-labelledby="limited-edition-title" className="max-w-4xl mx-auto my-20 px-6">
      <h1
        id="limited-edition-title"
        className="text-4xl font-extrabold text-yellow-600 mb-10 tracking-wide text-center"
      >
        Limited Edition
      </h1>

      <p className="text-gray-700 mb-12 max-w-2xl mx-auto text-center text-lg leading-relaxed">
        This is a special white tee with bright blue and pink text — designed to stand out and
        make you feel unique. Available only for a short time.
      </p>

      <div
        className="flex flex-col md:flex-row items-center gap-12 p-10 rounded-3xl
          bg-white bg-opacity-20 backdrop-blur-md
          border border-yellow-400 shadow-lg
          max-w-4xl mx-auto
          transition-shadow duration-300 hover:shadow-yellow-400/50"
      >
        {/* Product Image */}
        <div
          className="flex-shrink-0 w-full md:w-1/2 h-80 rounded-xl flex items-center justify-center
            bg-gradient-to-tr from-yellow-100/50 to-yellow-200/20
            border border-yellow-300 shadow-md overflow-hidden
            transition-transform duration-300 hover:scale-105"
          aria-label={`Image of ${product.title}`}
        >
          <img
            src={product.frontImage || '/images/placeholder.png'}
            alt={product.title}
            className="max-h-full max-w-full object-contain select-none"
            loading="lazy"
            draggable={false}
          />
        </div>

        {/* Product Details */}
        <div className="md:w-1/2 text-center md:text-left">
          <h2 className="text-3xl font-bold mb-4 text-gray-900 drop-shadow-sm">{product.title}</h2>
          <p className="text-gray-700 mb-10 leading-relaxed">{product.description}</p>
          <p className="text-yellow-600 text-4xl font-extrabold mb-10 drop-shadow-md">
            ${
              typeof product.price === 'number'
                ? product.price.toFixed(2)
                : Number(product.price || 0).toFixed(2)
            }
          </p>

          <button
            type="button"
            onClick={() => addToCart?.(product.id)}
            className="w-full md:w-auto px-14 py-4 bg-yellow-600 hover:bg-yellow-500
              focus:outline-none focus:ring-4 focus:ring-yellow-400 focus:ring-opacity-75
              text-white font-semibold rounded-full shadow-xl
              transition-transform duration-300 hover:scale-105"
            aria-label={`Add ${product.title} to cart`}
          >
            <i className="fa-solid fa-cart-plus mr-2" aria-hidden="true"></i>
            Add to Cart
          </button>
        </div>
      </div>
    </section>
  );
}
