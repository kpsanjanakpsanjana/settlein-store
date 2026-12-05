import React, { useState } from 'react';
import { Shield, Truck, RotateCcw, Mail, CheckCircle2, Send } from 'lucide-react';

export const PrivacyPolicyPage: React.FC = () => {
  return (
    <div className="py-12 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      <div className="space-y-2 border-b border-settle-stone pb-6">
        <span className="text-xs font-bold uppercase tracking-wider text-settle-mutedText">
          Legal & Compliance
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-settle-text">
          Privacy Policy
        </h1>
        <p className="text-xs text-settle-mutedText">
          Effective Date: October 2026 | SettleIn Technologies Pvt. Ltd.
        </p>
      </div>

      <div className="space-y-6 text-sm text-settle-text/90 leading-relaxed bg-white/70 rounded-3xl p-6 sm:p-8 border border-settle-stone">
        <section className="space-y-2">
          <h2 className="font-serif text-lg font-bold text-settle-text">1. Information We Collect</h2>
          <p>
            When you register on SettleIn or purchase move-in essentials, we collect contact information (such as your full name, email address, and phone number) and delivery details (including your building or residence name, flat/room number, city, and PIN code).
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-lg font-bold text-settle-text">2. Payment Security</h2>
          <p>
            We partner with <strong>Razorpay</strong> for processing online transactions (UPI, Credit/Debit cards, Net Banking). SettleIn does not process, record, or store sensitive financial identifiers such as card numbers, CVVs, or UPI PINs on our servers.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-lg font-bold text-settle-text">3. Delivery Coordination</h2>
          <p>
            Your phone number and delivery address are shared solely with our verified courier logistics partners (e.g. Delhivery, Bluedart, Shadowfax) exclusively to execute delivery to your doorstep or building reception gate.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-lg font-bold text-settle-text">4. Data Retention & Deletion</h2>
          <p>
            You may request complete deletion of your account and personal details at any time by contacting our privacy grievance officer at <code>privacy@settlein.store</code>.
          </p>
        </section>
      </div>
    </div>
  );
};

export const TermsOfServicePage: React.FC = () => {
  return (
    <div className="py-12 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      <div className="space-y-2 border-b border-settle-stone pb-6">
        <span className="text-xs font-bold uppercase tracking-wider text-settle-mutedText">
          User Agreement
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-settle-text">
          Terms of Service
        </h1>
        <p className="text-xs text-settle-mutedText">
          Last Updated: October 2026
        </p>
      </div>

      <div className="space-y-6 text-sm text-settle-text/90 leading-relaxed bg-white/70 rounded-3xl p-6 sm:p-8 border border-settle-stone">
        <section className="space-y-2">
          <h2 className="font-serif text-lg font-bold text-settle-text">1. Nature of Platform</h2>
          <p>
            SettleIn provides curated room essentials, starter kits, bedding, storage, dining, and study gear for people setting up new rooms and residences across India.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-lg font-bold text-settle-text">2. Product Regulations & Medical Compliance</h2>
          <p>
            In compliance with Indian law and the Drugs and Cosmetics Act, SettleIn currently sells certified <strong>non-medicinal emergency first-aid supplies</strong> (bandages, sterile cotton, thermometers, antiseptic wipes). We do not distribute prescription medications.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-lg font-bold text-settle-text">3. Pricing & Integer Paise Precision</h2>
          <p>
            All listed prices are in Indian Rupees (INR) inclusive of applicable taxes. Order transactions and server invoices maintain exact precision without floating-point calculation errors.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-lg font-bold text-settle-text">4. Cash on Delivery (COD) Rules</h2>
          <p>
            When selecting Cash on Delivery, payment must be handed over in cash or paid via verified courier UPI QR code upon arrival at the designated delivery address. Refusal of verified parcels without legitimate defect may lead to suspension of COD privileges.
          </p>
        </section>
      </div>
    </div>
  );
};

export const ShippingPolicyPage: React.FC = () => {
  return (
    <div className="py-12 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      <div className="space-y-2 border-b border-settle-stone pb-6">
        <span className="text-xs font-bold uppercase tracking-wider text-settle-mutedText">
          Fulfillment Details
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-settle-text">
          Shipping & Delivery Policy
        </h1>
        <p className="text-xs text-settle-mutedText">
          Fast doorstep delivery across major Indian cities
        </p>
      </div>

      <div className="space-y-6 text-sm text-settle-text/90 leading-relaxed bg-white/70 rounded-3xl p-6 sm:p-8 border border-settle-stone">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-4">
          <div className="p-4 rounded-2xl bg-white border border-settle-stone text-center">
            <Truck className="w-6 h-6 text-settle-warmOrange mx-auto mb-2" />
            <h3 className="font-bold text-sm text-settle-text">Free Shipping</h3>
            <p className="text-xs text-settle-mutedText mt-1">On all orders above ₹999</p>
          </div>
          <div className="p-4 rounded-2xl bg-white border border-settle-stone text-center">
            <Shield className="w-6 h-6 text-emerald-600 mx-auto mb-2" />
            <h3 className="font-bold text-sm text-settle-text">2-3 Day Delivery</h3>
            <p className="text-xs text-settle-mutedText mt-1">In Bengaluru, Pune, Delhi NCR, Hyderabad, Mumbai</p>
          </div>
          <div className="p-4 rounded-2xl bg-white border border-settle-stone text-center">
            <RotateCcw className="w-6 h-6 text-settle-text mx-auto mb-2" />
            <h3 className="font-bold text-sm text-settle-text">Gate Drop Verification</h3>
            <p className="text-xs text-settle-mutedText mt-1">SMS alert when courier reaches gate</p>
          </div>
        </div>

        <section className="space-y-2">
          <h2 className="font-serif text-lg font-bold text-settle-text">Doorstep & Reception Drop Instructions</h2>
          <p>
            Many residential complexes and apartments have security protocols restricting couriers at the main entrance. Our delivery partners deliver directly to your <strong>doorstep or building security/reception desk</strong> and call your phone. Please ensure your mobile is reachable on your scheduled delivery day.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-lg font-bold text-settle-text">Pre-Arrival Orders</h2>
          <p>
            You may place your order 2-4 days prior to travelling. Notify your building caretaker or reception that a package from SettleIn is arriving in your name, and it can be stored safely at the front desk until you arrive.
          </p>
        </section>
      </div>
    </div>
  );
};

