import { useEffect, useState } from 'react';
import { Trash2, ShoppingBag, ArrowRight, Loader } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { cartApi, type CartItem } from '@/services/order.api';
import { useAuthStore } from '@/store/authStore';

export function Cart() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user } = useAuthStore();

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [totalPrice, setTotalPrice] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | number | null>(null);

  const fetchCart = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await cartApi.getCart() as { data: { items: CartItem[]; total_price: number } };
      setCartItems(response.data.items);
      setTotalPrice(response.data.total_price);
    } catch (err: unknown) {
      console.error('Error fetching cart:', err);
      let message = t('cart.emptySubtitle');
      if (typeof err === 'object' && err && 'response' in err) {
        const anyErr = err as { response?: { data?: { message?: string } } };
        message = anyErr.response?.data?.message || message;
      }
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchCart();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, navigate]);

  const handleRemove = async (cartId: string | number) => {
    try {
      setRemovingId(cartId);
      await cartApi.removeFromCart(cartId);
      setCartItems(prev => prev.filter(item => item.id !== cartId));
      setTotalPrice(prev => prev - (cartItems.find(c => c.id === cartId)?.course.price || 0));
    } catch (err: unknown) {
      console.error('Error removing from cart:', err);
      let message = t('cart.removeError') || 'Failed to remove item';
      if (typeof err === 'object' && err && 'response' in err) {
        const anyErr = err as { response?: { data?: { message?: string } } };
        message = anyErr.response?.data?.message || message;
      }
      setError(message);
    } finally {
      setRemovingId(null);
    }
  };

  const handleCheckout = () => {
    navigate('/checkout');
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">{t('common.loading')}</p>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center">
          <ShoppingBag className="w-24 h-24 text-gray-300 mx-auto mb-6" />
          <h2 className="text-gray-900 mb-4 text-2xl font-bold">{t('cart.emptyTitle')}</h2>
          <p className="text-gray-600 mb-8">{t('cart.emptySubtitle')}</p>
          <button
            onClick={() => navigate('/courses')}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            {t('cart.browseCourses')}
          </button>
        </div>
      </div>
    );
  }

  const tax = totalPrice * 0.1;
  const total = totalPrice + tax;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">{t('cart.title')}</h1>
        <p className="text-gray-600">{t('cart.coursesInCart', { count: cartItems.length })}</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 divide-y divide-gray-200">
            {cartItems.map((item) => (
              <div key={item.id} className="p-6 flex gap-4">
                <img
                  src={item.course.thumbnail}
                  alt={item.course.title}
                  className="w-40 h-24 object-cover rounded-lg flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <h3 className="text-gray-900 font-semibold mb-2">{item.course.title}</h3>
                  <p className="text-gray-600 text-sm mb-3">{t('common.by')} {item.course.instructor}</p>
                </div>
                <div className="text-right flex flex-col justify-between items-end">
                  <p className="text-lg font-semibold text-gray-900">
                    {Number(item.course.price).toLocaleString('vi-VN')} VND
                  </p>
                  <button
                    onClick={() => handleRemove(item.id)}
                    disabled={removingId === item.id}
                    className="text-red-600 hover:text-red-700 flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>{t('cart.remove')}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sidebar Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sticky top-4">
            <h3 className="text-gray-900 font-semibold mb-6 text-lg">{t('cart.orderSummary')}</h3>
            <div className="space-y-4 mb-6">
              <div className="flex justify-between text-gray-600">
                <span>{t('cart.subtotal')}</span>
                <span>{Number(totalPrice).toLocaleString('vi-VN')} VND</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>{t('cart.tax')}</span>
                <span>{Number(tax).toLocaleString('vi-VN')} VND</span>
              </div>
              <div className="pt-4 border-t border-gray-200">
                <div className="flex justify-between font-semibold text-gray-900 text-lg">
                  <span>{t('cart.total')}</span>
                  <span>{Number(total).toLocaleString('vi-VN')} VND</span>
                </div>
              </div>
            </div>

            <button
              onClick={handleCheckout}
              className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center justify-center gap-2 mb-3"
            >
              {t('cart.checkout')}
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => navigate('/courses')}
              className="w-full py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm"
            >
              {t('cart.continueShopping')}
            </button>

            <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-sm font-semibold text-gray-900 mb-2">{t('cart.guaranteeTitle')}</p>
              <p className="text-xs text-gray-600">{t('cart.guaranteeSubtitle')}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
