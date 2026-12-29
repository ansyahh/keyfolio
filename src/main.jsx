import React, { useLayoutEffect, useEffect, useState, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { products, brands, productUrl } from './catalog'
import { Product, Arrow, Brand, Photo, Swatches } from './Product'
import './style.css'
import './catalog.css'
import './mouseOutlines.css'
import './mouse.css'

const savedKey = 'keyfolio.saved'
const currentPath = () => location.hash.slice(1).split('/').filter(Boolean)

function loadSaved() {
  try {
    const stored = JSON.parse(localStorage.getItem(savedKey))
    if (Array.isArray(stored)) return products.filter((p) => stored.includes(p.id)).map((p) => p.id)
  } catch {}
  return []
}

function Icon({ name }) {
  const paths = {
    heart: (
      <path d="M20.4 4.9c-2.3-2.2-6.1-1.8-8.4 1.1-2.3-2.9-6.1-3.3-8.4-1.1-2.4 2.4-2 6.2.4 8.7L12 21l8-7.4c2.4-2.5 2.8-6.3.4-8.7Z" />
    ),
    search: (
      <>
        <circle cx="10.4" cy="10.4" r="7.3" />
        <path d="m16 16 5 5" />
      </>
    ),
    down: <path d="m6 9 6 6 6-6" />,
    close: <path d="m6 6 12 12M6 18 18 6" />,
    grid: [4, 14].flatMap((x) =>
      [4, 14].map((y) => (
        <rect key={x + '-' + y} x={x} y={y} width="6" height="6" rx=".7" fill="currentColor" />
      )),
    ),
    list: <path d="M4 5h16M4 12h16M4 19h16" />,
  }
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  )
}

function CollectionHeader({ savedOnly, count, query, setQuery, reset }) {
  const search = useRef(null)
  const [visible, setVisible] = useState(Boolean(query))
  useEffect(() => {
    function shortcut(event) {
      if (event.key === '/' && !event.metaKey && !event.ctrlKey && event.target !== search.current) {
        event.preventDefault()
        setVisible(true)
        search.current.focus()
      }
    }
    document.addEventListener('keydown', shortcut)
    return () => document.removeEventListener('keydown', shortcut)
  }, [])
  useLayoutEffect(() => {
    if (visible) search.current.focus()
  }, [visible])
  function clear() {
    setVisible(false)
    setQuery('')
    search.current.blur()
  }
  return (
    <header className="mast">
      <a
        href="#/"
        onClick={() => {
          clear()
          reset()
        }}
        className="identity"
      >
        <i aria-hidden="true" />
        Keyfolio
      </a>
      <div className="tools">
        <div role="search" className={'finder ' + (visible ? 'visible' : '')}>
          <button
            aria-label="Search gear"
            onClick={() => {
              setVisible(true)
              search.current.focus()
            }}
          >
            <Icon name="search" />
          </button>
          <input
            type="text"
            placeholder="Search gear"
            aria-label="Search by model or brand"
            value={query}
            ref={search}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setVisible(true)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') clear()
            }}
            onBlur={() => {
              if (!query) setVisible(false)
            }}
          />
          {visible ? (
            <button aria-label="Clear search" onMouseDown={(e) => e.preventDefault()} onClick={clear}>
              <Icon name="close" />
            </button>
          ) : (
            <kbd>/</kbd>
          )}
        </div>
        <a
          className="saved-link"
          href={savedOnly ? '#/' : '#/saved'}
          aria-current={savedOnly ? 'page' : undefined}
        >
          <Icon name="heart" /> Saved{count > 0 && <span>{count}</span>}
        </a>
      </div>
    </header>
  )
}

