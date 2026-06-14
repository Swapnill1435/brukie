import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, ChevronDown, X, SlidersHorizontal } from 'lucide-react';
import api from '../utils/api';
import ProductCard from '../components/ProductCard';
import './ShopPage.css';

const CATEGORIES = ['Marvel', 'DC', 'Anime', '3D Art', 'Gaming', 'Sci-Fi', 'Custom'];
const FRAME_TYPES = ['Poster', 'Framed', 'Canvas', '3D Layered', 'Unframed'];
const SORT_OPTIONS = [
  { value: 'createdAt', label: 'Latest' },
  { value: 'popular', label: 'Most Popular' },
  { value: 'rating', label: 'Top Rated' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
];

const ShopPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Derive active filters directly from URL search params (Single Source of Truth)
  const category = searchParams.get('category') || '';
  const frameType = searchParams.get('frameType') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const sort = searchParams.get('sort') || 'createdAt';
  const search = searchParams.get('search') || '';
  const page = parseInt(searchParams.get('page')) || 1;

  const filters = { category, frameType, minPrice, maxPrice, sort, search, page };

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (category) params.set('category', category);
      if (frameType) params.set('frameType', frameType);
      if (minPrice) params.set('minPrice', minPrice);
      if (maxPrice) params.set('maxPrice', maxPrice);
      if (sort) params.set('sort', sort);
      if (search) params.set('search', search);
      params.set('page', page.toString());
      params.set('limit', '12');

      const { data } = await api.get(`/products?${params}`);
      setProducts(data.data);
      setPagination(data.pagination);
    } catch (err) {
      console.error('Failed to fetch products', err.message);
    } finally {
      setLoading(false);
    }
  }, [category, frameType, minPrice, maxPrice, sort, search, page]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const updateFilter = (key, value) => {
    const params = new URLSearchParams(searchParams);
    if (value) {
      params.set(key, value.toString());
    } else {
      params.delete(key);
    }
    if (key !== 'page') {
      params.delete('page'); // Reset to page 1 by removing parameter
    }
    setSearchParams(params);
  };

  const clearFilters = () => {
    setSearchParams({});
  };

  const activeFilterCount = [filters.category, filters.frameType, filters.minPrice, filters.maxPrice]
    .filter(Boolean).length;

  return (
    <div className="shop-page">
      <div className="container">
        {/* Header */}
        <div className="shop-header">
          <div>
            <h1 className="shop-title">
              {filters.search ? `Search: "${filters.search}"` :
               filters.category ? <><span className="gradient-text">{filters.category}</span> Collection</> :
               'All Art'}
            </h1>
            <p className="text-muted text-sm">{pagination.total} artworks found</p>
          </div>
          <div className="shop-controls">
            <button
              className={`btn btn-ghost btn-sm filter-toggle ${activeFilterCount > 0 ? 'has-filters' : ''}`}
              onClick={() => setFiltersOpen(!filtersOpen)}
            >
              <SlidersHorizontal size={16} />
              Filters
              {activeFilterCount > 0 && <span className="filter-count">{activeFilterCount}</span>}
            </button>
            <div className="sort-select-wrap">
              <select
                className="form-input sort-select"
                value={filters.sort}
                onChange={(e) => updateFilter('sort', e.target.value)}
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
              <ChevronDown size={14} className="sort-chevron" />
            </div>
          </div>
        </div>

        {/* Filter Panel */}
        {filtersOpen && (
          <div className="filter-panel animate-fade-up">
            <div className="filter-group">
              <div className="filter-label">Category</div>
              <div className="filter-chips">
                <button
                  className={`filter-chip ${!filters.category ? 'active' : ''}`}
                  onClick={() => updateFilter('category', '')}
                >All</button>
                {CATEGORIES.map((c) => (
                  <button
                    key={c}
                    className={`filter-chip ${filters.category === c ? 'active' : ''}`}
                    onClick={() => updateFilter('category', filters.category === c ? '' : c)}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
            <div className="filter-group">
              <div className="filter-label">Frame Type</div>
              <div className="filter-chips">
                <button className={`filter-chip ${!filters.frameType ? 'active' : ''}`} onClick={() => updateFilter('frameType', '')}>All</button>
                {FRAME_TYPES.map((f) => (
                  <button key={f} className={`filter-chip ${filters.frameType === f ? 'active' : ''}`}
                    onClick={() => updateFilter('frameType', filters.frameType === f ? '' : f)}>{f}</button>
                ))}
              </div>
            </div>
            <div className="filter-group">
              <div className="filter-label">Price Range (₹)</div>
              <div className="price-range-inputs">
                <input type="number" placeholder="Min" className="form-input price-input"
                  value={filters.minPrice} onChange={(e) => updateFilter('minPrice', e.target.value)} />
                <span className="text-muted">—</span>
                <input type="number" placeholder="Max" className="form-input price-input"
                  value={filters.maxPrice} onChange={(e) => updateFilter('maxPrice', e.target.value)} />
              </div>
            </div>
            {activeFilterCount > 0 && (
              <button className="btn btn-ghost btn-sm" onClick={clearFilters}>
                <X size={14} /> Clear All
              </button>
            )}
          </div>
        )}

        {/* Active Filter Tags */}
        {activeFilterCount > 0 && !filtersOpen && (
          <div className="active-filters">
            {filters.category && (
              <span className="active-tag">
                {filters.category}
                <button onClick={() => updateFilter('category', '')}><X size={12} /></button>
              </span>
            )}
            {filters.frameType && (
              <span className="active-tag">
                {filters.frameType}
                <button onClick={() => updateFilter('frameType', '')}><X size={12} /></button>
              </span>
            )}
            {filters.minPrice && (
              <span className="active-tag">
                Min ₹{filters.minPrice}
                <button onClick={() => updateFilter('minPrice', '')}><X size={12} /></button>
              </span>
            )}
            {filters.maxPrice && (
              <span className="active-tag">
                Max ₹{filters.maxPrice}
                <button onClick={() => updateFilter('maxPrice', '')}><X size={12} /></button>
              </span>
            )}
          </div>
        )}

        {/* Products Grid */}
        {loading ? (
          <div className="product-grid">
            {[...Array(12)].map((_, i) => (
              <div key={i} className="skeleton" style={{ height: 380, borderRadius: 'var(--radius-lg)' }} />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="empty-state">
            <div style={{ fontSize: '4rem' }}>🎨</div>
            <h3>No artworks found</h3>
            <p className="text-muted">Try adjusting your filters or search query</p>
            <button className="btn btn-primary" onClick={clearFilters}>Clear Filters</button>
          </div>
        ) : (
          <div className="product-grid stagger-children">
            {products.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        )}

        {/* Pagination */}
        {!loading && pagination.pages > 1 && (
          <div className="pagination">
            <button
              className="btn btn-ghost btn-sm"
              disabled={filters.page <= 1}
              onClick={() => updateFilter('page', filters.page - 1)}
            >← Prev</button>
            <div className="page-numbers">
              {[...Array(pagination.pages)].map((_, i) => (
                <button
                  key={i}
                  className={`page-btn ${filters.page === i + 1 ? 'active' : ''}`}
                  onClick={() => updateFilter('page', i + 1)}
                >{i + 1}</button>
              ))}
            </div>
            <button
              className="btn btn-ghost btn-sm"
              disabled={filters.page >= pagination.pages}
              onClick={() => updateFilter('page', filters.page + 1)}
            >Next →</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ShopPage;
