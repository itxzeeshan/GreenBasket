import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getMyStore, updateStore } from "../../api/store";
export default function StoreSettings() {
  const navigate = useNavigate();

  const [storeId, setStoreId] = useState(null); // comes from GET /stores/me
  const [form, setForm] = useState({
    name: "",
    description: "",
    address: "",
    logoUrl: "",
  });
  const [errors, setErrors] = useState({}); // field errors
  const [message, setMessage] = useState(""); // general error message
  const [saved, setSaved] = useState(false); // shows "Changes saved"
  const [loading, setLoading] = useState(true); // true while GET /stores/me runs
  const [saving, setSaving] = useState(false); // true while PATCH runs

  // Copy a store object from the API into the form fields
  function fillForm(store) {
    setForm({
      name: store.name ?? "",
      description: store.description ?? "",
      address: store.address ?? "",
      logoUrl: store.logoUrl ?? "",
    });
  }

  // Runs once when the page opens: load the vendor's store
  useEffect(() => {
    async function loadStore() {
      try {
        const data = await getMyStore(); // data = { store: {...} }
        setStoreId(data.store._id ?? data.store.id);
        fillForm(data.store);
      } catch (err) {
        if (err.status === 404) {
          navigate("/vendor/open-shop"); // no store yet
        } else if (err.status === 401) {
          navigate("/login");
        } else {
          setMessage("Could not load your store. Please try again.");
        }
      } finally {
        setLoading(false);
      }
    }
    loadStore();
  }, [navigate]);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setSaved(false); // hide the old "saved" message when user edits again
  }

  // Same quick checks as OpenShop
  function validate() {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = "Shop name is required";
    if (!form.address.trim()) newErrors.address = "Address is required";
    return newErrors;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");
    setSaved(false);

    const clientErrors = validate();
    setErrors(clientErrors);
    if (Object.keys(clientErrors).length > 0) return;

    const body = {
      name: form.name.trim(),
      description: form.description.trim(),
      address: form.address.trim(),
      logoUrl: form.logoUrl.trim(),
    };

    setSaving(true);
    try {
      const data = await updateStore(storeId, body); // PATCH /stores/:id
      fillForm(data.store); // sync the form with what the server saved
      setSaved(true);
    } catch (err) {
      if (err.status === 400) {
        setErrors(err.data?.errors || {});
        if (err.data?.message) setMessage(err.data.message);
      } else if (err.status === 401) {
        navigate("/login");
      } else if (err.status === 403) {
        setMessage("You are not allowed to edit this store.");
      } else {
        setMessage("Something went wrong. Please try again.");
      }
    } finally {
      setSaving(false);
    }
  }

  // Show a loading text instead of an empty form
  if (loading) {
    return <p className="text-sm text-slate-500">Loading your store...</p>;
  }

  const inputClass = "w-full rounded-md border px-3 py-2 text-sm";

  return (
    <div className="mx-auto max-w-lg rounded-xl border bg-white p-8">
      <h2 className="text-3xl font-bold">Store settings</h2>
      <p className="mb-6 mt-1 text-sm text-slate-500">
        Manage your public profile and store information.
      </p>

      {message && <p className="mb-4 text-sm text-red-600">{message}</p>}
      {saved && <p className="mb-4 text-sm text-emerald-700">Changes saved</p>}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium">Shop name</label>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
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
          disabled={saving}
          className="rounded-md bg-indigo-600 px-4 py-2 text-sm text-white disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save changes"}
        </button>
      </form>
    </div>
  );
}