function Card({ product, finish, select, saved, toggle }) {
  const { name, fullName, maker, data, layout, connection, background } = product
  const variant = data.finishes[finish]
  return (
    <article className={'product-card ' + product.kind + '-card'}>
      <div className="artwork" style={{ '--surface': background }}>
        <div className="card-brand">
          <Brand product={product} />
        </div>
        <button
          className="save-button"
          aria-label={(saved ? 'Unsave ' : 'Save ') + fullName}
          aria-pressed={saved}
          onClick={toggle}
        >
          <Icon name="heart" />
        </button>
        {product.kind === 'mouse' ? (
          <div className="catalog-mouse">
            <img
              key={variant.name}
              className={variant.photoClass}
              src={variant.image}
              alt=""
              draggable="false"
            />
          </div>
        ) : (
          <div className="catalog-board">
            <div
              key={variant.name}
              className="photo"
              style={{
                '--aspect': variant.bounds[2] / variant.bounds[3],
                aspectRatio: 'var(--aspect)',
                borderRadius: product.superscript ? '0.45% / 1%' : '2% / 4.5%',
              }}
            >
              <Photo variant={variant} />
            </div>
          </div>
        )}
        <Swatches {...{ product, finish }} setFinish={select} compact />
      </div>
      <div className="card-text">
        <div>
          <h2>
            <a
              href={productUrl(product)}
              aria-label={'Explore ' + maker.name + ' ' + fullName + ' in ' + variant.name}
            >
              {name}
            </a>
          </h2>
          <p>
            {product.kind === 'mouse' ? product.weight + ' g' : layout}
            <span />
            {product.kind === 'mouse' ? 'PAW3311' : product.keyCount + ' keys'}
            <span />
            {connection}
          </p>
        </div>
        <i className="open-arrow">
          <Arrow angle={-45} size={23} />
        </i>
      </div>
    </article>
  )
}