export const CancellationRefundPage: React.FC = () => {
  return (
    <div className="py-12 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      <div className="space-y-2 border-b border-settle-stone pb-6">
        <span className="text-xs font-bold uppercase tracking-wider text-settle-mutedText">
          Our Guarantee
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-settle-text">
          Cancellation & Refund Policy
        </h1>
        <p className="text-xs text-settle-mutedText">
          7-Day prompt replacement or full refund guarantee
        </p>
      </div>

      <div className="space-y-6 text-sm text-settle-text/90 leading-relaxed bg-white/70 rounded-3xl p-6 sm:p-8 border border-settle-stone">
        <section className="space-y-2">
          <h2 className="font-serif text-lg font-bold text-settle-text">Order Cancellation</h2>
          <p>
            You can cancel any order prior to dispatch with zero cancellation fees. If prepaid through Razorpay, a 100% refund will be credited to your original payment method within 3-5 business days.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-lg font-bold text-settle-text">7-Day Replacement Guarantee</h2>
          <p>
            If any item arrives cracked, torn, defective, or does not match your bed dimensions, simply initiate a request within 7 days of delivery. We will arrange a courier pickup and dispatch a replacement without hassle.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-lg font-bold text-settle-text">Cash on Delivery Cancellations</h2>
          <p>
            If an un-dispatched COD order is cancelled, our system immediately restores the reserved inventory back to available stock. No cancellation penalty applies.
          </p>
        </section>
      </div>
    </div>
  );
};

export const ContactPage: React.FC = () => {
  const [sent, setSent] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', message: '' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <div className="py-12 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      <div className="space-y-2 border-b border-settle-stone pb-6">
        <span className="text-xs font-bold uppercase tracking-wider text-settle-mutedText">
          Get in Touch
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-settle-text">
          Help & Customer Care
        </h1>
        <p className="text-xs text-settle-mutedText">
          Have questions about your delivery or starter kits? Our team is here to help.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        <div className="md:col-span-5 space-y-4">
          <div className="bg-white/80 rounded-2xl p-5 border border-settle-stone space-y-3 text-xs">
            <h3 className="font-serif font-bold text-sm text-settle-text">Customer Care Desk</h3>
            <div className="flex items-center gap-2.5 text-settle-mutedText">
              <Mail className="w-4 h-4 text-settle-text shrink-0" />
              <span>support@settlein.store</span>
            </div>
          </div>
        </div>

        <div className="md:col-span-7">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-settle-stone shadow-subtle">
            {sent ? (
              <div className="text-center py-8 space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                <h3 className="font-serif text-xl font-bold text-settle-text">Message Received</h3>
                <p className="text-xs text-settle-mutedText">
                  Thank you for reaching out! A support representative will email you within 4 business hours.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="font-bold text-settle-darkText block mb-1">Your Name</label>
                  <input
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Aarav Sharma"
                    className="w-full px-3.5 py-2.5 bg-[#F8EDEB]/60 border border-settle-stone rounded-xl focus:outline-none focus:ring-2 focus:ring-settle-warmOrange/50"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-settle-darkText block mb-1">Email</label>
                    <input
                      required
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="you@example.com"
                      className="w-full px-3.5 py-2.5 bg-[#F8EDEB]/60 border border-settle-stone rounded-xl focus:outline-none focus:ring-2 focus:ring-settle-warmOrange/50"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-settle-darkText block mb-1">Mobile</label>
                    <input
                      required
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="9876543210"
                      className="w-full px-3.5 py-2.5 bg-[#F8EDEB]/60 border border-settle-stone rounded-xl focus:outline-none focus:ring-2 focus:ring-settle-warmOrange/50"
                    />
                  </div>
                </div>
                <div>
                  <label className="font-bold text-settle-darkText block mb-1">How can we help?</label>
                  <textarea
                    required
                    rows={4}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Ask about bulk orders, custom items, or delivery timing..."
                    className="w-full px-3.5 py-2.5 bg-[#F8EDEB]/60 border border-settle-stone rounded-xl focus:outline-none focus:ring-2 focus:ring-settle-warmOrange/50"
                  />
                </div>
                <button type="submit" className="btn-primary text-xs py-3 w-full flex items-center justify-center gap-2">
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Message</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
