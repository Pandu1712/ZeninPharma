import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Heart, Pill, ShieldCheck, ShoppingBag } from 'lucide-react';
import { useProductDetail } from '../hooks/useCatalogue.js';
import { useAddToCart, useToggleWishlist, useWishlist } from '../hooks/useCartWishlist.js';
import Badge from '../components/ui/Badge.jsx';
import Button from '../components/ui/Button.jsx';
import PageMeta from '../components/ui/PageMeta.jsx';
import ProductCard from '../components/ui/ProductCard.jsx';
import { ProfileSkeleton } from '../components/ui/Skeleton.jsx';
import { ErrorState } from '../components/ui/StateFeedback.jsx';
import marblePodium from '../assets/stage-marble-podium.png';
import leavesLeft from '../assets/stage-leaves-left.png';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const { data: product, isLoading, isError, refetch } = useProductDetail(slug);
  const addToCart = useAddToCart();
  const { data: wishlist = [] } = useWishlist();
  const toggleWishlist = useToggleWishlist();
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState(null);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12">
        <ProfileSkeleton />
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-14">
        <ErrorState
          title="Product not found"
          message="We could not locate this product in the Zenin catalogue."
          onRetry={refetch}
        />
      </div>
    );
  }

  const gallery =
    product.images && product.images.length > 0
      ? product.images
      : product.imageUrl
        ? [{ id: 'primary', imageUrl: product.imageUrl, altText: product.name }]
        : [];
  const rawActiveImg = gallery[selectedImage]?.imageUrl || null;
  const activeImg = rawActiveImg ? rawActiveImg.replace(/\.jpg$/i, '.png') : null;

  const activePrice = selectedVariant?.sellingPrice ?? product.sellingPrice ?? product.mrp;
  const activeMrp = selectedVariant?.mrp ?? product.mrp;
  const isEligible = Boolean(product.eligibility?.eligible);
  const isWishlisted = wishlist.some((w) => w.id === product.id);

  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      sku: product.sku,
      description: product.seoDescription || product.composition || product.description,
      brand: { '@type': 'Brand', name: product.brand || 'Zenin Pharmaceuticals' },
      ...(activeImg && { image: [activeImg] }),
      offers: {
        '@type': 'Offer',
        priceCurrency: 'INR',
        price: Number(activePrice || 0).toFixed(2),
        availability:
          product.quantityAvailable > 0
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${window.location.origin}/` },
        { '@type': 'ListItem', position: 2, name: 'Products', item: `${window.location.origin}/products` },
        { '@type': 'ListItem', position: 3, name: product.name, item: window.location.href },
      ],
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <PageMeta
        title={product.seoTitle || product.name}
        description={product.seoDescription || product.composition || product.description}
        ogType="product"
        structuredData={structuredData}
      />

      <Link
        to="/products"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-navy-900 hover:text-pharma-700"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Products
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-12">
        {/* Image Gallery with 3D Marble Podium Stage, Leaves & Grounding Shadows */}
        <div className="space-y-3 lg:col-span-5">
          <div className="group relative flex aspect-square items-end justify-center overflow-hidden rounded-3xl border border-mint-200/90 bg-white px-6 pb-24 pt-8 shadow-[0_10px_32px_-12px_rgba(12,35,64,0.12)]">
            {/* Soft botanical corner tint */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#eef7f1] to-transparent"
            />

            {/* Fresh botanical green leaves peeking from behind left edge of stage */}
            <img
              src={leavesLeft}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute bottom-[82px] left-5 z-0 h-24 w-auto select-none object-contain opacity-95 transition-transform duration-300 group-hover:-rotate-3 group-hover:scale-105"
            />

            {/* 3D White Carrara Marble Cylindrical Podium Stage */}
            <img
              src={marblePodium}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute right-0 bottom-8 left-0 z-[1] mx-auto w-[92%] select-none object-contain"
            />

            {activeImg ? (
              <img
                src={activeImg}
                alt={product.name}
                className="relative z-10 max-h-68 w-auto max-w-[90%] object-contain transition-transform duration-300 group-hover:-translate-y-2 group-hover:scale-105"
              />
            ) : (
              <Pill className="relative z-10 mb-14 h-24 w-24 text-navy-700/30" aria-hidden="true" />
            )}
          </div>

          {gallery.length > 1 && (
            <div className="flex gap-2 overflow-x-auto">
              {gallery.map((img, idx) => (
                <button
                  key={img.id || idx}
                  type="button"
                  onClick={() => setSelectedImage(idx)}
                  className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl border p-1 cursor-pointer ${
                    selectedImage === idx ? 'border-pharma-600 bg-mint-50' : 'border-paleblue-200'
                  }`}
                >
                  <img
                    src={(img.imageUrl || '').replace(/\.jpg$/i, '.png')}
                    alt={img.altText || product.name}
                    className="h-full w-full object-contain"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Details */}
        <div className="space-y-5 lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2">
            {product.categoryName && <Badge tone="blue">{product.categoryName}</Badge>}
            {product.dosageForm && <Badge tone="mint">{product.dosageForm}</Badge>}
            {product.drugSchedule && <Badge tone="cream">Schedule: {product.drugSchedule}</Badge>}
            {product.prescriptionRequired && <Badge tone="blush">Prescription Required</Badge>}
          </div>

          <h1 className="text-2xl font-extrabold text-navy-950 sm:text-3xl">{product.name}</h1>

          {product.composition && (
            <p className="text-sm font-medium text-slate-600">
              <strong className="text-navy-900">Composition:</strong> {product.composition}
            </p>
          )}

          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-extrabold text-navy-950">
              ₹{Number(activePrice || 0).toFixed(2)}
            </span>
            {activeMrp > activePrice && (
              <span className="text-base text-slate-400 line-through">
                MRP ₹{Number(activeMrp).toFixed(2)}
              </span>
            )}
          </div>

          {/* Variants */}
          {product.variants && product.variants.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-semibold text-navy-900">Select Variant / Pack:</p>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedVariant(v)}
                    className={`rounded-xl border px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                      selectedVariant?.id === v.id
                        ? 'border-pharma-600 bg-mint-50 text-pharma-700'
                        : 'border-paleblue-200 bg-white text-navy-900'
                    }`}
                  >
                    {v.variantName} ({v.packSize || v.strength})
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Specs Grid */}
          <div className="grid grid-cols-2 gap-3 rounded-2xl border border-paleblue-100 bg-paleblue-50/50 p-4 text-xs sm:grid-cols-3">
            <div>
              <span className="text-slate-500">SKU</span>
              <p className="font-bold text-navy-900">{selectedVariant?.sku || product.sku}</p>
            </div>
            <div>
              <span className="text-slate-500">Packing / Size</span>
              <p className="font-bold text-navy-900">
                {product.packingInfo || product.packSize || 'Standard'}
              </p>
            </div>
            <div>
              <span className="text-slate-500">Strength</span>
              <p className="font-bold text-navy-900">{product.strength || '—'}</p>
            </div>
            <div>
              <span className="text-slate-500">Batch</span>
              <p className="font-bold text-navy-900">{product.batchNumber || 'Verified'}</p>
            </div>
            <div>
              <span className="text-slate-500">Stock</span>
              <p
                className={`font-bold ${
                  product.quantityAvailable > 0 ? 'text-pharma-600' : 'text-rose-600'
                }`}
              >
                {product.quantityAvailable > 0
                  ? `In Stock (${product.quantityAvailable})`
                  : 'Out of Stock'}
              </p>
            </div>
          </div>

          {/* Eligibility / Regulatory Notice */}
          {!isEligible && (
            <div className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-blush-50 p-4 text-xs text-rose-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-bold">Not available for direct online checkout</p>
                <p className="mt-0.5">
                  {product.eligibility?.reasons?.join(' • ') ||
                    'Requires pharmacist or administrator verification.'}
                </p>
              </div>
            </div>
          )}

          {product.description && (
            <div className="text-sm leading-relaxed text-slate-600">{product.description}</div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button
              variant="pharma"
              size="lg"
              disabled={!isEligible}
              loading={addToCart.isPending}
              onClick={() =>
                addToCart.mutate({
                  productId: product.id,
                  variantId: selectedVariant?.id || null,
                  quantity: 1,
                  name: product.name,
                  price: activePrice,
                })
              }
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              Add to Cart
            </Button>

            <Button
              variant="outline"
              size="lg"
              loading={toggleWishlist.isPending}
              onClick={() => toggleWishlist.mutate({ productId: product.id, isWishlisted })}
            >
              <Heart
                className={`h-4 w-4 ${isWishlisted ? 'fill-rose-500 text-rose-500' : ''}`}
                aria-hidden="true"
              />
              {isWishlisted ? 'Wishlisted' : 'Save to Wishlist'}
            </Button>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500">
            <ShieldCheck className="h-4 w-4 text-pharma-600" aria-hidden="true" />
            Supplied by {product.manufacturer || 'Zenin Pharmaceuticals'} with regulatory oversight.
          </div>
        </div>
      </div>

      {/* Related Products */}
      {product.relatedProducts && product.relatedProducts.length > 0 && (
        <section className="mt-14 border-t border-paleblue-100 pt-10">
          <h2 className="text-xl font-extrabold text-navy-950">Related Formulations</h2>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {product.relatedProducts.map((rel) => (
              <ProductCard
                key={rel.id}
                product={rel}
                adding={addToCart.isPending}
                onAddToCart={(p) => addToCart.mutate({ productId: p.id, quantity: 1 })}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
