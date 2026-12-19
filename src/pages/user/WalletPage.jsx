import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowDownLeft, ArrowUpRight } from 'lucide-react'
import MobileShell from '../../components/MobileShell'
import { BackHeader } from '../../components/PageChrome'
import {
  formatShortOrderId,
  loadWalletBalance,
  loadWalletTransactions,
  topUpWalletBalance,
} from '../../utils/bookingStore'

const WALLET_ID = 'ACT5C03WEF06'
const QUICK_AMOUNTS = [100, 250, 500, 1000]

function formatTxTime(iso) {
  try {
    return new Date(iso).toLocaleString([], {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return ''
  }
}

export default function WalletPage() {
  const navigate = useNavigate()
  const [balance, setBalance] = useState(loadWalletBalance)
  const [transactions, setTransactions] = useState(loadWalletTransactions)
  const [showTopUp, setShowTopUp] = useState(false)
  const [topUpAmount, setTopUpAmount] = useState('')
  const [feedback, setFeedback] = useState({ type: '', text: '' })

  useEffect(() => {
    const syncWallet = () => {
      setBalance(loadWalletBalance())
      setTransactions(loadWalletTransactions())
    }
    syncWallet()
    window.addEventListener('cng-wallet-updated', syncWallet)
    window.addEventListener('storage', syncWallet)
    return () => {
      window.removeEventListener('cng-wallet-updated', syncWallet)
      window.removeEventListener('storage', syncWallet)
    }
  }, [])

  const handleConfirmTopUp = (e) => {
    e.preventDefault()
    const amount = Number(topUpAmount)
    if (!Number.isFinite(amount) || amount <= 0) {
      setFeedback({ type: 'error', text: 'Please enter a valid top-up amount.' })
      return
    }

    const updatedBalance = topUpWalletBalance(amount)
    setBalance(updatedBalance)
    setTransactions(loadWalletTransactions())
    setTopUpAmount('')
    setShowTopUp(false)
    setFeedback({
      type: 'success',
      text: `₹ ${amount} added to your wallet. New balance: ₹ ${updatedBalance}.`,
    })
  }

  return (
    <MobileShell className="!px-0 !pt-0 !pb-0">
      <div className="flex-1 overflow-y-auto bg-white pb-6">
        <BackHeader onBack={() => navigate('/settings')} label="Back to settings" />

        {/* Title */}
        <h1 className="px-4 pt-1 pb-3 text-[20px] font-bold text-[#2FB974]">
          Wallet
        </h1>

        {/* Green Wallet Card */}
        <div className="mx-4 rounded-[14px] bg-gradient-to-br from-[#34C47C] to-[#26A766] px-5 py-5 text-white shadow-[0_8px_22px_rgba(47,185,116,0.28)]">
          <p className="text-[13px] font-medium text-white/85 tracking-wide">
            Wallet ID : {WALLET_ID}
          </p>
          <p className="text-[13px] text-white/85 mt-3">Available Balance</p>
          <p className="text-[28px] font-bold text-white leading-tight mt-0.5">
            ₹ {balance}
          </p>
          <button
            type="button"
            onClick={() => {
              setShowTopUp((prev) => !prev)
              setFeedback({ type: '', text: '' })
            }}
            className="mt-4 bg-white hover:bg-neutral-50 active:scale-[0.98] text-[#249A5F] text-[13.5px] font-semibold px-4 py-1.5 rounded-[8px] shadow-xs cursor-pointer border-0 transition"
          >
            + Top-Up
          </button>
        </div>

        {/* Interactive Top-Up Panel */}
        {showTopUp && (
          <form
            onSubmit={handleConfirmTopUp}
            className="mx-4 mt-4 rounded-[12px] border border-[#E5E5EA] bg-[#F5F6F7] p-4"
          >
            <p className="text-[14px] font-semibold text-[#1D1D1F] mb-2.5">
              Top-Up Wallet
            </p>

            <div className="flex flex-wrap gap-2 mb-3">
              {QUICK_AMOUNTS.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => {
                    setTopUpAmount(String(amt))
                    if (feedback.text) setFeedback({ type: '', text: '' })
                  }}
                  className={`px-3 py-1 rounded-full text-[13px] font-medium border cursor-pointer transition ${
                    topUpAmount === String(amt)
                      ? 'bg-[#2FB974] border-[#2FB974] text-white'
                      : 'bg-white border-[#D1D1D6] text-[#1D1D1F] hover:border-[#2FB974]'
                  }`}
                >
                  + ₹{amt}
                </button>
              ))}
            </div>

            <input
              type="number"
              min="1"
              inputMode="numeric"
              value={topUpAmount}
              onChange={(e) => {
                setTopUpAmount(e.target.value)
                if (feedback.text) setFeedback({ type: '', text: '' })
              }}
              placeholder="Enter top-up amount"
              className="w-full px-3 py-2 text-[14.5px] text-[#1D1D1F] bg-white rounded-[6px] border border-[#D1D1D6] focus:border-[#2FB974] focus:outline-none"
            />

            <div className="mt-3 flex items-center gap-2">
              <button
                type="submit"
                className="flex-1 h-[40px] rounded-[6px] bg-[#2FB974] hover:bg-[#28A667] text-white text-[14px] font-semibold cursor-pointer border-0 transition"
              >
                Add Balance
              </button>
              <button
                type="button"
                onClick={() => setShowTopUp(false)}
                className="h-[40px] px-3.5 rounded-[6px] bg-white border border-[#D1D1D6] text-[#3C3C43] text-[13.5px] font-medium cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {feedback.text && (
          <div
            className={`mx-4 mt-4 rounded-lg px-4 py-3 text-[13.5px] ${
              feedback.type === 'error'
                ? 'bg-red-50 border border-red-200 text-red-700'
                : 'bg-[#EAF9F1] border border-[#2FB974]/30 text-[#1F7A4F]'
            }`}
          >
            {feedback.text}
          </div>
        )}

        {/* Wallet Transaction History */}
        <div className="px-4 mt-6">
          <h2 className="text-[15px] font-bold text-[#1D1D1F] mb-3">
            Recent Transactions
          </h2>

          {transactions.length === 0 ? (
            <div className="rounded-[12px] border border-[#E5E5EA] bg-[#F5F6F7] px-4 py-6 text-center text-[13px] text-[#6E6E73]">
              No wallet transactions yet. Top up or fill CNG to see activity here.
            </div>
          ) : (
            <div className="space-y-2">
              {transactions.map((tx) => {
                const isCredit = tx.type === 'credit'
                return (
                  <div
                    key={tx.id}
                    className="rounded-[12px] border border-[#E5E5EA] bg-[#F5F6F7] px-3.5 py-3 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                          isCredit
                            ? 'bg-[#EAF9F1] text-[#2FB974]'
                            : 'bg-red-50 text-[#D9433D]'
                        }`}
                      >
                        {isCredit ? (
                          <ArrowDownLeft size={17} />
                        ) : (
                          <ArrowUpRight size={17} />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="text-[13.5px] font-semibold text-[#1D1D1F] truncate">
                          {tx.title}
                        </p>
                        <p className="text-[11.5px] text-[#6E6E73] mt-0.5 truncate">
                          {formatTxTime(tx.createdAt)}
                          {tx.orderId ? ` • ${formatShortOrderId(tx.orderId)}` : ''}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-[14px] font-bold shrink-0 ${
                        isCredit ? 'text-[#2FB974]' : 'text-[#D9433D]'
                      }`}
                    >
                      {isCredit ? `+ ₹${tx.amount}` : `- ₹${tx.amount}`}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </MobileShell>
  )
}
