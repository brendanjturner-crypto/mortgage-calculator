'use client'

import { useState, useMemo } from 'react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'

type Frequency = 'monthly' | 'fortnightly' | 'weekly'

interface AmortisationRow {
  year: number
  principal: number
  interest: number
  balance: number
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}

export default function MortgageCalculator() {
  const [loanAmount, setLoanAmount] = useState(400000)
  const [interestRate, setInterestRate] = useState(6.5)
  const [loanTerm, setLoanTerm] = useState(30)
  const [frequency, setFrequency] = useState<Frequency>('monthly')
  const [extraRepayment, setExtraRepayment] = useState(0)
  const [simulateRateChange, setSimulateRateChange] = useState(false)
  const [rateChange, setRateChange] = useState(1)

  const calculations = useMemo(() => {
    const effectiveRate = simulateRateChange ? interestRate + rateChange : interestRate
    const monthlyRate = effectiveRate / 100 / 12
    const totalPayments = loanTerm * 12
    
    // Calculate base monthly payment
    const baseMonthlyPayment = monthlyRate === 0
      ? loanAmount / totalPayments
      : (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, totalPayments)) /
        (Math.pow(1 + monthlyRate, totalPayments) - 1)

    // Calculate payment based on frequency
    let periodsPerYear: number
    let paymentAmount: number
    let extraPerPeriod: number

    switch (frequency) {
      case 'weekly':
        periodsPerYear = 52
        paymentAmount = (baseMonthlyPayment * 12) / 52
        extraPerPeriod = extraRepayment
        break
      case 'fortnightly':
        periodsPerYear = 26
        paymentAmount = (baseMonthlyPayment * 12) / 26
        extraPerPeriod = extraRepayment
        break
      default:
        periodsPerYear = 12
        paymentAmount = baseMonthlyPayment
        extraPerPeriod = extraRepayment
    }

    // Calculate totals with extra repayments
    let balance = loanAmount
    let totalInterest = 0
    let totalPrincipal = 0
    let periods = 0
    const maxPeriods = loanTerm * periodsPerYear
    const periodRate = effectiveRate / 100 / periodsPerYear
    
    const amortisation: AmortisationRow[] = []
    let yearlyPrincipal = 0
    let yearlyInterest = 0
    let currentYear = 1

    while (balance > 0 && periods < maxPeriods * 2) {
      const interestPayment = balance * periodRate
      let principalPayment = paymentAmount + extraPerPeriod - interestPayment
      
      if (principalPayment > balance) {
        principalPayment = balance
      }
      
      if (principalPayment < 0) principalPayment = 0
      
      balance -= principalPayment
      totalInterest += interestPayment
      totalPrincipal += principalPayment
      yearlyPrincipal += principalPayment
      yearlyInterest += interestPayment
      periods++

      // Record yearly data
      const periodsInYear = periodsPerYear
      if (periods % periodsInYear === 0 || balance <= 0) {
        amortisation.push({
          year: currentYear,
          principal: Math.round(yearlyPrincipal),
          interest: Math.round(yearlyInterest),
          balance: Math.max(0, Math.round(balance)),
        })
        yearlyPrincipal = 0
        yearlyInterest = 0
        currentYear++
      }
    }

    const totalRepayment = totalPrincipal + totalInterest
    const yearsToPayoff = periods / periodsPerYear

    return {
      paymentAmount: paymentAmount + extraPerPeriod,
      totalInterest,
      totalRepayment,
      amortisation,
      yearsToPayoff,
      effectiveRate,
    }
  }, [loanAmount, interestRate, loanTerm, frequency, extraRepayment, simulateRateChange, rateChange])

  const frequencyLabel = frequency === 'weekly' ? 'Weekly' : frequency === 'fortnightly' ? 'Fortnightly' : 'Monthly'

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:py-12 md:py-16">
        {/* Header */}
        <header className="mb-8 text-center sm:mb-12">
          <h1 className="text-balance text-3xl font-semibold tracking-tight text-foreground sm:text-4xl md:text-5xl">
            Mortgage Repayment Calculator
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-pretty text-base text-muted-foreground sm:text-lg">
            Calculate your home loan repayments instantly. Enter your loan details below to see your payment schedule, total interest, and amortisation breakdown.
          </p>
        </header>

        {/* Calculator */}
        <section className="mb-12 rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
          <div className="grid gap-8 lg:grid-cols-2">
            {/* Inputs */}
            <div className="space-y-6">
              {/* Loan Amount */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label htmlFor="loan-amount" className="text-sm font-medium text-foreground">
                    Loan Amount
                  </Label>
                  <span className="text-sm font-semibold text-primary">
                    {formatCurrency(loanAmount)}
                  </span>
                </div>
                <Slider
                  id="loan-amount"
                  min={50000}
                  max={2000000}
                  step={10000}
                  value={[loanAmount]}
                  onValueChange={(value) => setLoanAmount(Array.isArray(value) ? value[0] : value)}
                  className="py-2"
                />
                <Input
                  type="number"
                  value={loanAmount}
                  onChange={(e) => setLoanAmount(Number(e.target.value) || 0)}
                  className="h-12 text-lg"
                  min={0}
                />
              </div>

              {/* Interest Rate */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label htmlFor="interest-rate" className="text-sm font-medium text-foreground">
                    Interest Rate (% p.a.)
                  </Label>
                  <span className="text-sm font-semibold text-primary">
                    {formatNumber(simulateRateChange ? interestRate + rateChange : interestRate)}%
                  </span>
                </div>
                <Slider
                  id="interest-rate"
                  min={0.5}
                  max={15}
                  step={0.1}
                  value={[interestRate]}
                  onValueChange={(value) => setInterestRate(Array.isArray(value) ? value[0] : value)}
                  className="py-2"
                />
                <Input
                  type="number"
                  value={interestRate}
                  onChange={(e) => setInterestRate(Number(e.target.value) || 0)}
                  className="h-12 text-lg"
                  min={0}
                  max={30}
                  step={0.1}
                />
              </div>

              {/* Loan Term */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label htmlFor="loan-term" className="text-sm font-medium text-foreground">
                    Loan Term (Years)
                  </Label>
                  <span className="text-sm font-semibold text-primary">
                    {loanTerm} years
                  </span>
                </div>
                <Slider
                  id="loan-term"
                  min={1}
                  max={40}
                  step={1}
                  value={[loanTerm]}
                  onValueChange={(value) => setLoanTerm(Array.isArray(value) ? value[0] : value)}
                  className="py-2"
                />
              </div>

              {/* Repayment Frequency */}
              <div className="space-y-3">
                <Label className="text-sm font-medium text-foreground">
                  Repayment Frequency
                </Label>
                <div className="grid grid-cols-3 gap-2">
                  {(['monthly', 'fortnightly', 'weekly'] as const).map((freq) => (
                    <button
                      key={freq}
                      onClick={() => setFrequency(freq)}
                      className={`rounded-lg border px-4 py-2.5 text-sm font-medium transition-all ${
                        frequency === freq
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-border bg-secondary text-secondary-foreground hover:bg-muted'
                      }`}
                    >
                      {freq.charAt(0).toUpperCase() + freq.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Extra Repayment */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label htmlFor="extra-repayment" className="text-sm font-medium text-foreground">
                    Extra Repayment ({frequencyLabel})
                  </Label>
                  <span className="text-sm font-semibold text-primary">
                    {formatCurrency(extraRepayment)}
                  </span>
                </div>
                <Slider
                  id="extra-repayment"
                  min={0}
                  max={2000}
                  step={50}
                  value={[extraRepayment]}
                  onValueChange={(value) => setExtraRepayment(Array.isArray(value) ? value[0] : value)}
                  className="py-2"
                />
              </div>

              {/* Rate Change Simulation */}
              <div className="space-y-3 rounded-lg border border-border bg-muted/50 p-4">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setSimulateRateChange(!simulateRateChange)}
                    className={`relative h-6 w-11 rounded-full transition-colors ${
                      simulateRateChange ? 'bg-primary' : 'bg-border'
                    }`}
                    role="switch"
                    aria-checked={simulateRateChange}
                  >
                    <span
                      className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                        simulateRateChange ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                  <Label className="text-sm font-medium text-foreground">
                    Simulate Interest Rate Change
                  </Label>
                </div>
                {simulateRateChange && (
                  <div className="flex items-center gap-4 pt-2">
                    <span className="text-sm text-muted-foreground">
                      {rateChange > 0 ? '+' : ''}{rateChange}%
                    </span>
                    <Slider
                      min={-3}
                      max={3}
                      step={0.25}
                      value={[rateChange]}
                      onValueChange={(value) => setRateChange(Array.isArray(value) ? value[0] : value)}
                      className="flex-1"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Results */}
            <div className="space-y-6">
              {/* Payment Result */}
              <div className="rounded-xl border border-primary/20 bg-primary/5 p-6 text-center">
                <p className="text-sm font-medium text-muted-foreground">
                  {frequencyLabel} Repayment
                </p>
                <p className="mt-2 text-4xl font-bold tracking-tight text-primary sm:text-5xl">
                  {formatCurrency(calculations.paymentAmount)}
                </p>
                {extraRepayment > 0 && calculations.yearsToPayoff < loanTerm && (
                  <p className="mt-2 text-sm text-muted-foreground">
                    Pay off in {calculations.yearsToPayoff.toFixed(1)} years (save {(loanTerm - calculations.yearsToPayoff).toFixed(1)} years)
                  </p>
                )}
              </div>

              {/* Summary Stats */}
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-lg border border-border bg-card p-4">
                  <p className="text-xs font-medium text-muted-foreground">Total Interest</p>
                  <p className="mt-1 text-xl font-semibold text-foreground sm:text-2xl">
                    {formatCurrency(calculations.totalInterest)}
                  </p>
                </div>
                <div className="rounded-lg border border-border bg-card p-4">
                  <p className="text-xs font-medium text-muted-foreground">Total Repayment</p>
                  <p className="mt-1 text-xl font-semibold text-foreground sm:text-2xl">
                    {formatCurrency(calculations.totalRepayment)}
                  </p>
                </div>
              </div>

              {/* Chart */}
              <div className="rounded-lg border border-border bg-card p-4">
                <p className="mb-4 text-sm font-medium text-foreground">Amortisation Breakdown</p>
                <div className="h-56 sm:h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={calculations.amortisation} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                      <XAxis 
                        dataKey="year" 
                        tick={{ fontSize: 12 }}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis 
                        tick={{ fontSize: 12 }}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
                      />
                      <Tooltip 
                        formatter={(value: number, name: string) => [
                          formatCurrency(value),
                          name.charAt(0).toUpperCase() + name.slice(1)
                        ]}
                        labelFormatter={(label) => `Year ${label}`}
                        contentStyle={{
                          borderRadius: '8px',
                          border: '1px solid var(--border)',
                          fontSize: '12px',
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="principal"
                        stackId="1"
                        stroke="var(--chart-1)"
                        fill="var(--chart-1)"
                        name="principal"
                      />
                      <Area
                        type="monotone"
                        dataKey="interest"
                        stackId="1"
                        stroke="var(--chart-2)"
                        fill="var(--chart-2)"
                        name="interest"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-4 flex justify-center gap-6 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full bg-chart-1" />
                    <span className="text-muted-foreground">Principal</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full bg-chart-2" />
                    <span className="text-muted-foreground">Interest</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="mb-12">
          <h2 className="mb-6 text-2xl font-semibold text-foreground">How It Works</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              {
                step: '1',
                title: 'Enter Your Loan Details',
                description: 'Input your loan amount, interest rate, and loan term using the sliders or input fields.'
              },
              {
                step: '2',
                title: 'Choose Your Frequency',
                description: 'Select monthly, fortnightly, or weekly repayments to match your pay cycle.'
              },
              {
                step: '3',
                title: 'See Your Results',
                description: 'Instantly view your repayment amount, total interest, and amortisation schedule.'
              }
            ].map((item) => (
              <div key={item.step} className="rounded-lg border border-border bg-card p-5">
                <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                  {item.step}
                </div>
                <h3 className="mb-2 font-semibold text-foreground">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Ad Space Placeholder */}
        <div className="mb-12 rounded-lg border border-dashed border-border bg-muted/30 p-8 text-center">
          <p className="text-sm text-muted-foreground">Advertisement Space</p>
        </div>

        {/* FAQ Section */}
        <section className="mb-12">
          <h2 className="mb-6 text-2xl font-semibold text-foreground">Frequently Asked Questions</h2>
          <div className="space-y-4">
            {[
              {
                question: 'How is mortgage repayment calculated?',
                answer: 'Mortgage repayments are calculated using the loan amount, interest rate, and loan term. The formula considers compound interest to determine your regular payment amount that will pay off both principal and interest over the loan term.'
              },
              {
                question: 'Should I choose weekly, fortnightly, or monthly repayments?',
                answer: 'Weekly or fortnightly repayments can help you pay off your mortgage faster because you end up making the equivalent of 13 monthly payments per year instead of 12. This can save you thousands in interest over the life of your loan.'
              },
              {
                question: 'How do extra repayments affect my mortgage?',
                answer: 'Extra repayments go directly toward reducing your principal balance, which means less interest accrues over time. Even small extra payments can significantly reduce your loan term and total interest paid.'
              },
              {
                question: 'What happens if interest rates change?',
                answer: 'Use the rate change simulation toggle to see how your repayments would change with different interest rates. This helps you plan for potential rate increases and understand your budget flexibility.'
              },
              {
                question: 'What is an amortisation schedule?',
                answer: 'An amortisation schedule shows how your loan balance decreases over time and breaks down each payment into principal and interest components. Early payments are mostly interest, while later payments are mostly principal.'
              },
              {
                question: 'How much deposit do I need for a home loan?',
                answer: 'Most lenders require a minimum 5-20% deposit. A larger deposit means borrowing less, paying less interest, and potentially avoiding lenders mortgage insurance (LMI). Use this calculator to see how different loan amounts affect your repayments.'
              },
              {
                question: 'Can I pay off my mortgage early?',
                answer: 'Yes, most mortgages allow extra repayments. However, some fixed-rate loans have limits or fees for extra payments. Check with your lender about their extra repayment policy before making additional payments.'
              },
              {
                question: 'What is the difference between principal and interest?',
                answer: 'Principal is the original amount you borrowed, while interest is the cost of borrowing that money. Your mortgage payment covers both, with the split changing over time—early payments have more interest, later payments have more principal.'
              },
              {
                question: 'How accurate is this mortgage calculator?',
                answer: 'This calculator provides accurate estimates based on standard mortgage formulas. Actual repayments may vary slightly due to fees, insurance, rounding differences, and your lender&apos;s specific calculation methods.'
              },
              {
                question: 'What other costs should I consider besides repayments?',
                answer: 'Beyond repayments, consider stamp duty, legal fees, building inspections, council rates, insurance, and ongoing maintenance costs. These can add significantly to your total home ownership expenses.'
              }
            ].map((faq, index) => (
              <details key={index} className="group rounded-lg border border-border bg-card">
                <summary className="flex cursor-pointer items-center justify-between p-4 font-medium text-foreground">
                  {faq.question}
                  <span className="ml-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M6 9l6 6 6-6" />
                    </svg>
                  </span>
                </summary>
                <p className="px-4 pb-4 text-sm text-muted-foreground">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-border pt-8 text-center">
          <p className="text-sm text-muted-foreground">
            This calculator provides estimates only. Consult a financial advisor for personalised mortgage advice.
          </p>
        </footer>
      </div>

      {/* FAQ Schema Markup */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": [
              {
                "@type": "Question",
                "name": "How is mortgage repayment calculated?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Mortgage repayments are calculated using the loan amount, interest rate, and loan term. The formula considers compound interest to determine your regular payment amount."
                }
              },
              {
                "@type": "Question",
                "name": "Should I choose weekly, fortnightly, or monthly repayments?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Weekly or fortnightly repayments can help you pay off your mortgage faster because you end up making the equivalent of 13 monthly payments per year instead of 12."
                }
              },
              {
                "@type": "Question",
                "name": "How do extra repayments affect my mortgage?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Extra repayments go directly toward reducing your principal balance, which means less interest accrues over time."
                }
              },
              {
                "@type": "Question",
                "name": "What is an amortisation schedule?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "An amortisation schedule shows how your loan balance decreases over time and breaks down each payment into principal and interest components."
                }
              },
              {
                "@type": "Question",
                "name": "How accurate is this mortgage calculator?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "This calculator provides accurate estimates based on standard mortgage formulas. Actual repayments may vary slightly due to fees and your lender's specific calculation methods."
                }
              }
            ]
          }),
        }}
      />
    </main>
  )
}
