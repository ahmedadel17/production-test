import React from 'react'
import ProductCard2 from './productCard2'
import { Product } from '@/app/dummyData/products';
import ProductPagination from './productPagination';
import { getTranslations } from 'next-intl/server';

interface ProductsPageProps {
  products: Product[];
  gridColsClass: string;
  searchQuery: string;
  currentPageFromAPI: number;
  totalPages: number;
  totalItems: number;
  itemsPerPageFromAPI: number;
}

async function ProductsPage({
  products,
  gridColsClass,
  searchQuery,
  currentPageFromAPI,
  totalPages,
  totalItems,
  itemsPerPageFromAPI,
}: ProductsPageProps) {
  const t = await getTranslations();
  return (
    <>
           {/* Products Grid */}
           <div className="te-products">

{products?.length > 0 ? (
  <div
    id="products-grid"
    className={`grid gap-3 ${gridColsClass} lg:gap-6`}
  >
    {products?.map((product: Product) => (
      <ProductCard2 key={product.id} product={product} />
      
    ))}
  </div>
) : (
  <div className="text-center py-12">
    <div className="text-gray-500 dark:text-gray-400">
      <svg className="mx-auto h-12 w-12 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
      </svg>
      <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
        {searchQuery ? t('No products found for your search') : t('No products found')}
      </h3>
      <p className="text-gray-500 dark:text-gray-400">
        {searchQuery 
          ? `${t('No products found for keyword')} "${searchQuery}". ${t('Try different keywords or browse all products')}.` 
          : t('Try adjusting your search or filter criteria')
        }
      </p>
      {searchQuery && (
        <a 
          href="/products"
          className="mt-4 inline-block px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors"
        >
          {t('Browse All Products')}
        </a>
      )}
    </div>
  </div>
)}
</div>

      {/* Pagination */}
      <ProductPagination
        currentPage={currentPageFromAPI}
        totalPages={totalPages}
        totalItems={totalItems}
        itemsPerPage={itemsPerPageFromAPI}
      />
    </>
  )
}

export default ProductsPage
