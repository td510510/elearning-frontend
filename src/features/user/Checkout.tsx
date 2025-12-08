import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreditCard, Lock, CheckCircle2 } from 'lucide-react';
import { courses } from '@/data/mockData';
import { useTranslation } from 'react-i18next';

export function Checkout() {
  const [step, setStep] = useState<'payment' | 'success'>('payment');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'paypal'>('card');
  const navigate = useNavigate();
  const { t } = useTranslation();

  const cartItems = [courses.find(c => c.id === '3')!, courses.find(c => c.id === '6')!];
  const subtotal = cartItems.reduce((sum, item) => sum + item.price, 0);
  const tax = subtotal * 0.1;
  const total = subtotal + tax;

  const handlePayment = (e: React.FormEvent) => {
    e.preventDefault();
    setStep('success');
  };

  if (step === 'success') {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-6">
            <CheckCircle2 className="w-12 h-12 text-green-600" />
          </div>
          <h1 className="text-gray-900 mb-4">{t('checkout.successTitle')}</h1>
          <p className="text-gray-600 mb-8">{t('checkout.successSubtitle')}</p>
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
            <h3 className="text-gray-900 mb-4">{t('checkout.orderDetails')}</h3>
            <div className="space-y-3">
              {cartItems.map(course => (
                <div key={course.id} className="flex justify-between py-2 border-b border-gray-100">
                  <span className="text-gray-700">{course.title}</span>
                  <span className="text-gray-900">${course.price.toFixed(2)}</span>
                </div>
              ))}
              <div className="flex justify-between pt-2">
                <span className="text-gray-900">{t('checkout.total')}</span>
                <span className="text-gray-900">${total.toFixed(2)}</span>
              </div>
            </div>
          </div>
          <div className="flex gap-4 justify-center">
            <button onClick={() => navigate('/dashboard')} className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">{t('checkout.goToDashboard')}</button>
            <button onClick={() => navigate('/courses')} className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">{t('checkout.browseMore')}</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-gray-900 mb-2">{t('checkout.title')}</h1>
        <p className="text-gray-600">{t('checkout.subtitle')}</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-gray-900 mb-6">{t('checkout.paymentMethod')}</h2>
            <div className="flex gap-4 mb-6">
              <button onClick={() => setPaymentMethod('card')} className={`flex-1 p-4 border-2 rounded-lg transition-colors ${paymentMethod === 'card' ? 'border-blue-600 bg-blue-50' : 'border-gray-200 hover:border-gray-300'}`}>
                <CreditCard className="w-6 h-6 mx-auto mb-2" />
                <p className="text-gray-900">{t('checkout.creditCard')}</p>
              </button>
              <button onClick={() => setPaymentMethod('paypal')} className={`flex-1 p-4 border-2 rounded-lg transition-colors ${paymentMethod === 'paypal' ? 'border-blue-600 bg-blue-50' : 'border-gray-200 hover:border-gray-300'}`}>
                <div className="w-6 h-6 mx-auto mb-2 bg-blue-600 rounded"></div>
                <p className="text-gray-900">{t('checkout.paypal')}</p>
              </button>
            </div>
            {paymentMethod === 'card' ? (
              <form onSubmit={handlePayment} className="space-y-4">
                <div>
                  <label className="block text-gray-700 mb-2">{t('checkout.cardNumber')}</label>
                  <input type="text" placeholder="1234 5678 9012 3456" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" required />
                </div>
                <div>
                  <label className="block text-gray-700 mb-2">{t('checkout.cardholderName')}</label>
                  <input type="text" placeholder="John Doe" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-700 mb-2">{t('checkout.expiryDate')}</label>
                    <input type="text" placeholder="MM/YY" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" required />
                  </div>
                  <div>
                    <label className="block text-gray-700 mb-2">{t('checkout.cvv')}</label>
                    <input type="text" placeholder="123" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" required />
                  </div>
                </div>
                <div className="pt-4">
                  <button type="submit" className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2">
                    <Lock className="w-5 h-5" />
                    {t('checkout.completePurchase')} - ${total.toFixed(2)}
                  </button>
                </div>
              </form>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-600 mb-6">{t('checkout.redirectPaypal')}</p>
                <button onClick={handlePayment} className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">{t('checkout.continuePaypal')}</button>
              </div>
            )}
            <div className="mt-6 flex items-center gap-2 text-gray-600">
              <Lock className="w-4 h-4" />
              <p>{t('checkout.securePayment')}</p>
            </div>
          </div>
        </div>
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sticky top-4">
            <h3 className="text-gray-900 mb-6">{t('checkout.orderSummary')}</h3>
            <div className="space-y-4 mb-6">
              {cartItems.map(course => (
                <div key={course.id} className="flex gap-3">
                  <img src={course.thumbnail} alt={course.title} className="w-16 h-12 object-cover rounded" />
                  <div className="flex-1 min-w-0">
                    <p className="text-gray-900 line-clamp-2">{course.title}</p>
                    <p className="text-gray-600">${course.price.toFixed(2)}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="space-y-3 pt-4 border-t border-gray-200">
              <div className="flex justify-between text-gray-600"><span>{t('checkout.subtotal')}</span><span>${subtotal.toFixed(2)}</span></div>
              <div className="flex justify-between text-gray-600"><span>{t('checkout.tax')}</span><span>${tax.toFixed(2)}</span></div>
              <div className="pt-3 border-t border-gray-200">
                <div className="flex justify-between text-gray-900"><span>{t('checkout.total')}</span><span>${total.toFixed(2)}</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
