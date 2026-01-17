import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Loader } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '@/store/authStore';
import { useCartStore } from '@/store/cartStore';
import { orderApi, cartApi, type CreateOrderPayload, type CartItem } from '@/services/order.api';

interface OrderCreateResponse {
  message?: string;
  data?: {
    order_id: string | number;
    total_amount: number;
    total_courses: number;
    status: string;
    payment_method: string;
  };
}

export function Checkout() {
  const [step, setStep] = useState<'review' | 'success'>('review');
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [totalPrice, setTotalPrice] = useState(0);
  const [orderResult, setOrderResult] = useState<OrderCreateResponse['data'] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'CARD' | 'BANK_TRANSFER'>('COD');
  const [purchasedItems, setPurchasedItems] = useState<CartItem[]>([]);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user } = useAuthStore();
  const { fetchCart: refreshCartStore } = useCartStore();

  const fetchCart = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await cartApi.getCart() as { data: { items: CartItem[]; total_price: number } };
      setCartItems(response.data.items);
      setTotalPrice(response.data.total_price);
    } catch (err: unknown) {
      console.error('Error fetching cart:', err);
      let message = t('checkout.cartLoadError') || 'Failed to load cart';
      if (typeof err === 'object' && err && 'response' in err) {
        const anyErr = err as { response?: { data?: { message?: string } } };
        message = anyErr.response?.data?.message || message;
      }
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, [t]);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchCart();
  }, [user, navigate, fetchCart]);

  const tax = totalPrice * 0.1;
  const total = totalPrice + tax;

  const handlePurchase = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsProcessing(true);

    try {
      if (!user) {
        navigate('/login');
        return;
      }

      const payload: CreateOrderPayload = {
        payment_method: paymentMethod,
      };

      const data = await orderApi.createOrder(payload) as OrderCreateResponse;

      // Immediately mark order as paid to trigger activation email from backend
      if (data?.data?.order_id) {
        orderApi.markAsPaid(String(data.data.order_id)).catch(() => null);
      }

      // Preserve current cart items for the success screen before backend clears cart
      setPurchasedItems(cartItems);

      // Refresh global cart store to update navbar badge and other consumers
      await refreshCartStore();

      setOrderResult(data.data || null);
      setSuccessMessage(data.message || t('checkout.successSubtitle'));
      setStep('success');
      alert(data.message || t('checkout.successTitle') || 'Order created successfully!');
    } catch (err: unknown) {
      console.error('Purchase error:', err);
      let message = t('checkout.purchaseError') || 'Purchase failed. Please try again.';
      if (typeof err === 'object' && err && 'response' in err) {
        const anyErr = err as { response?: { data?: { message?: string } } };
        message = anyErr.response?.data?.message || message;
      }
      setError(message);
      alert(message);
    } finally {
      setIsProcessing(false);
    }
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

  if (step === 'success') {
    const itemsToDisplay = purchasedItems.length > 0 ? purchasedItems : cartItems;

    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-6">
            <CheckCircle2 className="w-12 h-12 text-green-600" />
          </div>
          <h1 className="text-gray-900 mb-2">{t('checkout.successTitle')}</h1>
          <p className="text-gray-600 mb-2">{successMessage || t('checkout.successSubtitle')}</p>
          {orderResult?.order_id && (
            <p className="text-gray-700 font-semibold">{t('checkout.orderId', { id: orderResult.order_id })}</p>
          )}
          {user?.email && (
            <p className="text-gray-600 text-sm">{t('checkout.activationCodeSentTo')} <strong>{user.email}</strong></p>
          )}
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
          <h3 className="text-gray-900 font-semibold mb-4">{t('checkout.orderDetails')}</h3>
          <div className="space-y-3">
            {itemsToDisplay.map(item => (
              <div key={item.id} className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-gray-700">{item.course.title}</span>
                <span className="text-gray-900">{Number(item.course.price).toLocaleString('vi-VN')} VND</span>
              </div>
            ))}
            <div className="flex justify-between pt-2 border-t border-gray-200">
              <span className="text-gray-900 font-semibold">{t('checkout.total')}</span>
              <span className="text-gray-900 font-semibold">{(orderResult?.total_amount || total).toLocaleString('vi-VN')} VND</span>
            </div>
            {orderResult?.payment_method && (
              <div className="flex justify-between text-sm text-gray-600">
                <span>{t('checkout.paymentMethod')}</span>
                <span className="capitalize">{orderResult.payment_method}</span>
              </div>
            )}
            {orderResult?.status && (
              <div className="flex justify-between text-sm text-gray-600">
                <span>{t('purchaseHistory.status')}</span>
                <span className="capitalize">Thành công</span>
              </div>
            )}
          </div>
        </div>

        <div className="flex gap-4 justify-center">
          <button onClick={() => navigate('/dashboard')} className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">{t('checkout.goToDashboard')}</button>
          <button onClick={() => navigate('/courses')} className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">{t('checkout.browseMore')}</button>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center">
          <h2 className="text-gray-900 mb-4">{t('cart.emptyTitle')}</h2>
          <p className="text-gray-600 mb-8">{t('cart.emptySubtitle')}</p>
          <button onClick={() => navigate('/courses')} className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">{t('cart.browseCourses')}</button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-gray-900 mb-2">{t('checkout.title')}</h1>
        <p className="text-gray-600">{t('checkout.subtitleDirect')}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          {/* Order Review */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
            <h2 className="text-gray-900 font-semibold mb-4">{t('checkout.orderDetails')}</h2>
            <div className="space-y-4 divide-y divide-gray-200">
              {cartItems.map(item => (
                <div key={item.id} className="py-4 flex gap-4">
                  <img src={item.course.thumbnail} alt={item.course.title} className="w-24 h-16 object-cover rounded" />
                  <div className="flex-1 min-w-0">
                    <p className="text-gray-900 font-medium line-clamp-2">{item.course.title}</p>
                    <p className="text-gray-600 text-sm">{t('common.by')} {item.course.instructor}</p>
                    <p className="text-gray-900 font-semibold mt-2">{Number(item.course.price).toLocaleString('vi-VN')} VND</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Contact Email */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <form onSubmit={handlePurchase} className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-700 font-medium">{t('checkout.contactEmail')}</p>
                  <p className="text-gray-600 text-sm">{user?.email || 'No email'}</p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/profile')}
                  className="text-sm text-blue-600 hover:text-blue-700"
                >
                  {t('checkout.updateEmail')}
                </button>
              </div>

              {/* Payment Method Selection */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="block text-gray-700 font-medium">
                    {t('checkout.paymentMethod')}
                  </label>
                </div>

                <div className="grid gap-3 sm:grid-cols-1">
                  {[{
                    value: 'COD' as const,
                    title: 'Cash on Delivery (COD)',
                    description: 'Pay when you receive access',
                  }, {
                    value: 'CARD' as const,
                    title: 'Credit/Debit Card',
                    description: 'Pay securely with your card',
                  }, {
                    value: 'BANK_TRANSFER' as const,
                    title: 'Bank Transfer',
                    description: 'Transfer directly to our bank account',
                  }].map(option => (
                    <label
                      key={option.value}
                      className={`flex gap-3 p-4 border rounded-lg cursor-pointer transition-colors items-center ${paymentMethod === option.value ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:bg-gray-50'}`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={option.value}
                        checked={paymentMethod === option.value}
                        onChange={(e) => setPaymentMethod(e.target.value as typeof option.value)}
                        className="mt-1"
                      />
                      <div>
                        <p className="text-gray-900 font-medium">{option.title}</p>
                        <p className="text-gray-600 text-sm">{option.description}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isProcessing || cartItems.length === 0}
                className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
              >
                {isProcessing ? (
                  <>
                    <Loader className="w-5 h-5 animate-spin" />
                    {t('checkout.processing')}
                  </>
                ) : (
                  <>
                    {t('checkout.buyNow')} - {Number(total).toLocaleString('vi-VN')} VND
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Summary Sidebar */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sticky top-4">
            <h3 className="text-gray-900 font-semibold mb-4 text-lg">{t('cart.orderSummary')}</h3>
            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-gray-600">
                <span>{t('cart.subtotal')}</span>
                <span>{Number(totalPrice).toLocaleString('vi-VN')} VND</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>{t('cart.tax')}</span>
                <span>{Number(tax).toLocaleString('vi-VN')} VND</span>
              </div>
              <div className="pt-3 border-t border-gray-200">
                <div className="flex justify-between text-gray-900 font-semibold text-lg">
                  <span>{t('cart.total')}</span>
                  <span>{Number(total).toLocaleString('vi-VN')} VND</span>
                </div>
              </div>
            </div>
            <button
              onClick={() => navigate('/cart')}
              className="w-full py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm"
            >
              {t('checkout.editCart')}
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
