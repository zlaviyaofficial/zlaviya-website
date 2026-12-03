import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import ProductDetailClient from "@/components/ProductDetailClient";
import ProductCard from "@/components/ProductCard";
import { Star, ShieldCheck, CheckCircle2 } from "lucide-react";
import { getProductBySlug, getRelatedProducts } from "@/lib/data/products";
import { getStoreSettings } from "@/lib/data/settings";
import ReviewForm from "./ReviewForm";

export const revalidate = 0;

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return { title: "Product Not Found | Zlaviya Store" };
  }

  return {
    title: product.seoTitle || `${product.name} | Zlaviya Store`,
    description: product.seoDescription || product.shortDesc || `Buy ${product.name} at best price with official warranty in Pakistan.`,
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product || !product.isActive) {
    notFound();
  }

  const [relatedProducts, settings] = await Promise.all([
    getRelatedProducts(product.categoryId, product.id, 4),
    getStoreSettings(),
  ]);

  const whatsappNumber = settings.store_whatsapp;

  let specifications: { key: string; value: string }[] = [];
  try {
    if (product.specifications) {
      specifications = typeof product.specifications === "string"
        ? JSON.parse(product.specifications)
        : product.specifications;
    }
  } catch (e) {
    specifications = [];
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-12">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-400">
        <Link href="/" className="hover:text-blue-600">
          Home
        </Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-blue-600">
          Shop
        </Link>
        <span>/</span>
        {product.category && (
          <>
            <Link
              href={`/shop?category=${product.category.slug}`}
              className="hover:text-blue-600"
            >
              {product.category.name}
            </Link>
            <span>/</span>
          </>
        )}
        <span className="text-slate-700 font-semibold truncate max-w-xs sm:max-w-sm">
          {product.name}
        </span>
      </nav>

      {/* Main Interactive Product Detail Card */}
      <ProductDetailClient
        product={product}
        whatsappNumber={whatsappNumber}
      />

      {/* Tabs / Detailed Specs & Description */}
      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/80 shadow-sm space-y-8">
        {/* Description */}
        <div>
          <h2 className="text-xl font-bold text-slate-900 mb-4 pb-2 border-b border-slate-100">
            Product Overview & Features
          </h2>
          <div className="text-slate-600 text-sm leading-relaxed whitespace-pre-line">
            {product.description || product.shortDesc || "No additional description available."}
          </div>
        </div>

        {/* Specifications Table */}
        {specifications.length > 0 && (
          <div>
            <h2 className="text-xl font-bold text-slate-900 mb-4 pb-2 border-b border-slate-100">
              Technical Specifications
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <tbody>
                  {specifications.map((spec, i) => (
                    <tr
                      key={i}
                      className={i % 2 === 0 ? "bg-slate-50/80" : "bg-white"}
                    >
                      <td className="py-3 px-4 font-semibold text-slate-700 w-1/3 border-b border-slate-100">
                        {spec.key}
                      </td>
                      <td className="py-3 px-4 text-slate-600 border-b border-slate-100">
                        {spec.value}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Warranty info */}
        {product.warranty && (
          <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-200/80 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-slate-900 text-sm">Official Warranty Details</div>
              <div className="text-slate-600 text-xs mt-0.5">{product.warranty}</div>
            </div>
          </div>
        )}

        {/* Customer Reviews Section */}
        <div className="pt-4 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-100">
            <h2 className="text-xl font-bold text-slate-900">
              Verified Customer Reviews ({product.reviews?.length || 0})
            </h2>
            {product.avgRating ? (
              <div className="flex items-center gap-2">
                <div className="flex text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < Math.round(product.avgRating!) ? "fill-current" : "text-slate-200"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm font-bold text-slate-800">
                  {product.avgRating.toFixed(1)} / 5.0
                </span>
              </div>
            ) : null}
          </div>

          {/* Review Submission Form */}
          <ReviewForm productId={product.id} />

          {/* Approved Reviews List */}
          {(!product.reviews || product.reviews.length === 0) ? (
            <p className="text-xs text-slate-400">
              There are no reviews for this product yet. Be the first to share your experience!
            </p>
          ) : (
            <div className="space-y-4">
              {product.reviews.map((rev: any) => (
                <div key={rev.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-800 text-sm">{rev.customerName}</span>
                      <span className="text-[10px] text-emerald-600 bg-emerald-100/80 px-2 py-0.5 rounded font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Verified Customer
                      </span>
                    </div>
                    <div className="flex text-amber-400">
                      {[...Array(rev.rating)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {rev.comment}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="space-y-6 pt-6">
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Related Electronics You May Like
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((rel: any) => (
              <ProductCard
                key={rel.id}
                product={rel}
                whatsappNumber={whatsappNumber}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
