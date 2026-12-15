import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createStore, getMyStore } from "../../api/store";

export default function OpenShop() {
  const navigate = useNavigate();

  // One state object for all the form fields
  const [form, setForm] = useState({
    name: "",
    description: "",
    address: "",
    logoUrl: "",
  });
  const [errors, setErrors] = useState({}); // field errors, e.g. { name: "Required" }
  const [message, setMessage] = useState(""); // general error message
  const [alreadyHasShop, setAlreadyHasShop] = useState(false); // true on 409
  const [loading, setLoading] = useState(false);

  // Runs on every keystroke: updates only the field that changed
  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  // Quick client-side check. Server validation is still the real one.
  function validate() {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = "Shop name is required";
    if (!form.address.trim()) newErrors.address = "Address is required";
    return newErrors;
  }

  async function handleSubmit(e) {
    e.preventDefault(); // stop the browser from reloading the page
    setMessage("");

    const clientErrors = validate();
    setErrors(clientErrors);
    if (Object.keys(clientErrors).length > 0) return; // stop, form stays filled

    // Build the body: trim text, skip empty optional fields.
    // Never send userId or _id, the server takes it from the JWT.
    const body = {
      name: form.name.trim(),
      address: form.address.trim(),
    };
    if (form.description.trim()) body.description = form.description.trim();
    if (form.logoUrl.trim()) body.logoUrl = form.logoUrl.trim();

    setLoading(true); // disables the button so no double submit
    try {
      await createStore(body); // 201 = success
      await getMyStore(); // refetch BEFORE navigating (avoids redirect loop later)
      navigate("/vendor");
    } catch (err) {
      if (err.status === 400) {
        // Show server field errors, keep what the user typed
        setErrors(err.data?.errors || {});
        if (err.data?.message) setMessage(err.data.message);
      } else if (err.status === 409) {
        setAlreadyHasShop(true);
      } else if (err.status === 401) {
        navigate("/login");
      } else {
        setMessage(
          "Something went wrong. Please check your connection and try again.",
        );
      }
    } finally {
      setLoading(false); // always re-enable the button
    }
  }

  const inputClass = "w-full rounded-md border px-3 py-2 text-sm";

  return (
    <div className="mx-auto max-w-lg rounded-xl border bg-white p-8">
      <h2 className="text-3xl font-bold">Open your shop</h2>
      <p className="mb-6 mt-1 text-sm text-slate-500">
        Enter your shop details to get started. One shop per vendor.
      </p>

      {alreadyHasShop && (
        <p className="mb-4 rounded-md bg-amber-50 p-3 text-sm">
          You already have a shop.{" "}
          <Link to="/vendor/settings" className="font-semibold underline">
            Go to settings
          </Link>
        </p>
      )}

      {message && <p className="mb-4 text-sm text-red-600">{message}</p>}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium">Shop name</label>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="e.g. Green Valley Farms"
            className={inputClass}
          />
          {errors.name && (
            <p className="mt-1 text-xs text-red-600">{errors.name}</p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Description</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={4}
            placeholder="Tell customers about your products and mission..."
            className={inputClass}
          />
          {errors.description && (
            <p className="mt-1 text-xs text-red-600">{errors.description}</p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">
            Business address
          </label>
          <input
            name="address"
            value={form.address}
            onChange={handleChange}
            placeholder="123 Farm Road, Valley Stream"
            className={inputClass}
          />
          {errors.address && (
            <p className="mt-1 text-xs text-red-600">{errors.address}</p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">
            Logo URL (optional)
          </label>
          <input
            name="logoUrl"
            value={form.logoUrl}
            onChange={handleChange}
            placeholder="https://..."
            className={inputClass}
          />
          {errors.logoUrl && (
            <p className="mt-1 text-xs text-red-600">{errors.logoUrl}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="rounded-md bg-indigo-600 px-4 py-2 text-sm text-white disabled:opacity-50"
        >
          {loading ? "Creating..." : "Create shop"}
        </button>
      </form>
    </div>
  );
}
