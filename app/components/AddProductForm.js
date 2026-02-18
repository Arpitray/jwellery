"use client";

import { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabase';

// â”€â”€â”€ Select options â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

const OPTIONS = {
  jewelleryType: ['Ring', 'Necklace', 'Bracelet', 'Earrings', 'Pendant', 'Bangle', 'Anklet', 'Brooch', 'Chain', 'Mangalsutra'],
  category: ['Gold', 'Silver', 'Diamond', 'Platinum', 'Gemstone', 'Pearl', 'Kundan', 'Polki', 'Meenakari', 'Antique'],
  style: ['Traditional', 'Modern', 'Fusion', 'Bridal', 'Casual', 'Festive', 'Minimalist', 'Statement', 'Temple', 'Indo-Western'],
  size: ['Free Size', 'XS', 'S', 'M', 'L', 'XL', '5', '6', '7', '8', '9', '10', '11', '12'],
  metalPurity: ['24K Gold', '22K Gold', '18K Gold', '14K Gold', '925 Silver', '950 Silver', '950 Platinum', '900 Platinum'],
};

// â”€â”€â”€ Icons â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

const PlusIcon = ({ className }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <line x1="12" y1="5" x2="12" y2="19"></line>
    <line x1="5" y1="12" x2="19" y2="12"></line>
  </svg>
);

const ChevronDownIcon = ({ className }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="m6 9 6 6 6-6"/>
  </svg>
);

const BUCKET = 'product-images';

// Reusable field components - defined OUTSIDE AddProductForm so React never
//     remounts them on re-render (which would cause inputs to lose focus mid-typing)

const FormSelect = ({ label, placeholder, name, value, onChange, options = [] }) => (
  <div className="mb-4">
    <label className="block text-sm text-gray-500 mb-1.5">{label}</label>
    <div className="relative">
      <select
        name={name}
        value={value}
        onChange={onChange}
        className="w-full appearance-none bg-white border border-gray-200 text-gray-700 py-3 px-4 pr-10 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-400 focus:border-gray-400"
      >
        <option value="" disabled>{placeholder}</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>{opt}</option>
        ))}
      </select>
      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-500">
        <ChevronDownIcon className="h-5 w-5" />
      </div>
    </div>
  </div>
);

const FormInput = ({ label, placeholder, name, value, onChange, type = "text", required }) => (
  <div className="mb-4">
    <label className="block text-sm text-gray-500 mb-1.5">{label}</label>
    <input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      required={required}
      className="w-full bg-white border border-gray-200 text-gray-700 py-3 px-4 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-400 focus:border-gray-400"
    />
  </div>
);

const FormInputSuffix = ({ label, placeholder, suffix, name, value, onChange, type = "text", step }) => (
  <div className="mb-4">
    <label className="block text-sm text-gray-500 mb-1.5">{label}</label>
    <div className="relative flex items-center">
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        step={step}
        className="w-full bg-white border border-gray-200 text-gray-700 py-3 px-4 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-400 focus:border-gray-400"
      />
      <div className="absolute right-0 top-0 bottom-0 flex items-center px-4 border-l border-gray-100 bg-gray-50 rounded-r-lg text-gray-500 text-sm font-medium">
        {suffix}
      </div>
    </div>
  </div>
);

const ToggleSwitch = ({ label, checked, onChange }) => (
  <div className="mb-4 flex items-center justify-between py-2">
    <label className="text-sm text-gray-500">{label}</label>
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900 ${checked ? 'bg-gray-900' : 'bg-gray-200'}`}
    >
      <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${checked ? 'translate-x-6' : 'translate-x-1'}`} />
    </button>
  </div>
);

// â”€â”€â”€ Main component â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

