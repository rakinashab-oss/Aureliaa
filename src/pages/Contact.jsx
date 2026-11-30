import React, { useState } from 'react';
import { Phone, Mail, MapPin, Clock, MessageSquare, Send, Check } from 'lucide-react';
import { Accordion } from '../components/ui/Accordion';

export function Contact() {
  const [form, setForm] = useState({ name: '', phone: '', email: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (form.name && form.message) {
      setSubmitted(true);
      setForm({ name: '', phone: '', email: '', message: '' });
    }
  };

  const faqs = [
    {
      title: 'How long does delivery take across Bangladesh?',
      content: 'Inside Dhaka City: Orders are delivered within 2 to 3 business days via our express courier partners. Outside Dhaka (Chittagong, Sylhet, Rajshahi, Khulna, etc.): Orders arrive within 3 to 5 business days.'
    },
    {
      title: 'Can I pay via Cash on Delivery (COD)?',
      content: 'Yes! We offer Cash on Delivery across all 64 districts in Bangladesh with no mandatory advance deposit. You pay the courier upon receiving and inspecting your package.'
    },
    {
      title: 'How can I be certain the products are authentic?',
      content: 'Aureliaa imports directly from authorized distributors in the UK, US, and Korea. Every bottle features original factory batch codes that you can verify on independent international databases such as CheckFresh.com. We also offer a 100% money-back guarantee.'
    },
    {
      title: 'Do you accept bKash and Nagad payments?',
      content: 'Yes. In addition to Cash on Delivery, you can pay conveniently via bKash or Nagad. Select your preferred mobile payment method during checkout.'
    },
    {
      title: 'What is your return or exchange policy?',
      content: 'If an item is damaged in transit or differs from what was ordered, inform our concierge team within 48 hours of receipt for an immediate replacement or full refund.'
    }
  ];

  return (
    <div className="bg-[#FAF8F5] min-h-screen py-12 sm:py-16 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="border-b border-[#EAE3D9] pb-8 mb-12">
          <p className="text-[11px] uppercase tracking-widest text-[#9E6D65] font-sans font-medium mb-2">
            Client Concierge
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl text-[#1E1D1B] font-normal leading-tight">
            How May We Assist Your Routine?
          </h1>
        </div>

        {/* Contact Information & Form Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-16 border-b border-[#EAE3D9]">
          
          {/* Left: Contact Info */}
          <div className="lg:col-span-5 space-y-8">
            <div>
              <h3 className="font-serif text-2xl text-[#1E1D1B] mb-2 font-normal">
                Direct Contact
              </h3>
              <p className="text-xs sm:text-sm text-[#635B53] leading-relaxed font-light">
                Our skincare concierge team is based in Dhaka to answer ingredient inquiries, order tracking, and product recommendations.
              </p>
            </div>

            <div className="space-y-4 text-xs text-[#3E3833]">
              
              <div className="flex items-start gap-3 p-4 bg-[#F5EFE8] border border-[#E5DDD2] rounded-[2px]">
                <Phone size={18} className="text-[#9E6D65] shrink-0 mt-0.5" />
                <div>
                  <span className="font-medium text-[#1E1D1B] block mb-0.5">Hotline &amp; WhatsApp</span>
                  <a href="tel:+8801711002233" className="text-sm font-sans font-medium text-[#1E1D1B] hover:text-[#9E6D65]">
                    +880 1711-002233
                  </a>
                  <p className="text-[11px] text-[#7A736B] mt-0.5">Available 10:00 AM - 9:00 PM (Daily)</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 bg-[#F5EFE8] border border-[#E5DDD2] rounded-[2px]">
                <Mail size={18} className="text-[#9E6D65] shrink-0 mt-0.5" />
                <div>
                  <span className="font-medium text-[#1E1D1B] block mb-0.5">Email Inquiries</span>
                  <a href="mailto:concierge@aureliaa.com" className="text-sm font-sans font-medium text-[#1E1D1B] hover:text-[#9E6D65]">
                    concierge@aureliaa.com
                  </a>
                  <p className="text-[11px] text-[#7A736B] mt-0.5">Replies within 4 to 6 business hours</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 bg-[#F5EFE8] border border-[#E5DDD2] rounded-[2px]">
                <MapPin size={18} className="text-[#9E6D65] shrink-0 mt-0.5" />
                <div>
                  <span className="font-medium text-[#1E1D1B] block mb-0.5">Hub &amp; Customer Desk</span>
                  <p className="text-xs text-[#1E1D1B]">
                    House 42, Road 11, Block D, Banani<br />
                    Dhaka - 1213, Bangladesh
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 bg-[#F5EFE8] border border-[#E5DDD2] rounded-[2px]">
                <Clock size={18} className="text-[#9E6D65] shrink-0 mt-0.5" />
                <div>
                  <span className="font-medium text-[#1E1D1B] block mb-0.5">Dispatch Schedule</span>
                  <p className="text-xs text-[#1E1D1B]">
                    Saturday through Thursday: 9:00 AM - 7:00 PM<br />
                    Friday: 2:00 PM - 7:00 PM
                  </p>
                </div>
              </div>

            </div>
          </div>

          {/* Right: Message Form */}
          <div className="lg:col-span-7">
            <div className="bg-[#FAF8F5] border border-[#EAE3D9] p-6 sm:p-8 rounded-[2px]">
              <h3 className="font-serif text-2xl text-[#1E1D1B] mb-2 font-normal">
                Send a Message
              </h3>
              <p className="text-xs text-[#7A736B] mb-6 font-light">
                Have a question about which serum is right for your barrier, or need an update on a shipment?
              </p>

              {submitted ? (
                <div className="p-6 bg-[#EBF0EB] border border-[#D4E0D5] text-[#3E5240] rounded-[2px] text-xs space-y-2">
                  <div className="flex items-center gap-2 font-medium text-sm">
                    <Check size={18} /> Message Received
                  </div>
                  <p>
                    Thank you for reaching out to Aureliaa. A member of our skincare concierge team will get in touch with you shortly.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label htmlFor="name" className="text-xs text-[#3E3833] font-medium block">
                        Your Name <span className="text-[#9E6D65]">*</span>
                      </label>
                      <input
                        id="name"
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="e.g. Samira Rahman"
                        className="w-full px-3.5 py-2.5 bg-white border border-[#D5CCC0] rounded-[2px] text-xs text-[#1E1D1B] focus:outline-none focus:border-[#9E6D65]"
                      />
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="contactPhone" className="text-xs text-[#3E3833] font-medium block">
                        Phone Number
                      </label>
                      <input
                        id="contactPhone"
                        type="tel"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        placeholder="017xxxxxxxx"
                        className="w-full px-3.5 py-2.5 bg-white border border-[#D5CCC0] rounded-[2px] text-xs text-[#1E1D1B] focus:outline-none focus:border-[#9E6D65]"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="contactEmail" className="text-xs text-[#3E3833] font-medium block">
                      Email Address
                    </label>
                    <input
                      id="contactEmail"
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="name@example.com"
                      className="w-full px-3.5 py-2.5 bg-white border border-[#D5CCC0] rounded-[2px] text-xs text-[#1E1D1B] focus:outline-none focus:border-[#9E6D65]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="message" className="text-xs text-[#3E3833] font-medium block">
                      Inquiry or Message <span className="text-[#9E6D65]">*</span>
                    </label>
                    <textarea
                      id="message"
                      required
                      rows={4}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder="Tell us what you're looking for or mention your order reference..."
                      className="w-full px-3.5 py-2.5 bg-white border border-[#D5CCC0] rounded-[2px] text-xs text-[#1E1D1B] focus:outline-none focus:border-[#9E6D65]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 bg-[#1E1D1B] hover:bg-[#9E6D65] text-[#FAF8F5] text-xs uppercase tracking-widest font-sans font-medium px-8 py-3 rounded-[2px] transition-colors cursor-pointer"
                  >
                    <Send size={13} /> Submit Message
                  </button>
                </form>
              )}
            </div>
          </div>

        </div>

        {/* FAQs Accordion */}
        <div className="pt-16 max-w-3xl mx-auto">
          <div className="text-center mb-10">
            <p className="text-[11px] uppercase tracking-widest text-[#9E6D65] font-sans font-medium mb-1">
              Common Questions
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl text-[#1E1D1B] font-normal">
              Ordering &amp; Authenticity FAQs
            </h2>
          </div>

          <Accordion items={faqs} defaultOpenIndex={0} />
        </div>

      </div>
    </div>
  );
}
