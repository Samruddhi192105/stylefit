"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  Check,
  ImagePlus,
  Info,
  Pencil,
  Shirt,
  Trash2,
  Upload,
  X,
} from "lucide-react";

const categories = [
  ["TOPS", "Tops"],
  ["BOTTOMS", "Bottoms"],
  ["DRESSES", "Dresses"],
  ["SHOES", "Shoes"],
  ["ACCESSORIES", "Accessories"],
  ["OTHER", "Other"],
];
const maxImageBytes = 8 * 1024 * 1024;
const allowedExtensions = [".jpg", ".jpeg", ".png", ".webp"];
const allowedMimeTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
const categoryNames = Object.fromEntries(categories);

function uploadWithProgress(formData, onProgress) {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open("POST", "/api/wardrobe");
    request.upload.addEventListener("progress", (event) => {
      if (event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    });
    request.addEventListener("load", () => {
      let data = {};
      try {
        data = JSON.parse(request.responseText);
      } catch {
        data = {};
      }
      resolve({ status: request.status, data });
    });
    request.addEventListener("error", () => reject(new Error("Unable to reach the server.")));
    request.addEventListener("abort", () => reject(new Error("Upload was cancelled.")));
    request.send(formData);
  });
}

export default function WardrobePage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState("OTHER");
  const [filter, setFilter] = useState("ALL");
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [editingItem, setEditingItem] = useState(null);
  const [editDraft, setEditDraft] = useState({ name: "", category: "OTHER" });
  const [savingItemId, setSavingItemId] = useState("");
  const [deletingItemId, setDeletingItemId] = useState("");
  const fileInputRef = useRef(null);
  const formRef = useRef(null);

  useEffect(() => {
    let active = true;
    async function loadWardrobe() {
      try {
        const response = await fetch("/api/wardrobe", { cache: "no-store" });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Unable to load your wardrobe.");
        if (active) setItems(result.items);
      } catch (error) {
        if (active) setPageError(error.message || "Unable to load your wardrobe.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadWardrobe();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!previewUrl) return undefined;
    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  function chooseFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    const extension = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
    if (!allowedExtensions.includes(extension) || !allowedMimeTypes.includes(file.type)) {
      setMessage("Choose a JPG, JPEG, PNG, or WEBP image.");
      setMessageType("error");
      setSelectedFile(null);
      setPreviewUrl("");
      event.target.value = "";
      return;
    }
    if (file.size === 0 || file.size > maxImageBytes) {
      setMessage("Choose an image that is larger than 0 bytes and no more than 8 MB.");
      setMessageType("error");
      setSelectedFile(null);
      setPreviewUrl("");
      event.target.value = "";
      return;
    }

    setMessage("");
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  function clearSelectedFile() {
    setSelectedFile(null);
    setPreviewUrl("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function submitUpload(event) {
    event.preventDefault();
    if (!selectedFile) {
      setMessage("Choose a clothing photo before uploading.");
      setMessageType("error");
      return;
    }

    setUploading(true);
    setUploadProgress(0);
    setMessage("");
    try {
      const formData = new FormData(formRef.current);
      const result = await uploadWithProgress(formData, setUploadProgress);
      if (result.status < 200 || result.status >= 300) {
        throw new Error(result.data.error || "Unable to upload this clothing item.");
      }

      setItems((currentItems) => [result.data.item, ...currentItems]);
      setMessage("Clothing item added to your wardrobe.");
      setMessageType("success");
      setSelectedFile(null);
      setPreviewUrl("");
      setName("");
      setCategory("OTHER");
      setUploadProgress(100);
      formRef.current?.reset();
    } catch (error) {
      setMessage(error.message || "Upload failed. Please try again.");
      setMessageType("error");
    } finally {
      setUploading(false);
    }
  }

  async function saveDetails(event, itemId) {
    event.preventDefault();
    setSavingItemId(itemId);
    setMessage("");
    try {
      const response = await fetch(`/api/wardrobe/${encodeURIComponent(itemId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editDraft),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to update this item.");

      setItems((currentItems) =>
        currentItems.map((item) => (item.id === itemId ? result.item : item)),
      );
      setEditingItem(null);
      setMessage("Clothing details updated.");
      setMessageType("success");
    } catch (error) {
      setMessage(error.message || "Unable to update this item.");
      setMessageType("error");
    } finally {
      setSavingItemId("");
    }
  }

  async function deleteItem(item) {
    if (!window.confirm(`Delete ${item.name || categoryNames[item.category]} from your wardrobe?`)) {
      return;
    }

    setDeletingItemId(item.id);
    setMessage("");
    try {
      const response = await fetch(`/api/wardrobe/${encodeURIComponent(item.id)}`, {
        method: "DELETE",
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to delete this item.");

      setItems((currentItems) => currentItems.filter((currentItem) => currentItem.id !== item.id));
      setMessage("Clothing item deleted.");
      setMessageType("success");
    } catch (error) {
      setMessage(error.message || "Unable to delete this item.");
      setMessageType("error");
    } finally {
      setDeletingItemId("");
    }
  }

  function startEditing(item) {
    setEditingItem(item.id);
    setEditDraft({ name: item.name || "", category: item.category });
  }

  const visibleItems =
    filter === "ALL" ? items : items.filter((item) => item.category === filter);

  return (
    <section className="page-content">
      <div className="page-heading">
        <div>
          <div className="eyebrow"><Shirt size={14} /> YOUR CLOTHING COLLECTION</div>
          <h1>My <em>Wardrobe.</em></h1>
          <p>
            Keep your clothing photos organized and ready for your next look.
            {" "}{items.length} {items.length === 1 ? "item" : "items"}.
          </p>
        </div>
      </div>

      {message && (
        <div className="notice" role={messageType === "error" ? "alert" : "status"}>
          <Info size={16} /><span>{message}</span>
        </div>
      )}
      {pageError && (
        <div className="notice" role="alert"><Info size={16} /><span>{pageError}</span></div>
      )}

      <section className="panel profile-panel" aria-labelledby="wardrobe-upload-title">
        <div className="panel-heading">
          <div className="step-number">01</div>
          <div>
            <h2 id="wardrobe-upload-title">Add a clothing photo</h2>
            <p>JPG, JPEG, PNG, or WEBP · Maximum 8 MB</p>
          </div>
        </div>
        <form ref={formRef} onSubmit={submitUpload}>
          <input
            ref={fileInputRef}
            className="wardrobe-file-input"
            type="file"
            name="photo"
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            onChange={chooseFile}
            disabled={uploading}
            hidden
          />
          <div className="wardrobe-upload-photo">
            {previewUrl ? (
              <Image
                className="wardrobe-upload-preview"
                src={previewUrl}
                alt="Preview of the clothing photo to upload"
                width={160}
                height={160}
                unoptimized
              />
            ) : (
              <div className="wardrobe-upload-placeholder" aria-hidden="true">
                <ImagePlus size={27} />
              </div>
            )}
            <div className="wardrobe-upload-copy">
              <strong>{selectedFile ? selectedFile.name : "Choose a clothing photo"}</strong>
              <span>JPG, JPEG, PNG, or WEBP · Maximum 8 MB</span>
              <div className="wardrobe-upload-actions">
                <button
                  className="btn-secondary"
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                >
                  <Upload size={15} /> {selectedFile ? "Change photo" : "Choose photo"}
                </button>
                {selectedFile && (
                  <button
                    className="btn-secondary"
                    type="button"
                    onClick={clearSelectedFile}
                    disabled={uploading}
                  >
                    <X size={15} /> Remove
                  </button>
                )}
              </div>
            </div>
          </div>
          <div className="profile-fields">
            <label>
              Clothing name (optional)
              <input
                type="text"
                name="name"
                maxLength={100}
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="e.g. Linen summer shirt"
                disabled={uploading}
              />
            </label>
            <label className="fit-select">
              Category
              <select
                name="category"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                disabled={uploading}
              >
                {categories.map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </label>
          </div>

          {uploading && (
            <p className="file-hint" role="status">Uploading clothing photo: {uploadProgress}%</p>
          )}
          <div className="profile-actions">
            <button className="btn-primary" type="submit" disabled={uploading || !selectedFile}>
              <Upload size={16} /> {uploading ? "Uploading..." : "Add to wardrobe"}
            </button>
          </div>
        </form>
      </section>

      <div className="page-heading">
        <div>
          <div className="eyebrow">YOUR COLLECTION</div>
          <h1>Clothing items</h1>
        </div>
      </div>
      <div className="photo-tabs" aria-label="Filter clothing by category">
        <button
          type="button"
          className={filter === "ALL" ? "selected" : ""}
          onClick={() => setFilter("ALL")}
        >
          All
        </button>
        {categories.map(([value, label]) => (
          <button
            type="button"
            key={value}
            className={filter === value ? "selected" : ""}
            onClick={() => setFilter(value)}
          >
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="panel empty-result" role="status">Loading your wardrobe...</div>
      ) : visibleItems.length === 0 ? (
        <div className="panel empty-result">
          <Shirt size={24} />
          <h3>{items.length === 0 ? "Your wardrobe is ready" : "No items in this category"}</h3>
          <p>
            {items.length === 0
              ? "Add your first clothing photo above to start building your collection."
              : "Try another category or add a new clothing item."}
          </p>
        </div>
      ) : (
        <div className="studio-grid">
          {visibleItems.map((item) => (
            <article className="panel profile-panel" key={item.id}>
              <a
                className="person-dropzone"
                href={item.imageUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open ${item.name || categoryNames[item.category]} image in a new tab`}
              >
                <Image
                  className="person-preview"
                  src={item.imageUrl}
                  alt={item.name || categoryNames[item.category]}
                  width={560}
                  height={560}
                  loading="lazy"
                  unoptimized
                />
              </a>
              <div className="panel-heading">
                <div>
                  <h2>{item.name || categoryNames[item.category]}</h2>
                  <p>{categoryNames[item.category]} · Added {new Date(item.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
              <div>
                {editingItem === item.id ? (
                  <form onSubmit={(event) => saveDetails(event, item.id)}>
                    <div className="profile-fields">
                      <label>
                        Clothing name
                        <input
                          type="text"
                          maxLength={100}
                          value={editDraft.name}
                          onChange={(event) => setEditDraft((draft) => ({ ...draft, name: event.target.value }))}
                          placeholder="Clothing name"
                        />
                      </label>
                      <label className="fit-select">
                        Category
                        <select
                          value={editDraft.category}
                          onChange={(event) => setEditDraft((draft) => ({ ...draft, category: event.target.value }))}
                        >
                          {categories.map(([value, label]) => (
                            <option key={value} value={value}>{label}</option>
                          ))}
                        </select>
                      </label>
                    </div>
                    <div className="profile-actions">
                      <button className="btn-primary" type="submit" disabled={savingItemId === item.id}>
                        <Check size={14} /> {savingItemId === item.id ? "Saving..." : "Save"}
                      </button>
                      <button className="btn-secondary" type="button" onClick={() => setEditingItem(null)}>
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className="profile-actions">
                      <button className="btn-secondary" type="button" onClick={() => startEditing(item)}>
                        <Pencil size={14} /> Edit
                      </button>
                      <button
                        className="btn-secondary"
                        type="button"
                        onClick={() => deleteItem(item)}
                        disabled={deletingItemId === item.id}
                      >
                        <Trash2 size={14} />
                        {deletingItemId === item.id ? "Deleting..." : "Delete"}
                      </button>
                    </div>
                  </>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
