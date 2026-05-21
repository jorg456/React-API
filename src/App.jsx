import { useEffect, useState } from 'react'
import './App.css'

const API_BASE = 'https://parallelum.com.br/fipe/api/v1'
const DEFAULT_BRL_PER_USD = 5.25

function App() {
  const [searchTerm, setSearchTerm] = useState('')
  const [query, setQuery] = useState('')
  const [brands, setBrands] = useState([])

  const [selectedBrand, setSelectedBrand] = useState(null)
  const [models, setModels] = useState([])

  const [selectedModel, setSelectedModel] = useState(null)
  const [yearVariants, setYearVariants] = useState([])

  const [selectedVariant, setSelectedVariant] = useState(null)
  const [priceInfo, setPriceInfo] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const brlStringToNumber = (brlStr) => {
    if (!brlStr) return 0
    // "R$ 123.456,78" -> "123456.78"
    const cleaned = String(brlStr).replace(/[^\d,-]/g, '').replace(/\./g, '').replace(',', '.')
    const n = parseFloat(cleaned)
    return Number.isNaN(n) ? 0 : n
  }

  const formatUsd = (num) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(num)

  useEffect(() => {
    setLoading(true)
    setError(null)

    fetch(`${API_BASE}/carros/marcas`)
      .then((response) => {
        if (!response.ok) {
          throw new Error('Failed to load brands')
        }
        return response.json()
      })
      .then((data) => {
        setBrands(Array.isArray(data) ? data.map((b) => ({ code: b.codigo, name: b.nome })) : [])
      })
      .catch((error) => {
        setError(error.message)
      })
      .finally(() => {
        setLoading(false)
      })
  }, [])

  useEffect(() => {
    if (!selectedBrand) {
      setModels([])
      return
    }

    setLoading(true)
    setError(null)

    fetch(`${API_BASE}/carros/marcas/${selectedBrand.code}/modelos`)
      .then((response) => {
        if (!response.ok) {
          throw new Error('Failed to load models')
        }
        return response.json()
      })
      .then((data) => {
        setModels(Array.isArray(data.modelos) ? data.modelos.map((m) => ({ code: m.codigo, name: m.nome })) : [])
      })
      .catch((error) => {
        setError(error.message)
      })
      .finally(() => {
        setLoading(false)
      })
  }, [selectedBrand])

  useEffect(() => {
    if (!selectedBrand || !selectedModel) {
      setYearVariants([])
      return
    }

    setLoading(true)
    setError(null)

    fetch(`${API_BASE}/carros/marcas/${selectedBrand.code}/modelos/${selectedModel.code}/anos`)
      .then((response) => {
        if (!response.ok) {
          throw new Error('Failed to load year variants')
        }
        return response.json()
      })
      .then((data) => {
        setYearVariants(Array.isArray(data) ? data.map((v) => ({ code: v.codigo, name: v.nome })) : [])
      })
      .catch((error) => {
        setError(error.message)
      })
      .finally(() => {
        setLoading(false)
      })
  }, [selectedBrand, selectedModel])

  useEffect(() => {
    if (!selectedBrand || !selectedModel || !selectedVariant) {
      setPriceInfo(null)
      return
    }

    setLoading(true)
    setError(null)

    fetch(`${API_BASE}/carros/marcas/${selectedBrand.code}/modelos/${selectedModel.code}/anos/${selectedVariant.code}`)
      .then((response) => {
        if (!response.ok) {
          throw new Error('Failed to load price')
        }
        return response.json()
      })
      .then((data) => {
        setPriceInfo(
          data
            ? {
                value: data.Valor,
                brand: data.Marca,
                model: data.Modelo,
                year: data.AnoModelo,
                fuel: data.Combustivel,
                fipeCode: data.CodigoFipe,
                referenceMonth: data.MesReferencia,
              }
            : null
        )
      })
      .catch((error) => {
        setError(error.message)
      })
      .finally(() => {
        setLoading(false)
      })
  }, [selectedBrand, selectedModel, selectedVariant])

  const handleSearch = (event) => {
    event.preventDefault()
    setQuery(searchTerm.trim())
    setSelectedBrand(null)
    setSelectedModel(null)
    setSelectedVariant(null)
    setPriceInfo(null)
  }

  const filteredBrands = brands.filter((brand) => (brand.name || '').toLowerCase().includes((query || '').toLowerCase()))

  const handleBrandClick = (brand) => {
    setSelectedBrand(brand)
    setSelectedModel(null)
    setSelectedVariant(null)
    setPriceInfo(null)
  }

  const handleModelClick = (model) => {
    setSelectedModel(model)
    setSelectedVariant(null)
    setPriceInfo(null)
  }

  const handleVariantClick = (variant) => {
    setSelectedVariant(variant)
  }

  const handleReset = () => {
    setSearchTerm('')
    setQuery('')
    setSelectedBrand(null)
    setSelectedModel(null)
    setSelectedVariant(null)
    setPriceInfo(null)
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <h1>FIPE Car Pricing Demo</h1>
        <p>Search Brazilian FIPE car brands, pick a model, then select the matching year.</p>
      </header>

      <section className="page-content">
        <form className="search-form" onSubmit={handleSearch}>
          <label htmlFor="brand-input">Search by car brand</label>
          <div className="search-row">
            <input
              id="brand-input"
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="e.g. Volkswagen, Honda, Ford"
            />
            <button type="submit">Search brands</button>
          </div>
        </form>

        {!selectedBrand && loading && <p>Loading brands...</p>}
        {error && <p className="error-message">{error}</p>}

        {query && !loading && (
          <div className="results-summary">
            <p>
              {filteredBrands.length > 0
                ? `Found ${filteredBrands.length} brand${filteredBrands.length === 1 ? '' : 's'} for "${query}".`
                : `No brands found for "${query}".`}
            </p>
          </div>
        )}

        {query && filteredBrands.length > 0 && !selectedBrand && (
          <ul className="model-grid">
            {filteredBrands.map((brand) => (
              <li key={brand.code}>
                <button className="model-card" onClick={() => handleBrandClick(brand)}>
                  <span className="model-name">{brand.name}</span>
                  <span className="make-name">Brand code: {brand.code}</span>
                </button>
              </li>
            ))}
          </ul>
        )}

        {selectedBrand && (
          <div className="detail-card">
            <button className="link-button" onClick={handleReset}>
              ← Start over
            </button>
            <h2>{selectedBrand.name}</h2>
            <p>Brand code: {selectedBrand.code}</p>

            <h3>Models</h3>
            {loading ? (
              <p>Loading models for {selectedBrand.name}…</p>
            ) : selectedModel ? (
              <div className="summary-strip">
                <p>
                  <strong>Model selected:</strong> {selectedModel.name}
                </p>
                <button className="link-button" onClick={() => setSelectedModel(null)}>
                  Change model
                </button>
              </div>
                ) : (
              <ul className="detail-list">
                {models.map((model) => (
                  <li key={model.code}>
                    <button className="model-card" onClick={() => handleModelClick(model)}>
                      <span className="model-name">{model.name}</span>
                      <span className="make-name">Model code: {model.code}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {selectedModel && (
          <div className="detail-card">
            <h3>Year variants for {selectedModel.name}</h3>
            {loading ? (
              <p>Loading year variants…</p>
            ) : selectedVariant ? (
              <div className="summary-strip">
                <p>
                  <strong>Year variant:</strong> {selectedVariant.name}
                </p>
                <button className="link-button" onClick={() => setSelectedVariant(null)}>
                  Change year
                </button>
              </div>
            ) : (
              <ul className="detail-list">
                {yearVariants.map((variant) => (
                  <li key={variant.code}>
                    <button className="model-card" onClick={() => handleVariantClick(variant)}>
                      <span className="model-name">{variant.name}</span>
                      <span className="make-name">Variant code: {variant.code}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {selectedVariant && (
          <div className="detail-card">
            <h3>FIPE Price</h3>
            <p>{selectedVariant.name}</p>
            {loading ? (
              <p>Loading price…</p>
            ) : priceInfo ? (
              <ul className="detail-list">
                <li>
                  <strong>Value:</strong>{' '}
                  {formatUsd(brlStringToNumber(priceInfo.value) / DEFAULT_BRL_PER_USD)}{' '}
                  (approx. {priceInfo.value} BRL)
                </li>
                <li>
                  <strong>Brand:</strong> {priceInfo.brand}
                </li>
                <li>
                  <strong>Model:</strong> {priceInfo.model}
                </li>
                <li>
                  <strong>Year:</strong> {priceInfo.year}
                </li>
                <li>
                  <strong>Fuel:</strong> {priceInfo.fuel}
                </li>
                <li>
                  <strong>FIPE code:</strong> {priceInfo.fipeCode}
                </li>
                <li>
                  <strong>Reference month:</strong> {priceInfo.referenceMonth}
                </li>
              </ul>
            ) : (
              <p>Select a year variant above to load the FIPE price.</p>
            )}
          </div>
        )}
      </section>
    </div>
  )
}

export default App
