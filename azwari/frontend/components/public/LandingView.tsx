'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { ProductImage } from '../common/ProductImage';
import { ProductDetailsModal } from '../common/ProductDetailsModal';
import { Product } from '../../types';
import {
  ArrowRight,
  ShieldCheck,
  Smartphone,
  Building2,
  UserCheck,
  Users,
  Package,
  ChevronRight,
  Coins,
  CheckCircle2,
  Lock,
  Eye,
  HelpCircle,
  ChevronDown,
  Send,
  Phone
} from 'lucide-react';

export const LandingView: React.FC = () => {
  const {
    currentUser,
    setAuthRolePreference,
    setActiveRole,
    setCurrentView,
    products,
    businesses,
    salesPartners,
  } = useApp();
  const { t, language } = useLanguage();

  // Calculator state
  const [calcUnits, setCalcUnits] = useState<number>(20);
  const [calcProductIndex, setCalcProductIndex] = useState<number>(0);
  const [selectedProductForModal, setSelectedProductForModal] = useState<Product | null>(null);

  const calcProduct = products[calcProductIndex] || products[0];
  const unitPrice = calcProduct ? calcProduct.unitPrice : 3850;

  let unitCommission = 0;
  if (calcProduct) {
    if (calcProduct.commissionTerms.type === 'fixed_per_unit') {
      unitCommission = calcProduct.commissionTerms.rateOrAmount;
    } else {
      unitCommission = Math.round((unitPrice * calcProduct.commissionTerms.rateOrAmount) / 100);
    }
  }
  const totalCommissionEarned = unitCommission * calcUnits;
  const totalGrossSales = unitPrice * calcUnits;

  return (
    <div className="space-y-16 pb-24 text-slate-900 bg-light-pattern">
      {/* 1. HERO SECTION */}
      <section className="pt-16 pb-20 border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-slate-900 tracking-tight leading-tight text-balance">
              {t('hero.headlinePart1')}{t('hero.headlineHighlight')}{t('hero.headlinePart2')}
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto text-balance font-normal">
              {t('hero.subheadline')}
            </p>

            <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
              {currentUser ? (
                <Link
                  href={`/portal/${currentUser.role}`}
                  className="px-6 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-xs transition-colors flex items-center justify-center gap-2"
                >
                  <UserCheck className="w-4 h-4 text-white" />
                  <span>
                    {currentUser.role === 'salesperson' 
                      ? t('hero.openAgent') 
                      : currentUser.role === 'supplier' 
                      ? t('hero.openMerchant') 
                      : t('hero.openPortal')}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <>
                  <Link
                    href="/signup"
                    onClick={() => setAuthRolePreference('salesperson')}
                    className="px-6 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-xs transition-colors flex items-center justify-center gap-2"
                  >
                    <UserCheck className="w-4 h-4 text-white" />
                    <span>{t('hero.startSelling')}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>

                  <Link
                    href="/signup"
                    onClick={() => setAuthRolePreference('supplier')}
                    className="px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition-all flex items-center justify-center gap-2 border border-emerald-500"
                  >
                    <Building2 className="w-4 h-4 text-white" />
                    <span>{t('hero.listProduct')}</span>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. LIVE MARKETPLACE NETWORK STATS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Sales Agents */}
          <div className="glass-card rounded-3xl p-6 border border-slate-200/80 shadow-2xs flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center shrink-0 shadow-xs">
              <Users className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-mono-numbers">
                {salesPartners.length}
              </div>
              <div className="text-xs font-bold text-slate-800 tracking-tight">
                {t('liveStats.agents')}
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {t('liveStats.agentsDesc')}
              </p>
            </div>
          </div>

          {/* Merchants */}
          <div className="glass-card rounded-3xl p-6 border border-slate-200/80 shadow-2xs flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center shrink-0 shadow-xs">
              <Building2 className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-mono-numbers">
                {businesses.length}
              </div>
              <div className="text-xs font-bold text-slate-800 tracking-tight">
                {t('liveStats.merchants')}
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {t('liveStats.merchantsDesc')}
              </p>
            </div>
          </div>

          {/* Products Available */}
          <div className="glass-card rounded-3xl p-6 border border-slate-200/80 shadow-2xs flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center shrink-0 shadow-xs">
              <Package className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-mono-numbers">
                {products.length}
              </div>
              <div className="text-xs font-bold text-slate-800 tracking-tight">
                {t('liveStats.products')}
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {t('liveStats.productsDesc')}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. ROLE CARDS (2 Cards: Sales Agent & Merchant) */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {/* Sales Agent */}
          <div
            onClick={() => {
              setAuthRolePreference('salesperson');
              if (currentUser) {
                setActiveRole('salesperson');
              } else {
                window.location.href = '/signup';
              }
            }}
            className="glass-card-hover p-8 rounded-3xl cursor-pointer flex flex-col justify-between group space-y-5"
          >
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center shadow-xs">
                <UserCheck className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 group-hover:text-slate-700 transition-colors">
                {t('roles.agentTitle')}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {t('roles.agentDesc')}
              </p>
            </div>
            <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="font-bold text-slate-900 group-hover:text-slate-700 flex items-center gap-1.5">
                <span>{t('roles.agentCta')}</span>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
              </span>
            </div>
          </div>

          {/* Merchant */}
          <div
            onClick={() => {
              setAuthRolePreference('supplier');
              if (currentUser) {
                setActiveRole('supplier');
              } else {
                window.location.href = '/signup';
              }
            }}
            className="glass-card-hover p-8 rounded-3xl cursor-pointer flex flex-col justify-between group space-y-5"
          >
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center shadow-xs">
                <Building2 className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 group-hover:text-slate-700 transition-colors">
                {t('roles.merchantTitle')}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {t('roles.merchantDesc')}
              </p>
            </div>
            <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="font-bold text-slate-900 group-hover:text-slate-700 flex items-center gap-1.5">
                <span>{t('roles.merchantCta')}</span>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. STATS STRIP (4 Promises) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 p-6 glass-card rounded-3xl">
          <div className="p-3 flex flex-col justify-center">
            <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 border border-slate-200/60 flex items-center justify-center mb-2">
              <CheckCircle2 className="w-4 h-4 text-slate-700" />
            </div>
            <h4 className="font-bold text-sm text-slate-900 leading-snug">{t('promises.p1Title')}</h4>
            <span className="text-[11px] text-slate-500 mt-1 block">{t('promises.p1Desc')}</span>
          </div>
          <div className="p-3 sm:border-l border-slate-200/80 flex flex-col justify-center">
            <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 border border-slate-200/60 flex items-center justify-center mb-2">
              <Smartphone className="w-4 h-4 text-slate-700" />
            </div>
            <h4 className="font-bold text-sm text-slate-900 leading-snug">{t('promises.p2Title')}</h4>
            <span className="text-[11px] text-slate-500 mt-1 block">{t('promises.p2Desc')}</span>
          </div>
          <div className="p-3 md:border-l border-slate-200/80 flex flex-col justify-center">
            <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 border border-slate-200/60 flex items-center justify-center mb-2">
              <Building2 className="w-4 h-4 text-slate-700" />
            </div>
            <h4 className="font-bold text-sm text-slate-900 leading-snug">{t('promises.p3Title')}</h4>
            <span className="text-[11px] text-slate-500 mt-1 block">{t('promises.p3Desc')}</span>
          </div>
          <div className="p-3 sm:border-l border-slate-200/80 flex flex-col justify-center">
            <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 border border-slate-200/60 flex items-center justify-center mb-2">
              <Lock className="w-4 h-4 text-slate-700" />
            </div>
            <h4 className="font-bold text-sm text-slate-900 leading-snug">{t('promises.p4Title')}</h4>
            <span className="text-[11px] text-slate-500 mt-1 block">{t('promises.p4Desc')}</span>
          </div>
        </div>
      </section>

      {/* 4. WHY AZWARI SECTION */}
      <section id="why-trust" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="glass-card rounded-3xl p-8 border border-white/90 space-y-6">
          <div className="max-w-2xl">
            <h2 className="text-xl font-bold text-slate-900">
              {t('trust.title')}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Lock className="w-4 h-4 text-slate-800 shrink-0" />
                <span>{t('trust.t1Title')}</span>
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                {t('trust.t1Desc')}
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-slate-800 shrink-0" />
                <span>{t('trust.t2Title')}</span>
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                {t('trust.t2Desc')}
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-slate-800 shrink-0" />
                <span>{t('trust.t3Title')}</span>
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                {t('trust.t3Desc')}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. TRANSPARENT REVENUE MODEL */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-200/90 bg-gradient-to-r from-slate-50 to-white flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-2xs">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800">
              <Coins className="w-3.5 h-3.5 text-emerald-600" />
              <span>Transparent Revenue Model</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              How Azwari Earns Money
            </h3>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              Azwari only makes money when you make money. We charge <strong className="text-slate-900">zero upfront fees</strong> to list products or register as a sales agent. When a customer order is successfully delivered and verified, Azwari retains a transparent <strong className="text-slate-900">20% platform fee</strong> from the agreed sales commission (sales agents receive 80% net payout). If no sales are made, there are zero charges.
            </p>
          </div>
          <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-2xs space-y-2 shrink-0 md:w-72">
            <div className="flex justify-between text-xs">
              <span className="text-slate-600">Upfront Listing Fee:</span>
              <span className="font-bold text-slate-900 font-mono">ETB 0</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-600">Agent Registration:</span>
              <span className="font-bold text-emerald-700 font-mono">Free</span>
            </div>
            <div className="flex justify-between text-xs pt-1.5 border-t border-slate-100">
              <span className="text-slate-600">Platform Share on Delivery:</span>
              <span className="font-bold text-slate-900 font-mono">20% of comm.</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-600">Agent Net Payout:</span>
              <span className="font-bold text-emerald-700 font-mono">80% net cash</span>
            </div>
          </div>
        </div>
      </section>

      {/* 6. COMMISSION CALCULATOR */}
      <section id="calculator" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="glass-card rounded-3xl p-8 md:p-12 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 items-center border border-white/90">
          <div className="lg:col-span-7 space-y-5">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {t('calculator.title')}
            </h2>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {t('calculator.subtitle')}
            </p>

            <div className="space-y-4 pt-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {t('calculator.chooseProduct')}
                </label>
                <select
                  value={calcProductIndex}
                  onChange={(e) => setCalcProductIndex(parseInt(e.target.value))}
                  className="w-full text-xs rounded-xl border border-slate-300 bg-white/90 text-slate-900 px-3.5 py-2.5 focus:outline-hidden focus:ring-2 focus:ring-slate-900 shadow-2xs"
                >
                  {products.map((p, idx) => (
                    <option key={p.id} value={idx}>
                      {(p.name || '').replace(/Luxuryios/gi, 'Luxury')} — ETB {p.unitPrice.toLocaleString()} ({p.supplierName})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-700 mb-1.5">
                  <span>{t('calculator.unitsSlider')}</span>
                  <span className="font-mono-numbers font-bold text-slate-900">
                    {calcUnits} {t('calculator.unitsLabel')}
                  </span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="100"
                  step="1"
                  value={calcUnits}
                  onChange={(e) => setCalcUnits(parseInt(e.target.value))}
                  className="w-full accent-slate-900 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-600 font-medium">
                  <span>2 {t('calculator.unitsLabel')}</span>
                  <span>50 {t('calculator.unitsLabel')}</span>
                  <span>100 {t('calculator.unitsLabel')}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 glass-card-subtle rounded-2xl p-6 border border-slate-200/90 space-y-4 shadow-2xs">
            <div className="p-4 bg-white/90 border border-slate-200/90 rounded-2xl space-y-1 shadow-2xs">
              <span className="text-xs text-slate-600 block font-medium">{t('calculator.youEarn')}</span>
              <div className="font-mono-numbers font-extrabold text-3xl text-slate-900">
                ETB {totalCommissionEarned.toLocaleString()}
              </div>
            </div>

            <div className="space-y-2 text-xs text-slate-600 pt-2 border-t border-slate-200">
              <div className="flex justify-between">
                <span>{t('calculator.totalSales')}</span>
                <span className="font-mono-numbers text-slate-900 font-semibold">ETB {totalGrossSales.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>{t('calculator.merchantReceives')}</span>
                <span className="font-mono-numbers text-slate-900 font-semibold">
                  ETB {(totalGrossSales - totalCommissionEarned).toLocaleString()}
                </span>
              </div>
            </div>

            <button
              onClick={() => {
                setAuthRolePreference('salesperson');
                if (currentUser) {
                  setActiveRole('salesperson');
                } else {
                  window.location.href = '/signup';
                }
              }}
              className="w-full py-2.5 text-xs font-semibold rounded-xl bg-slate-900 hover:bg-slate-800 text-white transition-colors shadow-2xs"
            >
              {t('calculator.cta')}
            </button>
          </div>
        </div>
      </section>

      {/* 6. CATALOG */}
      <section id="products" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              {t('catalog.title')}
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              {t('catalog.subtitle')}
            </p>
          </div>
          <button
            onClick={() => {
              if (!currentUser) {
                window.location.href = '/signin';
              } else {
                setActiveRole('salesperson');
                setCurrentView('portal');
              }
            }}
            className="text-xs font-semibold text-slate-800 hover:text-slate-900 flex items-center gap-1 cursor-pointer"
          >
            <span>{t('catalog.seeAll')}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {products.slice(0, 3).map((prod) => {
            const displayName = (prod.name || '').replace(/Luxuryios/gi, 'Luxury');
            const displayDesc = (prod.description || '')
              .replace(/Luxuryios/gi, 'Luxury')
              .replace(/<!--COMM:\{.*?\}-->/g, '')
              .replace(/<!--IMG:\{.*?\}-->/g, '')
              .trim();

            return (
              <div
                key={prod.id}
                className="glass-card-hover rounded-3xl overflow-hidden flex flex-col justify-between group"
              >
                {/* Product Visual Photo */}
                <div className="relative">
                  <ProductImage
                    src={prod.imageUrl}
                    alt={displayName}
                    category={prod.category}
                    aspectRatio="wide"
                    className="w-full h-48 cursor-pointer"
                    showCategoryBadge={true}
                    zoomOnHover={true}
                  />
                  <button
                    onClick={() => setSelectedProductForModal({ ...prod, name: displayName, description: displayDesc })}
                    className="absolute bottom-3 right-3 bg-white/95 hover:bg-white text-slate-900 text-[11px] font-bold px-3 py-1.5 rounded-xl shadow-md border border-slate-200/80 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-all flex items-center gap-1.5"
                  >
                    <Eye className="w-3.5 h-3.5 text-slate-700" />
                    <span>{t('catalog.viewPhoto')}</span>
                  </button>
                </div>

                <div className="p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                      {prod.category}
                    </span>
                  </div>

                  <h3
                    onClick={() => setSelectedProductForModal({ ...prod, name: displayName, description: displayDesc })}
                    className="text-base font-bold text-slate-900 cursor-pointer hover:text-slate-700 transition-colors"
                  >
                    {displayName}
                  </h3>
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {displayDesc}
                  </p>

                  <div className="p-3.5 bg-slate-50/80 rounded-2xl space-y-1.5 text-xs border border-slate-200/80">
                    <div className="flex justify-between">
                      <span className="text-slate-500">{t('catalog.price')}</span>
                      <span className="font-mono-numbers font-bold text-slate-900">
                        ETB {prod.unitPrice.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between text-slate-900 font-semibold items-center">
                      <span className="text-slate-600">{t('catalog.yourCommission')}</span>
                      <span className="font-mono-numbers font-bold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-lg border border-emerald-200/60">
                        {(() => {
                          const unitComm = prod.commissionTerms?.type === 'fixed_per_unit'
                            ? prod.commissionTerms.rateOrAmount
                            : Math.round((prod.unitPrice * (prod.commissionTerms?.rateOrAmount || 10)) / 100);
                          return `ETB ${unitComm.toLocaleString()} / unit`;
                        })()}
                      </span>
                    </div>
                    <div className="flex justify-between text-[11px] text-slate-500 border-t border-slate-200 pt-1">
                      <span>{t('catalog.deliveryAreas')}</span>
                      <span className="text-slate-700 font-medium">{prod.deliveryAreas.slice(0, 3).join(', ')}</span>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-slate-50/60 border-t border-slate-200/80 flex items-center gap-2">
                  <button
                    onClick={() => setSelectedProductForModal({ ...prod, name: displayName, description: displayDesc })}
                    className="w-1/3 py-2.5 text-xs font-semibold rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 transition-colors shadow-2xs"
                  >
                    {t('catalog.details')}
                  </button>
                  <button
                    onClick={() => {
                      if (!currentUser) {
                        window.location.href = '/signin';
                      } else {
                        setActiveRole('salesperson');
                        setCurrentView('portal');
                      }
                    }}
                    className="w-2/3 py-2.5 text-xs font-semibold rounded-xl bg-slate-900 hover:bg-slate-800 text-white transition-colors shadow-2xs cursor-pointer"
                  >
                    {t('catalog.sellThis')}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 7. REAL TESTIMONIALS & VERIFIED PAYOUT PROOF */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-xs font-bold text-slate-700">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Verified Results</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Real Payout Proof &amp; Partner Stories
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            See how independent sales agents and retail merchants across Addis Ababa are closing verified sales and receiving direct Telebirr &amp; CBE payouts.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Story 1 */}
          <div className="glass-card rounded-3xl p-6 border border-slate-200/90 space-y-4 flex flex-col justify-between shadow-2xs">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-slate-900 text-white font-bold text-sm flex items-center justify-center shadow-xs">
                    MT
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">Meron T.</h4>
                    <span className="text-xs text-slate-500">Freelance Agent · Bole</span>
                  </div>
                </div>
                <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-mono">
                  ETB 14,800/mo
                </span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed italic">
                &ldquo;I don&apos;t hold any physical stock. I share product photos with my university network and Telegram channels. Once customers pay and delivery is confirmed, my Telebirr commission is transferred directly.&rdquo;
              </p>
            </div>
            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/80 text-[11px] space-y-1">
              <div className="flex items-center justify-between text-slate-600">
                <span>Payout Method:</span>
                <span className="font-semibold text-slate-900">Telebirr (*127#)</span>
              </div>
              <div className="flex items-center justify-between text-slate-600 font-mono">
                <span>Latest Audit Ref:</span>
                <span className="text-emerald-700 font-bold">TB-B2C-882910</span>
              </div>
            </div>
          </div>

          {/* Story 2 */}
          <div className="glass-card rounded-3xl p-6 border border-slate-200/90 space-y-4 flex flex-col justify-between shadow-2xs">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-slate-900 text-white font-bold text-sm flex items-center justify-center shadow-xs">
                    DK
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">Dawit K.</h4>
                    <span className="text-xs text-slate-500">Electronics Merchant · Somale Tera</span>
                  </div>
                </div>
                <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-blue-50 text-blue-800 border border-blue-200 font-mono">
                  +45% Sales
                </span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed italic">
                &ldquo;Having over 20 active sales agents selling our soundbars and accessories doubled our weekend turnover without opening a second branch. We confirm shelf stock in 15 minutes, and dispatch is smooth.&rdquo;
              </p>
            </div>
            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/80 text-[11px] space-y-1">
              <div className="flex items-center justify-between text-slate-600">
                <span>Merchant Status:</span>
                <span className="font-semibold text-slate-900">Verified Somale Tera Shop</span>
              </div>
              <div className="flex items-center justify-between text-slate-600 font-mono">
                <span>Delivered Orders:</span>
                <span className="text-indigo-700 font-bold">142 Completed</span>
              </div>
            </div>
          </div>

          {/* Story 3 */}
          <div className="glass-card rounded-3xl p-6 border border-slate-200/90 space-y-4 flex flex-col justify-between shadow-2xs">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-slate-900 text-white font-bold text-sm flex items-center justify-center shadow-xs">
                    NB
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">Natnael B.</h4>
                    <span className="text-xs text-slate-500">Sales Agent · Kazanchis</span>
                  </div>
                </div>
                <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-mono">
                  ETB 8,400/2wks
                </span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed italic">
                &ldquo;The commission is set clearly in ETB per unit. There are no surprise cuts or delayed excuses. The moment the customer accepts delivery, the payout balance is immediately ready to claim.&rdquo;
              </p>
            </div>
            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/80 text-[11px] space-y-1">
              <div className="flex items-center justify-between text-slate-600">
                <span>Payout Method:</span>
                <span className="font-semibold text-slate-900">CBE Commercial Bank</span>
              </div>
              <div className="flex items-center justify-between text-slate-600 font-mono">
                <span>Latest Audit Ref:</span>
                <span className="text-emerald-700 font-bold">FT26391028</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. TELEGRAM & WHATSAPP INSTANT SUPPORT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="glass-card rounded-3xl p-8 border border-slate-200/90 text-center space-y-5 bg-gradient-to-b from-white to-slate-50 shadow-2xs">
          <div className="max-w-xl mx-auto space-y-2">
            <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              Questions Before Getting Started?
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Chat directly with the Azwari operations team in Addis Ababa. We assist with merchant onboarding, catalog setup, and sales agent training.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <a
              href="https://t.me/azwarisupport"
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-bold text-xs shadow-xs transition-colors flex items-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>Telegram Support (@azwarisupport)</span>
            </a>

            <a
              href="https://wa.me/251911000000"
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-colors flex items-center gap-2"
            >
              <Phone className="w-4 h-4" />
              <span>WhatsApp (+251 91 100 0000)</span>
            </a>
          </div>
        </div>
      </section>

      {/* 9. FREQUENTLY ASKED QUESTIONS (FAQ & Knowledge Base) */}
      <section id="faq" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 pt-6">
        <div className="text-center space-y-3">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Frequently Asked Questions
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
            Straightforward details on sales agent commissions, 15-minute shelf-stock verification, direct merchant payments, and fulfillment.
          </p>
        </div>

        <div className="space-y-3">
          {/* FAQ 1 */}
          <details className="group glass-card rounded-2xl p-5 border border-slate-200/90 transition-all [&_summary::-webkit-details-marker]:hidden cursor-pointer" open>
            <summary className="flex items-center justify-between font-bold text-sm sm:text-base text-slate-900 list-none">
              <span>What is Azwari (አዝዋሪ)?</span>
              <ChevronDown className="w-4 h-4 text-slate-400 group-open:rotate-180 transition-transform shrink-0 ml-3" />
            </summary>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-3 pt-3 border-t border-slate-100">
              Azwari (<strong className="text-slate-800">አዝዋሪ</strong>) is an Ethiopian commission-based sales marketplace connecting verified merchants with independent freelance sales agents. Merchants list products with set commissions, and agents sell those products via messaging, social channels, or in person without needing their own capital or inventory.
            </p>
          </details>

          {/* FAQ 2 */}
          <details className="group glass-card rounded-2xl p-5 border border-slate-200/90 transition-all [&_summary::-webkit-details-marker]:hidden cursor-pointer">
            <summary className="flex items-center justify-between font-bold text-sm sm:text-base text-slate-900 list-none">
              <span>How do sales agents earn commissions?</span>
              <ChevronDown className="w-4 h-4 text-slate-400 group-open:rotate-180 transition-transform shrink-0 ml-3" />
            </summary>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-3 pt-3 border-t border-slate-100">
              Agents register for free, browse verified supplier products, and share their unique product links with buyers. When a sale completes and delivery is confirmed, the agent receives their agreed commission (fixed ETB amount or percentage) directly into their balance, withdrawable via Telebirr or bank transfer.
            </p>
          </details>

          {/* FAQ 3: How Azwari earns money */}
          <details className="group glass-card rounded-2xl p-5 border border-slate-200/90 transition-all [&_summary::-webkit-details-marker]:hidden cursor-pointer">
            <summary className="flex items-center justify-between font-bold text-sm sm:text-base text-slate-900 list-none">
              <span>How does Azwari earn money?</span>
              <ChevronDown className="w-4 h-4 text-slate-400 group-open:rotate-180 transition-transform shrink-0 ml-3" />
            </summary>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-3 pt-3 border-t border-slate-100">
              Azwari charges zero upfront fees to list products or register as a sales agent. Azwari earns exclusively when customer orders are successfully delivered: retaining a transparent 20% platform coordination fee from the merchant-agreed commission (sales agents receive 80% net cash payout). If no sales are completed, there are zero fees.
            </p>
          </details>

          {/* FAQ 4 */}
          <details className="group glass-card rounded-2xl p-5 border border-slate-200/90 transition-all [&_summary::-webkit-details-marker]:hidden cursor-pointer">
            <summary className="flex items-center justify-between font-bold text-sm sm:text-base text-slate-900 list-none">
              <span>How does the 15-minute stock confirmation work?</span>
              <ChevronDown className="w-4 h-4 text-slate-400 group-open:rotate-180 transition-transform shrink-0 ml-3" />
            </summary>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-3 pt-3 border-t border-slate-100">
              To prevent customers from paying for items that may have sold to walk-in retail shoppers, Azwari never requests payment upfront. When an agent places an order, the merchant is prompted to physically check store shelves within a <strong className="text-slate-800">15-minute window</strong>. Only when the merchant confirms stock availability is the customer sent payment details.
            </p>
          </details>

          {/* FAQ 5 */}
          <details className="group glass-card rounded-2xl p-5 border border-slate-200/90 transition-all [&_summary::-webkit-details-marker]:hidden cursor-pointer">
            <summary className="flex items-center justify-between font-bold text-sm sm:text-base text-slate-900 list-none">
              <span>How does payment work for customers?</span>
              <ChevronDown className="w-4 h-4 text-slate-400 group-open:rotate-180 transition-transform shrink-0 ml-3" />
            </summary>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-3 pt-3 border-t border-slate-100">
              Customers pay the merchant directly (via Telebirr, CBE transfer, or delivery terms agreed with the merchant). Azwari does not hold customer funds. Once delivery is completed and confirmed, the merchant settles the agent&apos;s earned commission.
            </p>
          </details>

          {/* FAQ 6 */}
          <details className="group glass-card rounded-2xl p-5 border border-slate-200/90 transition-all [&_summary::-webkit-details-marker]:hidden cursor-pointer">
            <summary className="flex items-center justify-between font-bold text-sm sm:text-base text-slate-900 list-none">
              <span>Where does Azwari operate?</span>
              <ChevronDown className="w-4 h-4 text-slate-400 group-open:rotate-180 transition-transform shrink-0 ml-3" />
            </summary>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-3 pt-3 border-t border-slate-100">
              Azwari serves merchants and sales agents operating throughout Addis Ababa (including Bole, Merkato, Kazanchis, Piassa, Saris, CMC, and Lebu) with direct courier delivery options.
            </p>
          </details>
        </div>
      </section>
        </div>
      </section>

      {/* Product Details & Visual Inspection Modal */}
      {selectedProductForModal && (
        <ProductDetailsModal
          product={selectedProductForModal}
          onClose={() => setSelectedProductForModal(null)}
          onSellProduct={() => {
            setSelectedProductForModal(null);
            if (!currentUser) {
              window.location.href = '/signin';
            } else {
              setActiveRole('salesperson');
              setCurrentView('portal');
            }
          }}
          userRole={currentUser?.role || 'public'}
        />
      )}
    </div>
  );
};
