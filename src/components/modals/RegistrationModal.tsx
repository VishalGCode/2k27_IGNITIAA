import { useEffect, useState } from 'react';
import { useScrollStore } from '../../store/useScrollStore';
import { CHOOSE_TIERS } from '../../data/festContent';
import {
  createRazorpayOrder,
  fetchFestConfig,
  fetchOrderStatus,
  verifyPassById,
  verifyRazorpayPayment,
  type CreateOrderResponse,
  type RegistrationReceipt,
} from '../../utils/api';
import { loadRazorpayCheckoutScript } from '../../utils/razorpay';

const AVAILABLE_TRACKS = [
  'ROBOTICS',
  'HACKATHON',
  'PRO-NITE',
  'CYBERSEC',
  'BATTLE OF BANDS',
  'ESPORTS',
  'FASHION',
];

export function RegistrationModal() {
  const isOpen = useScrollStore((s) => s.registrationOpen);
  const setOpen = useScrollStore((s) => s.setRegistrationOpen);
  const selectedTier = useScrollStore((s) => s.selectedTier);
  const setSelectedTier = useScrollStore((s) => s.setSelectedTier);
  const liveTiers = useScrollStore((s) => s.liveTiers);
  const setLiveTiers = useScrollStore((s) => s.setLiveTiers);
  const setRegisteredCount = useScrollStore((s) => s.setRegisteredCount);

  const [tab, setTab] = useState<'register' | 'verify'>('register');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [college, setCollege] = useState('PSIT Kanpur');
  const [tracks, setTracks] = useState<string[]>(['HACKATHON', 'PRO-NITE']);
  const [submitting, setSubmitting] = useState(false);
  const [verifyingPayment, setVerifyingPayment] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pendingOrder, setPendingOrder] = useState<CreateOrderResponse | null>(null);
  const [receipt, setReceipt] = useState<RegistrationReceipt | null>(null);

  const [lookupId, setLookupId] = useState('');
  const [lookupResult, setLookupResult] = useState<RegistrationReceipt | null>(null);

  useEffect(() => {
    if (isOpen) {
      setError(null);
      setNotice(null);
      setReceipt(null);
      setPendingOrder(null);
    }
  }, [isOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, setOpen]);

  if (!isOpen) return null;

  const tiers = liveTiers.length > 0 ? liveTiers : CHOOSE_TIERS;
  const activeTier = tiers.find((t) => t.tier === selectedTier) ?? tiers[0];

  const toggleTrack = (track: string) => {
    setTracks((prev) =>
      prev.includes(track) ? prev.filter((t) => t !== track) : [...prev, track]
    );
  };

  const openRazorpayModal = async (order: CreateOrderResponse) => {
    await loadRazorpayCheckoutScript();
    if (!window.Razorpay) {
      throw new Error('Razorpay Checkout could not be initialized.');
    }

    const rzp = new window.Razorpay({
      key: order.key_id,
      amount: order.amount,
      currency: order.currency,
      name: "IGNITIA '26 — PSIT Kanpur",
      description: `${activeTier.name} Pass`,
      order_id: order.order_id,
      prefill: {
        name,
        email,
        contact: phone,
      },
      notes: {
        order_id: order.internal_order_id,
      },
      theme: {
        color: '#932E0F',
      },
      handler: async (response) => {
        setError(null);
        setNotice(null);
        setVerifyingPayment(true);
        try {
          const verified = await verifyRazorpayPayment({
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_order_id: response.razorpay_order_id,
            razorpay_signature: response.razorpay_signature,
          });
          if (verified.registration) {
            setReceipt(verified.registration);
            setPendingOrder(null);
          }
          if (typeof verified.registeredCount === 'number') {
            setRegisteredCount(verified.registeredCount);
          }
          fetchFestConfig()
            .then((cfg) => {
              if (cfg.ok) {
                setLiveTiers(cfg.tiers);
                setRegisteredCount(cfg.registeredCount);
              }
            })
            .catch(() => {});
        } catch (err) {
          setError(
            err instanceof Error
              ? err.message
              : 'Payment signature verification failed.'
          );
        } finally {
          setVerifyingPayment(false);
        }
      },
      modal: {
        ondismiss: () => {
          // Customer closed modal: treat as cancelled, not an error, and never call /api/verify-payment
          setSubmitting(false);
          setNotice('Payment cancelled. You can retry whenever you are ready.');
        },
      },
    });

    rzp.on('payment.failed', (resp) => {
      setSubmitting(false);
      setNotice(null);
      setError(
        resp.error?.description ||
          'Payment failed. Please retry with another payment method.'
      );
    });

    rzp.open();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setSubmitting(true);
    try {
      // Reuse existing unpaid Razorpay order on retry if tier hasn't changed, otherwise create a fresh order
      const order =
        pendingOrder ??
        (await createRazorpayOrder({
          name,
          email,
          phone,
          college,
          tier: selectedTier,
          tracks,
        }));
      setPendingOrder(order);
      await openRazorpayModal(order);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to start Razorpay Checkout.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckOrderStatus = async () => {
    if (!pendingOrder) return;
    setError(null);
    setNotice(null);
    setSubmitting(true);
    try {
      const status = await fetchOrderStatus(pendingOrder.order_id);
      const captured = status.payments?.find((p) => p.status === 'captured');
      if (captured) {
        setNotice(
          `Payment ${captured.id ?? ''} captured on Razorpay. Local order status: ${
            status.local_status ?? 'created'
          }.`
        );
      } else {
        setNotice(
          `Order ${pendingOrder.order_id} has ${status.payments?.length ?? 0} payment attempt(s).`
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch order status.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLookupResult(null);
    setSubmitting(true);
    try {
      const res = await verifyPassById(lookupId);
      if (res.registration) setLookupResult(res.registration);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Pass not found');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0807]/80 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Ignitia Pass Registration"
    >
      <div className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border border-[#F5EEE0]/15 bg-[#1A1513] p-6 text-[#F5EEE0] shadow-2xl sm:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-[#F5EEE0]/10 pb-4">
          <div>
            <div className="font-mono-label text-[10px] text-[#D94E1F]">
              PSIT KANPUR // RAZORPAY PASS DESK
            </div>
            <h3 className="mt-1 font-display text-2xl font-bold tracking-[-0.03em]">
              IGNITIA &apos;26 REGISTRATION
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="cursor-pointer rounded-full border border-[#F5EEE0]/20 px-3 py-1 font-mono-label text-[10px] text-[#C8BFB0] hover:border-[#D94E1F] hover:text-[#F5EEE0]"
          >
            CLOSE [ESC]
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={() => {
              setTab('register');
              setError(null);
              setNotice(null);
            }}
            className={`cursor-pointer rounded-full px-4 py-1.5 font-mono-label text-[10px] transition-colors ${
              tab === 'register'
                ? 'bg-[#D94E1F] text-[#F5EEE0]'
                : 'border border-[#F5EEE0]/15 text-[#C8BFB0]'
            }`}
          >
            NEW PASS
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('verify');
              setError(null);
              setNotice(null);
            }}
            className={`cursor-pointer rounded-full px-4 py-1.5 font-mono-label text-[10px] transition-colors ${
              tab === 'verify'
                ? 'bg-[#D94E1F] text-[#F5EEE0]'
                : 'border border-[#F5EEE0]/15 text-[#C8BFB0]'
            }`}
          >
            VERIFY PASS ID
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-lg border border-[#D94E1F]/60 bg-[#932E0F]/25 px-3.5 py-2.5 text-xs text-[#F5EEE0]">
            {error}
          </div>
        )}

        {notice && (
          <div className="mt-4 rounded-lg border border-[#E6A92E]/40 bg-[#4A3B10]/30 px-3.5 py-2.5 text-xs text-[#F5EEE0]">
            {notice}
          </div>
        )}

        {verifyingPayment && (
          <div className="mt-4 rounded-lg border border-[#458464]/50 bg-[#142019]/75 px-3.5 py-2.5 font-mono-label text-[10px] text-[#4FE3C1]">
            VERIFYING PAYMENT SIGNATURE SERVER-SIDE...
          </div>
        )}

        {tab === 'register' ? (
          receipt ? (
            <div className="mt-6 space-y-4 rounded-xl border border-[#458464]/50 bg-[#142019]/75 p-5">
              <div className="flex items-center justify-between">
                <span className="font-mono-label text-[10px] text-[#4FE3C1]">
                  PAYMENT VERIFIED // PASS ISSUED
                </span>
                <span className="rounded bg-[#D94E1F] px-2.5 py-0.5 font-mono-label text-[10px]">
                  {receipt.tier}X STACK
                </span>
              </div>
              <div className="font-display text-3xl font-bold tracking-[-0.03em]">
                {receipt.passId}
              </div>
              <div className="grid grid-cols-2 gap-3 border-t border-[#F5EEE0]/10 pt-3 text-xs">
                <div>
                  <span className="font-mono-label text-[9px] text-[#7F7467]">ATTENDEE</span>
                  <div className="mt-0.5 text-[#F5EEE0]">{receipt.name}</div>
                </div>
                <div>
                  <span className="font-mono-label text-[9px] text-[#7F7467]">EDITION</span>
                  <div className="mt-0.5 text-[#E6A92E]">{receipt.tierName}</div>
                </div>
                <div>
                  <span className="font-mono-label text-[9px] text-[#7F7467]">CAMPUS</span>
                  <div className="mt-0.5 text-[#C8BFB0]">{receipt.college}</div>
                </div>
                <div>
                  <span className="font-mono-label text-[9px] text-[#7F7467]">TRACKS</span>
                  <div className="mt-0.5 text-[#C8BFB0]">{receipt.tracks.join(', ')}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setLookupId(receipt.passId);
                  setReceipt(null);
                  setTab('verify');
                }}
                className="cursor-pointer rounded-md border border-[#F5EEE0]/20 px-4 py-2 font-mono-label text-[10px] text-[#F5EEE0] hover:border-[#D94E1F]"
              >
                TEST PASS VERIFICATION &rarr;
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {/* Tier selector */}
              <div>
                <div className="mb-1.5 font-mono-label text-[10px] text-[#C8BFB0]">
                  SELECT PASS TIER
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {tiers.map((t) => (
                    <button
                      key={t.tier}
                      type="button"
                      onClick={() => {
                        setSelectedTier(t.tier);
                        setPendingOrder(null);
                      }}
                      className={`cursor-pointer rounded-lg border p-2.5 text-left transition-colors ${
                        selectedTier === t.tier
                          ? 'border-[#D94E1F] bg-[#2A1A15]'
                          : 'border-[#F5EEE0]/12 bg-[#14100E]'
                      }`}
                    >
                      <div className="font-display text-xs font-bold text-[#F5EEE0]">
                        {t.name}
                      </div>
                      <div className="mt-0.5 flex items-center justify-between font-mono-label text-[9px] text-[#E6A92E]">
                        <span>{t.price}</span>
                        {'remaining' in t && typeof t.remaining === 'number' && (
                          <span className="text-[#C8BFB0]/75">{t.remaining}</span>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="font-mono-label text-[10px] text-[#C8BFB0]">FULL NAME</span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Aarav Verma"
                    className="mt-1 w-full rounded-md border border-[#F5EEE0]/15 bg-[#120E0D] px-3 py-2 text-xs text-[#F5EEE0] focus:border-[#D94E1F] focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="font-mono-label text-[10px] text-[#C8BFB0]">EMAIL</span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@psit.ac.in"
                    className="mt-1 w-full rounded-md border border-[#F5EEE0]/15 bg-[#120E0D] px-3 py-2 text-xs text-[#F5EEE0] focus:border-[#D94E1F] focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="font-mono-label text-[10px] text-[#C8BFB0]">PHONE</span>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 9876543210"
                    className="mt-1 w-full rounded-md border border-[#F5EEE0]/15 bg-[#120E0D] px-3 py-2 text-xs text-[#F5EEE0] focus:border-[#D94E1F] focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="font-mono-label text-[10px] text-[#C8BFB0]">INSTITUTE</span>
                  <input
                    type="text"
                    value={college}
                    onChange={(e) => setCollege(e.target.value)}
                    placeholder="PSIT Kanpur"
                    className="mt-1 w-full rounded-md border border-[#F5EEE0]/15 bg-[#120E0D] px-3 py-2 text-xs text-[#F5EEE0] focus:border-[#D94E1F] focus:outline-none"
                  />
                </label>
              </div>

              <div>
                <span className="font-mono-label text-[10px] text-[#C8BFB0]">
                  INTEREST TRACKS
                </span>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {AVAILABLE_TRACKS.map((track) => {
                    const active = tracks.includes(track);
                    return (
                      <button
                        key={track}
                        type="button"
                        onClick={() => toggleTrack(track)}
                        className={`cursor-pointer rounded-full px-3 py-1 font-mono-label text-[9px] transition-colors ${
                          active
                            ? 'bg-[#F5EEE0] text-[#1A1513]'
                            : 'border border-[#F5EEE0]/15 text-[#C8BFB0]'
                        }`}
                      >
                        {track}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting || verifyingPayment}
                className="w-full cursor-pointer rounded-full bg-[#932E0F] py-3 font-mono-label text-xs font-medium text-[#F5EEE0] transition-colors hover:bg-[#D94E1F] disabled:opacity-50"
              >
                {submitting
                  ? 'OPENING RAZORPAY CHECKOUT...'
                  : pendingOrder
                    ? `RETRY ${activeTier.price} RAZORPAY PAYMENT →`
                    : `PAY ${activeTier.price} WITH RAZORPAY (${activeTier.name.toUpperCase()}) →`}
              </button>

              {pendingOrder && (
                <button
                  type="button"
                  onClick={handleCheckOrderStatus}
                  disabled={submitting || verifyingPayment}
                  className="w-full cursor-pointer rounded-full border border-[#F5EEE0]/15 py-2 font-mono-label text-[10px] text-[#C8BFB0] hover:border-[#E6A92E] hover:text-[#F5EEE0]"
                >
                  CHECK PAYMENT STATUS ({pendingOrder.order_id})
                </button>
              )}
            </form>
          )
        ) : (
          <form onSubmit={handleVerify} className="mt-5 space-y-4">
            <label className="block">
              <span className="font-mono-label text-[10px] text-[#C8BFB0]">
                ENTER ISSUED PASS ID
              </span>
              <div className="mt-1.5 flex gap-2">
                <input
                  type="text"
                  required
                  value={lookupId}
                  onChange={(e) => setLookupId(e.target.value)}
                  placeholder="IGN26-XXXXXX"
                  className="w-full rounded-md border border-[#F5EEE0]/15 bg-[#120E0D] px-3 py-2 font-mono text-xs uppercase text-[#F5EEE0] focus:border-[#D94E1F] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="cursor-pointer rounded-md bg-[#F5EEE0] px-4 py-2 font-mono-label text-[10px] font-medium text-[#1A1513] hover:bg-[#D94E1F] hover:text-[#F5EEE0]"
                >
                  {submitting ? '...' : 'VERIFY'}
                </button>
              </div>
            </label>

            {lookupResult && (
              <div className="rounded-lg border border-[#458464]/50 bg-[#142019]/75 p-4 text-xs">
                <div className="font-mono-label text-[10px] text-[#4FE3C1]">
                  VALID PASS // {lookupResult.passId}
                </div>
                <div className="mt-1 font-display text-lg font-bold text-[#F5EEE0]">
                  {lookupResult.name} — {lookupResult.tierName}
                </div>
                <div className="mt-1 text-[#C8BFB0]">
                  {lookupResult.college} &bull; {lookupResult.tracks.join(', ')}
                </div>
              </div>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
