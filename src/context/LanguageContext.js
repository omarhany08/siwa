import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Localization from 'expo-localization';

const LanguageContext = createContext();

const translations = {
  en: {
    account: 'Account',
    active: 'Active',
    adminAccount: 'Admin Account',
    alreadyHaveAccount: 'Already have an account? Login',
    backToDashboard: 'Back to Dashboard',
    cart: 'Cart',
    changePassword: 'Change Password',
    confirmNewPassword: 'Confirm new password',
    createAccount: 'Create your account',
    currentPassword: 'Current password',
    delivered: 'Delivered',
    email: 'Email',
    forgotPassword: 'Forgot password?',
    fullName: 'Full name',
    home: 'Home',
    language: 'Language',
    login: 'Login',
    loginSubtitle: 'Login to track orders and manage your account.',
    logout: 'Logout',
    myAccount: 'My Account',
    needAccount: 'Need an account? Sign up',
    newPassword: 'New password',
    noOrders: 'No orders yet',
    noOrdersText: 'When you place an order, its live status will appear here.',
    order: 'Order',
    orders: 'Orders',
    password: 'Password',
    phone: 'Phone number',
    products: 'products',
    profile: 'Profile',
    recentOrders: 'Recent Orders',
    refresh: 'Refresh',
    saveProfile: 'Save Profile',
    settings: 'Account Settings',
    signUp: 'Sign Up',
    signupSubtitle: 'Sign up to order Siwa products and follow delivery status.',
    totalOrders: 'Total Orders',
    updatePassword: 'Update Password',
    welcomeBack: 'Welcome back',
    wishlist: 'Wishlist',
    shop: 'Shop',
    dates: 'Dates',
    oils: 'Olive Oil',
    karkadeh: 'Karkadeh',
    jam: 'Jam',
    contactUs: 'Contact Us',
    naturalShop: 'Natural ecommerce shop',
  },
  ar: {
    account: 'الحساب',
    active: 'نشط',
    adminAccount: 'حساب المسؤول',
    alreadyHaveAccount: 'لديك حساب؟ تسجيل الدخول',
    backToDashboard: 'العودة للوحة التحكم',
    cart: 'السلة',
    changePassword: 'تغيير كلمة المرور',
    confirmNewPassword: 'تأكيد كلمة المرور الجديدة',
    createAccount: 'إنشاء حساب',
    currentPassword: 'كلمة المرور الحالية',
    delivered: 'تم التسليم',
    email: 'البريد الإلكتروني',
    forgotPassword: 'نسيت كلمة المرور؟',
    fullName: 'الاسم بالكامل',
    home: 'الرئيسية',
    language: 'اللغة',
    login: 'تسجيل الدخول',
    loginSubtitle: 'سجل الدخول لمتابعة الطلبات وإدارة حسابك.',
    logout: 'تسجيل الخروج',
    myAccount: 'حسابي',
    needAccount: 'تحتاج حساب؟ إنشاء حساب',
    newPassword: 'كلمة المرور الجديدة',
    noOrders: 'لا توجد طلبات بعد',
    noOrdersText: 'عند إتمام طلب، ستظهر حالته هنا.',
    order: 'طلب',
    orders: 'الطلبات',
    password: 'كلمة المرور',
    phone: 'رقم الهاتف',
    products: 'منتجات',
    profile: 'الملف الشخصي',
    recentOrders: 'الطلبات الأخيرة',
    refresh: 'تحديث',
    saveProfile: 'حفظ البيانات',
    settings: 'إعدادات الحساب',
    signUp: 'إنشاء حساب',
    signupSubtitle: 'أنشئ حسابا لطلب منتجات سيوة ومتابعة حالة التوصيل.',
    totalOrders: 'إجمالي الطلبات',
    updatePassword: 'تحديث كلمة المرور',
    welcomeBack: 'مرحبا بعودتك',
    wishlist: 'المفضلة',
    shop: 'المتجر',
    dates: 'التمور',
    oils: 'زيت الزيتون',
    karkadeh: 'الكركديه',
    jam: 'المربى',
    contactUs: 'تواصل معنا',
    naturalShop: 'متجر منتجات طبيعية',
  },
};

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState('en');

  useEffect(() => {
    AsyncStorage.getItem('siwa-language').then((savedLanguage) => {
      if (savedLanguage === 'ar' || savedLanguage === 'en') {
        setLanguageState(savedLanguage);
      } else {
        const locale = Localization.getLocales?.()[0];
        setLanguageState(locale?.languageCode === 'ar' ? 'ar' : 'en');
      }
    });
  }, []);

  const setLanguage = async (nextLanguage) => {
    setLanguageState(nextLanguage);
    await AsyncStorage.setItem('siwa-language', nextLanguage);
  };

  const value = useMemo(() => ({
    language,
    isArabic: language === 'ar',
    setLanguage,
    t: (key) => translations[language]?.[key] || translations.en[key] || key,
  }), [language]);

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => useContext(LanguageContext);
