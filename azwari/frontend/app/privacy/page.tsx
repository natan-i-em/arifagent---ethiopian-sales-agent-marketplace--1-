import type { Metadata } from 'next';
import Link from 'next/link';
import { Lock, ArrowRight, ShieldCheck } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Privacy Policy - Azwari (አዝዋሪ)',
  description:
    'Privacy policy and personal data protection principles for users, sales agents, merchants, and buyers on Azwari in Ethiopia.',
  alternates: {
    canonical: './',
  },
};

export default function PrivacyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-10 text-slate-800">
      {/* Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700">
          <Lock className="w-3.5 h-3.5 text-slate-600" />
          <span>Data Privacy &amp; Protection</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Privacy Policy (የግላዊነት ፖሊሲ)
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
          How Azwari collects, protects, and handles personal information, mobile numbers, and transaction records for agents, merchants, and customers.
        </p>
      </div>

      <div className="space-y-6 text-xs sm:text-sm text-slate-700 leading-relaxed">
        {/* Section 1 */}
        <div className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-200/90 space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-slate-900 text-white flex items-center justify-center text-xs font-bold">1</span>
            <span>Information We Collect</span>
          </h2>
          <p>
            To facilitate order routing and courier delivery across Addis Ababa, Azwari collects minimal necessary operational information:
          </p>
          <ul className="space-y-1.5 list-disc list-inside text-slate-600 pl-1">
            <li><strong>For Sales Agents:</strong> Full name, verified mobile number (Ethio Telecom or Safaricom), subcity, and Telebirr/bank payout destination.</li>
            <li><strong>For Merchants:</strong> Business name, shop address/subcity, verified contact phone, and optional TIN/license details.</li>
            <li><strong>For Retail Buyers:</strong> Recipient name, mobile delivery contact, and drop-off landmark/subcity as provided during order placement.</li>
          </ul>
        </div>

        {/* Section 2 */}
        <div className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-200/90 space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-slate-900 text-white flex items-center justify-center text-xs font-bold">2</span>
            <span>Customer Contact Protection</span>
          </h2>
          <p>
            Customer phone numbers and drop-off instructions are shared strictly with the fulfilling merchant and assigned courier exclusively for the purpose of dispatching and delivering the specific confirmed order. We do not sell, rent, or distribute customer lists to third-party telemarketers.
          </p>
        </div>

        {/* Section 3 */}
        <div className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-200/90 space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-slate-900 text-white flex items-center justify-center text-xs font-bold">3</span>
            <span>Financial &amp; Mobile Banking Security</span>
          </h2>
          <p>
            Azwari does not store sensitive bank login passwords, PINs, or Telebirr secrets. Payout references and slip screenshots are stored securely solely as audit evidence to verify that sales agents received their earned commissions and that platform fees were accounted for.
          </p>
        </div>

        {/* Section 4 */}
        <div className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-200/90 space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-slate-900 text-white flex items-center justify-center text-xs font-bold">4</span>
            <span>Your Rights &amp; Account Deletion</span>
          </h2>
          <p>
            Users may update their payout details, correct profile information, or request account deactivation at any time through their portal settings or by messaging support on Telegram or WhatsApp.
          </p>
        </div>
      </div>

      <div className="text-center pt-4">
        <Link
          href="/signup"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs shadow-xs transition-colors"
        >
          <span>Return to Sign Up</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