const AddProductForm = () => {
  const [loading, setLoading] = useState(false);
  const [uploadingIdx, setUploadingIdx] = useState(null);
  const [images, setImages] = useState([null, null, null, null]);
  const [formData, setFormData] = useState({
    title: '',
    jewelleryType: '',
    category: '',
    style: '',
    size: '',
    stockAvailable: false,
    makeToOrderDuration: '',
    metalPurity: '',
    netWeight: '',
    grossWeight: '',
    stoneWeight: '',
  });

  useEffect(() => {
    fetch('/api/setup-bucket').catch(() => {});
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleImageUpload = async (e, idx) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    setUploadingIdx(idx);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/upload-image', { method: 'POST', body: fd });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Upload failed');
      if (!json.publicUrl) throw new Error('No public URL returned - set the bucket to Public in Supabase Storage.');
      setImages(prev => {
        const copy = [...prev];
        copy[idx] = { filePath: json.filePath, publicUrl: json.publicUrl };
        return copy;
      });
    } catch (err) {
      console.error('Upload error', err);
      alert('Image upload failed: ' + err.message);
    } finally {
      setUploadingIdx(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const uploadedUrls = images.filter(it => it?.publicUrl).map(it => it.publicUrl);
      const res = await fetch('/api/create-product', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: formData.title,
          jewellery_type: formData.jewelleryType,
          category: formData.category,
          style: formData.style,
          size: formData.size,
          stock_available: formData.stockAvailable,
          make_to_order_duration: parseInt(formData.makeToOrderDuration) || 0,
          metal_purity: formData.metalPurity,
          net_weight: parseFloat(formData.netWeight) || 0,
          gross_weight: parseFloat(formData.grossWeight) || 0,
          stone_weight: parseFloat(formData.stoneWeight) || 0,
          images: uploadedUrls,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to save product');
      alert('Product added successfully!');
    } catch (error) {
      console.error('Error adding product:', error);
      alert('Failed to add product: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex justify-center p-4 md:p-8 font-sans">
      <div className="w-full max-w-md">

        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-2xl md:text-3xl font-serif text-gray-900 mb-2">Add Product</h1>
          <p className="text-sm text-gray-500">Add basic details so retailers understand the product clearly</p>
        </div>

        {/* Image Upload Grid */}
        <div className="grid grid-cols-4 gap-3 mb-8">
          {[0, 1, 2, 3].map((idx) => (
            <div key={idx} className="relative">
              <input
                id={`file-${idx}`}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleImageUpload(e, idx)}
              />
              <button
                type="button"
                onClick={() => document.getElementById(`file-${idx}`).click()}
                className="aspect-square w-full flex items-center justify-center rounded-lg border-2 border-dashed border-blue-200 bg-blue-50/50 hover:bg-blue-50 transition-colors group overflow-hidden"
              >
                {uploadingIdx === idx ? (
                  <span className="text-xs text-blue-400 animate-pulse">Uploading...</span>
                ) : images[idx]?.publicUrl ? (
                  <img
                    src={images[idx].publicUrl}
                    alt={`product-${idx + 1}`}
                    className="object-cover w-full h-full rounded-lg"
                  />
                ) : (
                  <div className="w-6 h-6 rounded-full border border-blue-500 flex items-center justify-center text-blue-500 group-hover:bg-blue-500 group-hover:text-white transition-colors">
                    <PlusIcon className="w-4 h-4" />
                  </div>
                )}
              </button>
            </div>
          ))}
        </div>

        {/* Form */}
        <form className="space-y-1" onSubmit={handleSubmit}>
          <FormInput
            label="Product title"
            placeholder="E.g. 22K Gold Temple Necklace"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
          />
          <FormSelect label="Jewellery type" placeholder="Select type" name="jewelleryType"
            value={formData.jewelleryType} onChange={handleChange} options={OPTIONS.jewelleryType} />
          <FormSelect label="Category" placeholder="Select category" name="category"
            value={formData.category} onChange={handleChange} options={OPTIONS.category} />
          <FormSelect label="Style" placeholder="Select style" name="style"
            value={formData.style} onChange={handleChange} options={OPTIONS.style} />
          <FormSelect label="Size" placeholder="Select size" name="size"
            value={formData.size} onChange={handleChange} options={OPTIONS.size} />

          <ToggleSwitch
            label="Stock Available"
            checked={formData.stockAvailable}
            onChange={(val) => setFormData(p => ({ ...p, stockAvailable: val }))}
          />

          <FormInputSuffix label="Make to order duration" placeholder="0" suffix="days"
            name="makeToOrderDuration" value={formData.makeToOrderDuration} type="number" onChange={handleChange} />

          <FormSelect label="Metal Purity" placeholder="Select purity" name="metalPurity"
            value={formData.metalPurity} onChange={handleChange} options={OPTIONS.metalPurity} />

          <FormInputSuffix label="Net weight" placeholder="0.00" suffix="g"
            name="netWeight" type="number" step="0.01" value={formData.netWeight} onChange={handleChange} />
          <FormInputSuffix label="Gross weight" placeholder="0.00" suffix="g"
            name="grossWeight" type="number" step="0.01" value={formData.grossWeight} onChange={handleChange} />
          <FormInputSuffix label="Stone weight" placeholder="0.00" suffix="g"
            name="stoneWeight" type="number" step="0.01" value={formData.stoneWeight} onChange={handleChange} />

          <div className="pt-6 pb-8">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gray-900 text-white font-medium py-3.5 px-4 rounded-lg hover:bg-gray-800 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900 disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Continue'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddProductForm;
