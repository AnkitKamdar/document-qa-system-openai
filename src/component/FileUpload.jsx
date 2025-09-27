// frontend/src/components/FileUpload.jsx
import React, { useState } from 'react';
import axios from 'axios';

const FileUpload = ({ onFileProcessed, implementation }) => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const getApiUrl = () => {
    return implementation === 'manual'
      ? 'http://localhost:5000/api'
      : 'http://localhost:5001/api';
  };

  const handleUpload = async () => {
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('document', file);

    try {
      const response = await axios.post(`${getApiUrl()}/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      onFileProcessed(response.data);
      alert('File uploaded successfully!');
    } catch (error) {
      console.error('Upload error:', error);
      alert('Upload failed!');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div style={{ padding: '20px', border: '1px solid #ccc', margin: '20px' }}>
      <h3>Upload Document</h3>
      <input
        type="file"
        accept=".txt,.pdf,.docx"
        onChange={handleFileChange}
      />
      <button
        onClick={handleUpload}
        disabled={!file || uploading}
        style={{ marginLeft: '10px', padding: '8px 16px' }}
      >
        {uploading ? 'Uploading...' : 'Upload'}
      </button>
    </div>
  );
};

export default FileUpload;