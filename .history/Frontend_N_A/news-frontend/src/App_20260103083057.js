import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [keyword, setKeyword] = useState("");
  const [articles, setArticles] = useState([]);
  const [newsList, setNewsList] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('Top Headlines');
  const FALLBACK_IMG = "https://via.placeholder.com/600x400?text=No+Image";

  useEffect(() => {
    fetch("http://localhost:5000/top-headlines")
      .then((res) => res.json())
      .then((data) => {
        setNewsList(data);
        setSelectedCategory('Top Headlines');
      });
  }, []);

  const capitalize = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

  const fetchNews = async () => {
    const res = await fetch(
      `http://localhost:5000/news?q=${keyword}&language=en`
    );
    const data = await res.json();
    setArticles(data);
    setSelectedCategory('Search Results');
  };

  const handleCategory = async (category) => {
    try {
      if (!category) setSelectedCategory('Top Headlines');
      else if (category === 'world') setSelectedCategory('World');
      else setSelectedCategory(capitalize(category));
      if (!category) {
        const res = await fetch("http://localhost:5000/top-headlines");
        const data = await res.json();
        setNewsList(data);
        setArticles([]);
        return;
      }

      if (category === 'world') {
        const res = await fetch(
          `http://localhost:5000/news?q=world&language=en`
        );
        const data = await res.json();
        setArticles(data);
        setNewsList([]);
        return;
      }

      const res = await fetch(
        `http://localhost:5000/top-headlines?category=${category}`
      );
      const data = await res.json();
      setNewsList(data);
      setArticles([]);
    } catch (err) {
      console.error('Failed to load category', err);
    }
  };

  return (
    <>
      {/* Header */}
      <div className="header">
        <h1>Breaking Point</h1>
        <span>Latest news. Sharp perspective.</span>
      </div>

      {/* Top search (below header) */}
      <div className="top-search">
        <div className="search-box">
          <input
            id="search-input-top"
            type="text"
            placeholder="Search by keyword (Politics, Tech, World...)"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
          <button onClick={fetchNews}>Search</button>
        </div>
      </div>

      {/* Navigation */}
      <div className="navbar" role="navigation" aria-label="Main navigation">
        <button
          type="button"
          className={`nav-btn ${selectedCategory === 'Top Headlines' && articles.length === 0 ? 'active' : ''}`}
          onClick={() => handleCategory()}
        >
          Home
        </button>
        <button
          type="button"
          className={`nav-btn ${selectedCategory === 'World' ? 'active' : ''}`}
          onClick={() => handleCategory('world')}
        >
          World
        </button>
        <button
          type="button"
          className={`nav-btn ${selectedCategory === 'Technology' ? 'active' : ''}`}
          onClick={() => handleCategory('technology')}
        >
          Technology
        </button>
        <button
          type="button"
          className={`nav-btn ${selectedCategory === 'Business' ? 'active' : ''}`}
          onClick={() => handleCategory('business')}
        >
          Business
        </button>
        <button
          type="button"
          className={`nav-btn ${selectedCategory === 'Sports' ? 'active' : ''}`}
          onClick={() => handleCategory('sports')}
        >
          Sports
        </button>
        <div className="nav-search">
          <input
            id="search-input-nav"
            type="text"
            placeholder="Search news..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                fetchNews();
              }
            }}
          />
          <button onClick={fetchNews}>Search</button>
        </div>
      </div>

      <div className="container">
        {/* Breaking News */}
        <div className="breaking">
          BREAKING: Stay updated with the most important stories around the world
        </div>

        {/* Top News / Current Category */}
        <div className="section-title">
          {selectedCategory === 'World' ? 'World' : articles.length > 0 ? 'Search Results' : selectedCategory}
        </div>
        <div className="news-list">
          {newsList.map((item, index) => (
            <div className="news-card" key={index}>
              {item.urlToImage && (
                <img
                  src={item.urlToImage}
                  alt={item.title || 'news image'}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = FALLBACK_IMG;
                  }}
                />
              )}
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <a href={item.url} target="_blank" rel="noreferrer">
                Read more →
              </a>
            </div>
          ))}
        </div>

        {/* Search */}
        <div className="search-section">
          <label id="search-label" htmlFor="search-input" className="visually-hidden">Search news</label>
          <div className="search-box" aria-labelledby="search-label">
            <input
              id="search-input"
              type="text"
              placeholder="Search by keyword (Politics, Tech, World...)"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
            <button onClick={fetchNews}>Search</button>
          </div>
        </div>

        {/* Articles */}
        {articles.map((article, index) => (
          <div className="article" key={index}>
            {article.urlToImage && (
              <img
                src={article.urlToImage}
                alt={article.title || 'article image'}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = FALLBACK_IMG;
                }}
              />
            )}
            <h3>{article.title}</h3>
            <p>{article.description}</p>
            <a href={article.url} target="_blank" rel="noreferrer">
              Full story →
            </a>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="footer">
        © 2026 Breaking Point | Powered by NewsAPI
      </div>
    </>
  );
}

export default App;
