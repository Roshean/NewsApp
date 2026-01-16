import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [keyword, setKeyword] = useState("");
  const [articles, setArticles] = useState([]);
  const [newsList, setNewsList] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('Top Headlines');
  const [domainFilter, setDomainFilter] = useState('');
  const [languageFilter, setLanguageFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('any');
  const [sortBy, setSortBy] = useState('publishedAt');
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
    // If the search box is empty, restore top headlines instead of querying
    if (!keyword || !keyword.trim()) {
      try {
        const resTop = await fetch("http://localhost:5000/top-headlines");
        const topData = await resTop.json();
        setNewsList(Array.isArray(topData) ? topData : []);
        setArticles([]);
        setSelectedCategory('Top Headlines');
      } catch (err) {
        console.error('Failed to load top headlines', err);
        setNewsList([]);
        setArticles([]);
      }
      return;
    }

    try {
      // Build query params including filters
      const params = new URLSearchParams();
      params.append('q', keyword);
      if (languageFilter && languageFilter !== 'all') params.append('language', languageFilter);
      if (domainFilter && domainFilter.trim()) params.append('domains', domainFilter.trim());

      // dateFilter options: 'any', 'yesterday', '7days'
      if (dateFilter && dateFilter !== 'any') {
        const now = new Date();
        if (dateFilter === 'yesterday') {
          const start = new Date(now);
          start.setDate(now.getDate() - 1);
          start.setHours(0,0,0,0);
          const end = new Date(now);
          end.setDate(now.getDate() - 1);
          end.setHours(23,59,59,999);
          params.append('from', start.toISOString());
          params.append('to', end.toISOString());
        } else if (dateFilter === '7days') {
          const start = new Date(now);
          start.setDate(now.getDate() - 7);
          start.setHours(0,0,0,0);
          params.append('from', start.toISOString());
          // to can be omitted (defaults to now)
        }
      }

      // Sorting (relevancy, popularity, publishedAt)
      if (sortBy) params.append('sortBy', sortBy);

      const url = `http://localhost:5000/news?${params.toString()}`;
      const res = await fetch(url);
      const data = await res.json();

      // Normalize response (NewsAPI returns array of articles)
      const results = Array.isArray(data) ? data : (data && Array.isArray(data.articles) ? data.articles : []);

      setArticles(results);
      setNewsList([]);
      setSelectedCategory('Search Results');
    } catch (err) {
      console.error('Search failed', err);
      setArticles([]);
      setNewsList([]);
      setSelectedCategory('Search Results');
    }
  };
  const clearSearch = async () => {
    setKeyword('');
    setDomainFilter('');
    setLanguageFilter('all');
    setDateFilter('any');
    setSortBy('publishedAt');
    setArticles([]);
    try {
      const res = await fetch('http://localhost:5000/top-headlines');
      const data = await res.json();
      setNewsList(Array.isArray(data) ? data : []);
      setSelectedCategory('Top Headlines');
    } catch (err) {
      console.error('Failed to restore top headlines', err);
      setNewsList([]);
    }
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
        // show world results in the grid view (newsList) rather than the article list
        const results = Array.isArray(data) ? data : (data && Array.isArray(data.articles) ? data.articles : []);
        setNewsList(results);
        setArticles([]);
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

      {/* Top search removed — using navbar search only */}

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
          <input
            className="filter-input"
            type="text"
            placeholder="domain.com"
            value={domainFilter}
            onChange={(e) => setDomainFilter(e.target.value)}
            title="Filter by source domain (e.g., thenextweb.com)"
          />
          <select className="filter-select" value={languageFilter} onChange={(e) => setLanguageFilter(e.target.value)}>
            <option value="all">All langs</option>
            <option value="en">English</option>
            <option value="es">Spanish</option>
            <option value="fr">French</option>
            <option value="de">German</option>
          </select>
          <select className="filter-select" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)}>
            <option value="any">Any time</option>
            <option value="yesterday">Yesterday</option>
            <option value="7days">Last 7 days</option>
          </select>
          <select className="filter-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="publishedAt">Newest</option>
            <option value="relevancy">Relevancy</option>
            <option value="popularity">Popularity</option>
          </select>
          <button id="clear-button-nav" className="clear-button" onClick={clearSearch}>Clear</button>
          <button id="search-button-nav" onClick={fetchNews}>Search</button>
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
        {articles.length === 0 && (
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
        )}

        {/* Search section removed (top-search is used) */}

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
