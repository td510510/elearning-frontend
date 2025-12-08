import { Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCartStore } from '@/store/cartStore';
import { useTranslation } from 'react-i18next';

export function Cart() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  // Lấy data và hàm xóa từ store thay vì state cục bộ
  const { items: cartItems, removeItem } = useCartStore();

  const handleRemove = (courseId: string) => {
    removeItem(courseId);
  };

  const subtotal = cartItems.reduce((sum, item) => sum + item.price, 0);
  const tax = subtotal * 0.1;
  const total = subtotal + tax;

  if (cartItems.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center">
          <ShoppingBag className="w-24 h-24 text-gray-300 mx-auto mb-6" />
          <h2 className="text-gray-900 mb-4">{t('cart.emptyTitle')}</h2>
          <p className="text-gray-600 mb-8">{t('cart.emptySubtitle')}</p>
          <button onClick={() => navigate('/courses')} className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">{t('cart.browseCourses')}</button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-gray-900 mb-2">{t('cart.title')}</h1>
        <p className="text-gray-600">{t('cart.coursesInCart', { count: cartItems.length })}</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            {cartItems.map((course) => (
              <div key={course.id} className="p-6 border-b border-gray-200 last:border-0">
                <div className="flex gap-4">
                  <img src={course.thumbnail} alt={course.title} className="w-40 h-24 object-cover rounded-lg flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <h3 className="text-gray-900 mb-2">{course.title}</h3>
                    <p className="text-gray-600 mb-2">{t('common.by')} {course.instructor}</p>
                    <div className="flex items-center gap-3 text-gray-600">
                      <span className="px-2 py-1 bg-gray-100 rounded">{t(`levels.${course.level}`)}</span>
                      <span>{course.duration.replace('hours', t('common.hours'))}</span>
                      <span>{course.lessons} {t('courseDetail.lessons')}</span>
                    </div>
                  </div>
                  <div className="text-right flex flex-col justify-between">
                    <p className="text-gray-900">${course.price.toFixed(2)}</p>
                    <button onClick={() => handleRemove(course.id)} className="text-red-600 hover:text-red-700 flex items-center gap-1 ml-auto">
                      <Trash2 className="w-4 h-4" />
                      <span>{t('cart.remove')}</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sticky top-4">
            <h3 className="text-gray-900 mb-6">{t('cart.orderSummary')}</h3>
            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-gray-600"><span>{t('cart.subtotal')}</span><span>${subtotal.toFixed(2)}</span></div>
              <div className="flex justify-between text-gray-600"><span>{t('cart.tax')}</span><span>${tax.toFixed(2)}</span></div>
              <div className="pt-3 border-t border-gray-200">
                <div className="flex justify-between text-gray-900"><span>{t('cart.total')}</span><span>${total.toFixed(2)}</span></div>
              </div>
            </div>
            <button onClick={() => navigate('/checkout')} className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 mb-4">
              {t('cart.checkout')}
              <ArrowRight className="w-5 h-5" />
            </button>
            <button onClick={() => navigate('/courses')} className="w-full py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">{t('cart.continueShopping')}</button>
            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
              <p className="text-blue-900">{t('cart.guaranteeTitle')}</p>
              <p className="text-blue-700">{t('cart.guaranteeSubtitle')}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