function Catalog({ category, savedOnly, saved, setSaved, choices, select, filters, setFilters }) {
  const { query, brand, view } = filters
  function update(change) {
    setFilters((previous) => ({ ...previous, ...change }))
  }
  function reset() {
    update({ query: '', brand: '' })
  }
  function toggle(id) {
    const next = saved.includes(id) ? saved.filter((item) => item !== id) : [...saved, id]
    setSaved(next)
    try {
      localStorage.setItem(savedKey, JSON.stringify(next))
    } catch {}
  }
  const filtered = products.filter((p) => {
    const labels = [
      p.maker.name,
      p.fullName,
      p.slug,
      p.kind,
      p.kind === 'mouse' ? 'mice' : 'keyboards',
      ...(p.keywords ?? []),
      p.layout,
      p.connection,
      ...p.data.finishes.map((f) => f.name),
    ]
    return (
      (!savedOnly || saved.includes(p.id)) &&
      (!brand || p.brand === brand) &&
      labels.join(' ').toLowerCase().includes(query.trim().toLowerCase())
    )
  })
  const visible = filtered.filter((p) => !category || p.kind === category)
  const prefix = savedOnly ? '#/saved' : '#'
  const noSaved = savedOnly && !saved.length
  return (
    <div className="catalog">
      <CollectionHeader
        {...{ savedOnly, query, reset }}
        count={saved.length}
        setQuery={(query) => update({ query })}
      />
      <main>
        <div className="collection-heading">
          <h1>
            {savedOnly
              ? 'Saved'
              : category === 'mouse'
                ? 'Mouse'
                : category === 'keyboard'
                  ? 'Keyboard'
                  : 'Gear'}{' '}
            <em>{savedOnly ? 'gear' : 'collection'}</em>
          </h1>
          <div className="catalog-controls">
            <label>
              {brands[brand]?.name || 'All brands'} <Icon name="down" />
              <select
                aria-label="Filter by brand"
                value={brand}
                onChange={(event) => update({ brand: event.target.value })}
              >
                <option value="">All brands</option>
                {Object.entries(brands).map(([id, b]) => (
                  <option key={id} value={id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </label>
            <div className="view-buttons" role="group" aria-label="View">
              {['grid', 'list'].map((mode) => (
                <button
                  key={mode}
                  aria-pressed={view === mode}
                  aria-label={mode + ' view'}
                  onClick={() => update({ view: mode })}
                >
                  <Icon name={mode} />
                </button>
              ))}
            </div>
          </div>
        </div>
        {savedOnly && (
          <a href="#/" className="all-link">
            <Arrow angle={180} /> All gear
          </a>
        )}
        <div className="categories" role="group" aria-label="Product type">
          {[
            [null, 'All gear', ''],
            ['keyboard', 'Keyboards', 'keyboards'],
            ['mouse', 'Mice', 'mice'],
          ].map(([kind, label, route]) => (
            <a
              key={label}
              aria-current={category === kind ? 'page' : undefined}
              href={prefix + (route ? '/' + route : savedOnly ? '' : '/')}
            >
              {label} <span>{filtered.filter((p) => !kind || p.kind === kind).length}</span>
            </a>
          ))}
        </div>
        <div className={'results ' + view}>
          {visible.map((product) => (
            <Card
              key={product.id}
              product={product}
              finish={choices[product.id]}
              select={(index) => select(product.id, index)}
              saved={saved.includes(product.id)}
              toggle={() => toggle(product.id)}
            />
          ))}
        </div>
        {!visible.length && (
          <div className="empty" role="status">
            <h2>{noSaved ? 'No saved items yet.' : 'No items found.'}</h2>
            {noSaved ? (
              <a href="#/" onClick={reset}>
                Browse collection <Arrow />
              </a>
            ) : (
              <button onClick={reset}>
                Clear filters <Icon name="close" />
              </button>
            )}
          </div>
        )}
      </main>
      <footer>
        <span>Keyfolio</span>
        <span>Independent design study by Ardiansyah</span>
      </footer>
    </div>
  )
}

function App() {
  const [path, setPath] = useState(currentPath)
  const [filters, setFilters] = useState({ brand: '', query: '', view: 'grid' })
  const [saved, setSaved] = useState(loadSaved)
  const [choices, setChoices] = useState(() =>
    Object.fromEntries(products.map((p) => [p.id, p.defaultFinish])),
  )
  const product = products.find((p) => p.id === path.slice(0, 2).join('/'))
  const savedOnly = path[0] === 'saved'
  const route = path[savedOnly ? 1 : 0]
  const category = route === 'mice' ? 'mouse' : route === 'keyboards' ? 'keyboard' : null
  const catalog = (savedOnly ? '#/saved' : '#') + (category ? '/' + route : savedOnly ? '' : '/')
  const lastCatalog = useRef(product?.kind === 'mouse' ? '#/mice' : '#/')
  const catalogScroll = useRef(0)
  function select(id, value) {
    setChoices((prev) => ({ ...prev, [id]: typeof value === 'function' ? value(prev[id]) : value }))
  }
  useLayoutEffect(() => {
    history.scrollRestoration = 'manual'
    function navigate() {
      if (!product) {
        lastCatalog.current = catalog
        catalogScroll.current = window.scrollY
      }
      setPath(currentPath())
    }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [product, savedOnly, catalog])
  useLayoutEffect(() => {
    if (!product) window.scrollTo(0, lastCatalog.current === catalog ? catalogScroll.current : 0)
    document.title =
      (product
        ? product.maker.name + ' ' + product.fullName
        : savedOnly
          ? 'Saved gear'
          : category === 'mouse'
            ? 'Mouse collection'
            : category === 'keyboard'
              ? 'Keyboard collection'
              : 'Gear collection') + ' — Keyfolio'
  }, [product, savedOnly, catalog])
  if (product)
    return (
      <Product
        key={product.id}
        product={product}
        section={path[2]}
        back={lastCatalog.current}
        finish={choices[product.id]}
        setFinish={(index) => select(product.id, index)}
      />
    )
  return <Catalog {...{ category, savedOnly, saved, setSaved, choices, select, filters, setFilters }} />
}
createRoot(document.getElementById('root')).render(<App />)
