import React from 'react'
import ProductCard2 from '@/components/product/productCard2'
import {getTranslations} from 'next-intl/server'
async function NewlyAdded({data}: {data: any}) {
    const t = await getTranslations();
  return (
    <section className="te-section">
                    <div className="container">
                        {/* <!-- Product Header --> */}
                        <div className="flex items-end justify-between mb-6 space-x-4 rtl:space-x-reverse">
                            {/* <!-- Title --> */}
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                                {t('New Arrivals')}
                            </h2>
                            <div className="flex items-center space-x-1 rtl:space-x-reverse">
                                <a href="#" className="text-secondary-600 hover:text-secondary-800 hover:underline hover:underline-offset-2 transition-all duration-200">
                                    {t('View More')}
                                </a>
                            </div>
                            

                            
                        </div>

                        <div className="te-products">
                        <div id="products-grid" className="grid gap-3 grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 lg:gap-4">
                        {data?.map((product: any) => (
                      <ProductCard2 key={product.id} product={product} />
                    ))}
                           </div>
                    </div>
                </div>
               
                </section>
  )
}

export default NewlyAdded
