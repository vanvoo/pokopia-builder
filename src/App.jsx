import { useState } from 'react';
import ImageUploader from './components/ImageUploader.jsx';
import RecipeResults from './components/RecipeResults.jsx';
import { BLOCKS } from './data/blocks.js';
import './App.css';

export default function App() {
  const [selectedImage, setSelectedImage] = useState(null);
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleAnalyze = async () => {
    if (!selectedImage) return;

    setLoading(true);
    setError(null);
    setRecipe(null);

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: selectedImage.base64,
          mediaType: selectedImage.mediaType,
          blocks: BLOCKS,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error ?? 'Analysis failed');
      }

      setRecipe(data.recipe);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>Pokopia Builder</h1>
        <p>Upload an environment screenshot to get your block recipe</p>
      </header>

      <main className="app-main">
        <section className="upload-section">
          <ImageUploader onImageSelected={setSelectedImage} />
          <button
            className="analyze-btn"
            onClick={handleAnalyze}
            disabled={!selectedImage || loading}
          >
            {loading ? 'Analyzing…' : 'Analyze Environment'}
          </button>
        </section>

        <section className="results-section">
          <RecipeResults recipe={recipe} loading={loading} error={error} />
        </section>
      </main>
    </div>
  );
}
