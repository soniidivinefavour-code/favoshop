import React, { useState } from "react";

export default function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });

  const [status, setStatus] = useState(null);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Basic validation: must have email OR phone
    if (!formData.email && !formData.phone) {
      alert("Please provide either a valid email or phone number.");
      return;
    }

    // Simple phone number validation (digits only, length check)
    if (formData.phone && !/^\d{7,15}$/.test(formData.phone)) {
      alert("Please enter a valid phone number (7 to 15 digits).");
      return;
    }

    // Prepare data for Formspree (or any email service)
    const data = {
      name: formData.name,
      email: formData.email || "No email provided",
      phone: formData.phone || "No phone provided",
      message: formData.message,
    };

    try {
      const response = await fetch("https://formspree.io/f/mvgdovbe", {
        // Replace with your Formspree form endpoint
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        setStatus("SUCCESS");
        alert("Message sent successfully! We'll get back to you soon.");
        setFormData({ name: "", email: "", phone: "", message: "" });
      } else {
        setStatus("ERROR");
        alert("Oops! Something went wrong. Please try again.");
      }
    } catch (error) {
      setStatus("ERROR");
      alert("Oops! Something went wrong. Please try again.");
    }
  };

  return (
    <section className="max-w-3xl mx-auto my-20 px-6">
      <h1 className="text-4xl font-bold text-yellow-600 mb-4">Contact Us</h1>
      <p className="text-gray-700 mb-6">
        Have a question? Send us a message and we'll get back to you.
      </p>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 bg-white p-6 rounded-lg shadow-sm"
        noValidate
      >
        <div>
          <label htmlFor="name" className="block text-sm font-semibold mb-1">
            Name
          </label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
            placeholder="Your name"
            required
          />
        </div>

        <div>
          <label htmlFor="email" className="block text-sm font-semibold mb-1">
            Email
          </label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
            placeholder="you@example.com"
          />
        </div>

        <div>
          <label htmlFor="phone" className="block text-sm font-semibold mb-1">
            Phone Number{" "}
            <span className="text-xs font-normal text-red-600">
              (Required if no email provided)
            </span>
          </label>
          <input
            type="tel"
            id="phone"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
            placeholder="e.g. 1234567890"
          />
          <p className="text-xs text-red-600 mt-1">
            Users with false phone numbers will be banned.
          </p>
        </div>

        <div>
          <label htmlFor="message" className="block text-sm font-semibold mb-1">
            Message
          </label>
          <textarea
            id="message"
            name="message"
            rows={5}
            value={formData.message}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
            placeholder="Your message"
            required
          />
        </div>

        <button
          type="submit"
          className="bg-yellow-600 text-white px-6 py-3 rounded hover:bg-yellow-500 transition"
        >
          Send Message
        </button>
      </form>
    </section>
  );
}
