function blockImagePath(name) {
  return '/blocks/' + name
    .toLowerCase()
    .replace(/é/g, 'e')
    .replace(/ \(/g, '-')
    .replace(/\)/g, '')
    .replace(/ /g, '-')
    + '.png';
}

export default function RecipeResults({ recipe, loading, error }) {
  if (loading) {
    return (
      <div className="results-panel loading">
        <div className="spinner" />
        <p>Analyzing your environment…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="results-panel error">
        <span className="error-icon">⚠️</span>
        <p>{error}</p>
      </div>
    );
  }

  if (!recipe) {
    return (
      <div className="results-panel empty">
        <span className="empty-icon">🧱</span>
        <p>Upload an image and click Analyze to get your block recipe.</p>
      </div>
    );
  }

  const total = recipe.reduce((sum, item) => sum + item.count, 0);

  function handleCopy() {
    const text = recipe.map((i) => `${i.name}: ${i.count.toLocaleString()}`).join('\n');
    navigator.clipboard.writeText(`Pokopia Block Recipe\nTotal: ${total.toLocaleString()} blocks\n\n${text}`);
  }

  function handleDownload() {
    const text = `Pokopia Block Recipe\nTotal: ${total.toLocaleString()} blocks\n\n` +
      recipe.map((i) => `${i.name}: ${i.count.toLocaleString()}`).join('\n');
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pokopia-recipe.txt';
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="results-panel">
      <div className="results-header">
        <h2>Block Recipe</h2>
        <span className="total-badge">{total.toLocaleString()} blocks total</span>
      </div>
      <div className="export-buttons">
        <button className="export-btn" onClick={handleCopy} title="Copy to clipboard">
          Copy
        </button>
        <button className="export-btn" onClick={handleDownload} title="Download as text file">
          Download
        </button>
      </div>
      <ul className="recipe-list">
        {recipe.map((item) => (
          <li key={item.name} className="recipe-item">
            <img
              className="block-icon"
              src={blockImagePath(item.name)}
              alt={item.name}
              loading="lazy"
              onError={(e) => { e.target.style.display = 'none'; }}
            />
            <span className="block-name">{item.name}</span>
            <span className="block-count">{item.count.toLocaleString()}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
