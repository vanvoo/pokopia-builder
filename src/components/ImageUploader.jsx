import { useRef, useState } from 'react';

export default function ImageUploader({ onImageSelected }) {
  const [isDragging, setIsDragging] = useState(false);
  const [preview, setPreview] = useState(null);
  const inputRef = useRef(null);

  const handleFile = (file) => {
    if (!file || !file.type.startsWith('image/')) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target.result;
      setPreview(dataUrl);
      const [header, base64] = dataUrl.split(',');
      const mediaType = header.match(/data:([^;]+);/)[1];
      onImageSelected({ base64, mediaType });
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const handleClear = (e) => {
    e.stopPropagation();
    setPreview(null);
    onImageSelected(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div
      className={`uploader ${isDragging ? 'dragging' : ''} ${preview ? 'has-preview' : ''}`}
      onDrop={handleDrop}
      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
      onDragLeave={() => setIsDragging(false)}
      onClick={() => !preview && inputRef.current?.click()}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={(e) => handleFile(e.target.files[0])}
      />
      {preview ? (
        <div className="preview-container">
          <img src={preview} alt="Uploaded environment" className="preview-image" />
          <button className="change-btn" onClick={handleClear}>
            Change Image
          </button>
        </div>
      ) : (
        <div className="upload-prompt">
          <span className="upload-icon">🖼️</span>
          <p>Drop an image here or click to browse</p>
          <p className="upload-hint">Supports JPG, PNG, WebP</p>
        </div>
      )}
    </div>
  );
}
