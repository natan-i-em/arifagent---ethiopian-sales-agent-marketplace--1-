import type { Metadata } from 'next';
import Link from 'next/link';
import { ShieldCheck, ArrowRight, FileText, CheckCircle2 } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Terms of Service - Azwari (አዝዋሪ)',
  description:
    'Terms of service, commission agreements, and fulfillment rules for sales agents and merchants operating on Azwari in Ethiopia.',
  alternates: {
    canonical: './',
  },
};

export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-10 text-slate-800">
      {/* Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700">
          <FileText className="w-3.5 h-3.5 text-slate-600" />
          <span>Commercial Governance</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Terms of Service (የአገልግሎት ውሎች)
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
          Clear rules for independent sales agents, retail merchants, and customer fulfillment on Azwari (አዝዋሪ) in accordance with Ethiopian commercial standards.
        </p>
      </div>

      <div className="space-y-6 text-xs sm:text-sm text-slate-700 leading-relaxed">
        {/* Section 1 */}
        <div className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-200/90 space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-slate-900 text-white flex items-center justify-center text-xs font-bold">1</span>
            <span>Platform Overview &amp; Commercial Scope</span>
          </h2>
          <p>
            Azwari operates as a multi-party commission sales marketplace connecting registered suppliers/merchants with freelance sales agents in Ethiopia. Azwari provides software coordination, SMS-based verification tracking, and waybill dispatch generation.
          </p>
          <p>
            Azwari is not an escrow bank and does not hold customer retail funds. All customer payments are made directly to the merchant&apos;s verified Telebirr or commercial bank account, or through courier delivery collection as agreed upon by the merchant.
          </p>
        </div>

        {/* Section 2 */}
        <div className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-200/90 space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-slate-900 text-white flex items-center justify-center text-xs font-bold">2</span>
            <span>Sales Agent Rights &amp; Guaranteed Commission Payouts</span>
          </h2>
          <ul className="space-y-2 list-disc list-inside text-slate-600 pl-1">
            <li>
              <strong className="text-slate-800">Locking of Agreed Rates:</strong> When an agent places a confirmed order for a buyer, the commission amount (fixed ETB or rate) is permanently locked and cannot be retroactively modified or lowered by the merchant.
            </li>
            <li>
              <strong className="text-slate-800">Net Commission Payouts:</strong> Sales agents receive 80% net payout of the locked commission amount upon confirmed delivery. Azwari deducts a standard 20% platform coordination fee.
            </li>
            <li>
              <strong className="text-slate-800">Settlement Verification:</strong> Merchants must transfer the agent&apos;s net commission directly via Telebirr or bank transfer and attach the official transaction reference slip upon completion.
            </li>
          </ul>
        </div>

        {/* Section 3 */}
        <div className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-200/90 space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-slate-900 text-white flex items-center justify-center text-xs font-bold">3</span>
            <span>Merchant Obligations &amp; Shelf-Stock Verifications</span>
          </h2>
          <ul className="space-y-2 list-disc list-inside text-slate-600 pl-1">
            <li>
              <strong className="text-slate-800">15-Minute Shelf Check:</strong> Merchants agree to physically confirm product availability on their shelves within 15 minutes of an agent order request before customer payment instructions are released.
            </li>
            <li>
              <strong className="text-slate-800">Accurate Product Descriptions:</strong> Goods dispatched to buyers must match the size, color, specifications, and brand advertised in the product listing.
            </li>
            <li>
              <strong className="text-slate-800">Timely Handover:</strong> Once an order is confirmed and marked &ldquo;Ready for Delivery&rdquo;, the merchant must package the item securely for the assigned courier.
            </li>
          </ul>
        </div>

        {/* Section 4 */}
        <div className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-200/90 space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-slate-900 text-white flex items-center justify-center text-xs font-bold">4</span>
            <span>Dispute Resolution &amp; Arbitration</span>
          </h2>
          <p>
            In the event of a customer returns request, delivery delay, or settlement discrepancy, Azwari provides impartial administrative arbitration based on order audit logs, delivery receipts, and verified mobile banking transaction slips.
          </p>
        </div>
      </div>

      <div className="text-center pt-4">
        <Link
          href="/signup"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs shadow-xs transition-colors"
        >
          <span>Continue to Registration</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
