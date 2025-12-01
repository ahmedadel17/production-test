'use client';

import React, { useEffect, useState, useCallback } from 'react'
import ProductCard2 from './productCard2'
import { Product } from '@/app/dummyData/products';
import ProductPagination from './productPagination';
import getRequest from '../../../helpers/get';
import { useAuth } from '@/app/hooks/useAuth';
import { useLocale, useTranslations } from 'next-intl';

interface ProductsPageProps {
  gridColsClass: string;
  searchQuery: string;
  currentPage: number;
  itemsPerPage: number;
  sortBy: string;
  category?: string;
  categoriesArray?: string[];
  priceMin?: string;
  priceMax?: string;
  sizes?: string;
  colors?: string;
  attributes?: string;
}

function ProductsPage({
    gridColsClass,
    searchQuery,
    currentPage,
    itemsPerPage,
    sortBy,
    category,
    categoriesArray = [],
    priceMin,
    priceMax,
    sizes,
    colors,
    attributes,
}: ProductsPageProps) {
  const { token } = useAuth();
  const locale = useLocale();
  const t = useTranslations();
  
  const [isLoading, setIsLoading] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPageFromAPI, setCurrentPageFromAPI] = useState(currentPage);
  const [itemsPerPageFromAPI, setItemsPerPageFromAPI] = useState(itemsPerPage);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      // Build query parameters for API
      const queryParams = new URLSearchParams({
        page: currentPage.toString(),
        limit: itemsPerPage.toString(),
        sort: sortBy,
      });

      // Handle categories[] array format for API
      if (categoriesArray.length > 0) {
        categoriesArray.forEach((cat: string) => {
          queryParams.append('categories[]', cat);
        });
      } else if (category) {
        queryParams.append('category', category);
      }
      
      if (priceMin) queryParams.append('min_price', priceMin);
      if (priceMax) queryParams.append('max_price', priceMax);
      if (searchQuery && searchQuery.trim()) queryParams.append('keyword', searchQuery.trim());
      if (sizes) queryParams.append('sizes', sizes);
      if (colors) queryParams.append('colors', colors);
      if (attributes) queryParams.append('attributes', attributes);

      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      
      const response = await getRequest(
        `/catalog/products?${queryParams.toString()}`,
        headers,
        token,
        locale
      );

      // Process the response data
      const productsData = response?.data;
      const fetchedProducts = (productsData?.items || []).map((product: Product & { is_favourite?: boolean }) => ({
        ...product,
        is_favourite: product.is_favourite || false // Ensure is_favourite property exists
      }));
      
      // Extract pagination data from the API response (not from props)
      const paginationData = productsData?.paginate || {};
      const fetchedTotalItems = paginationData.total || 0;
      const fetchedTotalPages = paginationData.total_pages || 0;
      const fetchedCurrentPage = paginationData.current_page || currentPage;
      const fetchedItemsPerPage = paginationData.per_page || itemsPerPage;

      setProducts(fetchedProducts);
      // Store pagination values from API response in state
      setTotalItems(fetchedTotalItems);
      setTotalPages(fetchedTotalPages);
      setCurrentPageFromAPI(fetchedCurrentPage);
      setItemsPerPageFromAPI(fetchedItemsPerPage);
    } catch (err) {
      console.error('Error fetching products:', err);
      const errorMessage = err instanceof Error ? err.message : 'Error loading products. Please try again later.';
      setError(errorMessage);
      setProducts([]);
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, itemsPerPage, sortBy, category, categoriesArray, priceMin, priceMax, searchQuery, sizes, colors, attributes, token, locale]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);
  if (isLoading) {
    return (
      <div className="te-products">
        <div className="text-center py-12">
          <div className="flex flex-col items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mb-4"></div>
            <p className="text-gray-500 dark:text-gray-400">{t('Loading products')}...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="te-products">
        <div className="text-center py-12">
          <div className="text-red-500">
            <svg className="mx-auto h-12 w-12 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              {t('Error loading products')}
            </h3>
            <p className="text-gray-500 dark:text-gray-400">{error}</p>
            <button
              onClick={() => fetchProducts()}
              className="mt-4 inline-block px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors"
            >
              {t('Retry') || 'Try Again'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
           {/* Products Grid */}
           <div className="te-products">

{products.length > 0 ? (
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

      {/* Pagination - using values from API response, not props */}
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
