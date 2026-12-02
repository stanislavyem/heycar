
'use client'

import {
    createVehicleAnalysis,
    getVehicleAnalysis,
    getVehicleReport,
    type VehicleAnalysisInput,
    type VehicleDecision,
  } from '@/services/vehicleAnalysis';
import { useCarCheck } from "@/hooks/useCarCheck";
import { CarCheck } from "../../components/Sections/Home/car-check";

const { handleUrlSubmit, handleManualSubmit } = useCarCheck();
const money = (value: string | number | null | undefined) => {
  if (value === null || value === undefined || value === '') {
    return 'Not available'
  }

  const amount =
    typeof value === 'string'
      ? Number(value.replace(/[$,]/g, ''))
      : value

  if (!Number.isFinite(amount)) {
    return String(value)
  }

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount)
}

const recommendationLabels: Record<string, string> = {
  excellent_value: 'Excellent Value',
  good_value: 'Good Value',
  fair_value: 'Fair Value',
  negotiate: 'Negotiate',
  poor_value: 'Poor Value',
  avoid_pending_review: 'Avoid Pending Review',
  insufficient_data: 'Insufficient Data',
}

export async function submitAnalysis(
    payload: VehicleAnalysisInput
  ): Promise<{ analysisId: string; report: VehicleDecision }> {
    const created = await createVehicleAnalysis(payload);
  
    await getVehicleAnalysis(created.analysis_id);
  
    const report = await getVehicleReport(created.analysis_id);
  
    return {
      analysisId: created.analysis_id,
      report,
    };
  }

export function VehicleReport({
  report,
  analysisId,
  onReset,
}: {
  report: VehicleDecision
  analysisId: string
  onReset: () => void
}) {
  const scoreItems = [
    ['Price', report.score.price],
    ['History', report.score.history],
    ['Mileage', report.score.mileage],
    ['Reliability', report.score.reliability],
    ['Ownership cost', report.score.ownership_cost],
    ['Dealer transparency', report.score.dealer_transparency],
  ] as const

  const warnings = [
    ...report.data_warnings,
    ...report.market.warnings,
    ...report.mileage.warnings,
  ]

  return (
    <section className="mt-12 space-y-6" aria-label="Vehicle analysis report">

      {/* Report header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="text-sm font-semibold uppercase tracking-wider text-primary">
            Vehicle analysis complete
          </span>

          <h2 className="mt-2 text-2xl font-semibold">
            Your CarPal report
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Analysis ID: {analysisId}
          </p>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="rounded-lg border px-5 py-2.5 text-sm font-medium transition-colors hover:bg-muted"
        >
          New analysis
        </button>
      </div>

      {/* Overall score and offer */}
      <div className="grid gap-4 sm:grid-cols-2">

        <div className="rounded-xl border bg-card p-6">
          <span className="text-sm text-muted-foreground">
            Overall deal score
          </span>

          <div className="mt-2 text-4xl font-bold">
            {report.score.overall_score ?? 'N/A'}
            {report.score.overall_score !== null && (
              <span className="text-xl text-muted-foreground">/100</span>
            )}
          </div>

          <p className="mt-2 font-medium text-primary">
            {recommendationLabels[report.recommendation] ??
              report.recommendation.replace(/_/g, ' ')}
          </p>
        </div>

        <div className="rounded-xl border bg-card p-6">
          <span className="text-sm text-muted-foreground">
            Recommended opening offer
          </span>

          <div className="mt-2 text-3xl font-bold">
            {money(report.pricing.opening_offer)}
          </div>

          <p className="mt-2 text-sm text-muted-foreground">
            Target price: {money(report.pricing.target_price)}
          </p>
        </div>

      </div>

      {/* Market valuation */}
      <div className="rounded-xl border bg-card p-6">
        <h3 className="text-lg font-semibold">
          Market valuation
        </h3>

        <div className="mt-5 grid grid-cols-2 gap-5 md:grid-cols-3">

          <div>
            <span className="text-sm text-muted-foreground">
              Asking price
            </span>
            <p className="mt-1 font-semibold">
              {money(report.pricing.asking_price)}
            </p>
          </div>

          <div>
            <span className="text-sm text-muted-foreground">
              Fair market value
            </span>
            <p className="mt-1 font-semibold">
              {money(report.market.fair_market_value)}
            </p>
          </div>

          <div>
            <span className="text-sm text-muted-foreground">
              Low market range
            </span>
            <p className="mt-1 font-semibold">
              {money(report.market.low_range)}
            </p>
          </div>

          <div>
            <span className="text-sm text-muted-foreground">
              High market range
            </span>
            <p className="mt-1 font-semibold">
              {money(report.market.high_range)}
            </p>
          </div>

          <div>
            <span className="text-sm text-muted-foreground">
              Maximum recommended price
            </span>
            <p className="mt-1 font-semibold">
              {money(report.pricing.maximum_recommended_price)}
            </p>
          </div>

          <div>
            <span className="text-sm text-muted-foreground">
              Price position
            </span>
            <p className="mt-1 font-semibold capitalize">
              {report.pricing.price_position.replace(/_/g, ' ')}
            </p>
          </div>

        </div>

        <p className="mt-5 text-sm text-muted-foreground">
          Based on {report.market.comparable_count} comparable listings.
          Market confidence: {report.market.confidence}.
        </p>
      </div>

      {/* Score breakdown */}
      <div className="rounded-xl border bg-card p-6">
        <h3 className="text-lg font-semibold">
          Deal score breakdown
        </h3>

        <div className="mt-5 space-y-4">
          {scoreItems.map(([label, value]) => (
            <div
              key={label}
              className="grid grid-cols-[110px_1fr_40px] items-center gap-3"
            >
              <span className="text-sm">{label}</span>

              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{
                    width: `${Math.max(
                      0,
                      Math.min(100, Number(value ?? 0))
                    )}%`,
                  }}
                />
              </div>

              <strong className="text-right text-sm">
                {value ?? 'N/A'}
              </strong>
            </div>
          ))}
        </div>

        <p className="mt-5 text-sm text-muted-foreground">
          Score coverage: {report.score.coverage_pct}%
        </p>
      </div>

      {/* Mileage */}
      <div className="rounded-xl border bg-card p-6">
        <h3 className="text-lg font-semibold">
          Vehicle mileage assessment
        </h3>

        <div className="mt-5 grid grid-cols-2 gap-5 md:grid-cols-4">

          <div>
            <span className="text-sm text-muted-foreground">
              Actual mileage
            </span>
            <p className="mt-1 font-semibold">
              {report.mileage.actual_mileage?.toLocaleString() ?? 'N/A'}
            </p>
          </div>

          <div>
            <span className="text-sm text-muted-foreground">
              Expected mileage
            </span>
            <p className="mt-1 font-semibold">
              {report.mileage.expected_mileage?.toLocaleString() ?? 'N/A'}
            </p>
          </div>

          <div>
            <span className="text-sm text-muted-foreground">
              Classification
            </span>
            <p className="mt-1 font-semibold capitalize">
              {report.mileage.classification.replace(/_/g, ' ')}
            </p>
          </div>

          <div>
            <span className="text-sm text-muted-foreground">
              Mileage adjustment
            </span>
            <p className="mt-1 font-semibold">
              {report.mileage.adjustment}
            </p>
          </div>

        </div>
      </div>

      {/* Risk assessment */}
      <div className="rounded-xl border bg-card p-6">
        <h3 className="text-lg font-semibold">
          Risk assessment
        </h3>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <strong>
            {report.risk.critical_restriction
              ? 'Critical restriction identified'
              : `${report.risk.risks.length} risk observations`}
          </strong>

          <span className="text-sm text-muted-foreground">
            Total score penalty: {report.risk.total_score_penalty}
          </span>
        </div>

        {report.risk.risks.length > 0 ? (
          <div className="mt-5 space-y-4">
            {report.risk.risks.map((risk, index) => (
              <div
                key={`${risk.category}-${index}`}
                className="rounded-lg border p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <strong className="capitalize">
                    {risk.category.replace(/_/g, ' ')}
                  </strong>

                  <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium capitalize">
                    {risk.severity}
                  </span>
                </div>

                <p className="mt-2 text-sm text-muted-foreground">
                  {risk.description}
                </p>

                <p className="mt-3 text-xs text-muted-foreground">
                  Score penalty: {risk.score_penalty}
                  {' · '}
                  {risk.resolved ? 'Resolved' : 'Unresolved'}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm text-muted-foreground">
            No risk observations were returned.
          </p>
        )}
      </div>

      {/* Budget warning */}
      {report.pricing.budget_warning && (
        <div className="rounded-xl border border-amber-500/40 bg-amber-500/5 p-6">
          <h3 className="font-semibold">Budget warning</h3>
          <p className="mt-2 text-sm">
            {report.pricing.budget_warning}
          </p>
        </div>
      )}

      {/* Data warnings */}
      {warnings.length > 0 && (
        <div className="rounded-xl border bg-card p-6">
          <h3 className="text-lg font-semibold">
            Data warnings
          </h3>

          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-muted-foreground">
            {warnings.map((warning, index) => (
              <li key={index}>{warning}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Footer */}
      <div className="flex flex-wrap justify-between gap-3 border-t pt-5 text-sm text-muted-foreground">
        <span>Decision engine: {report.strategy_version}</span>
        <span>Confidence: {report.confidence}</span>
      </div>

    </section>
  )
}

export default function AnalyzeClient() {

  return (
    <section className="py-8 md:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">

        <>
            <h1 className="max-w-3xl font-display text-(length:--display-h1-size) leading-(--display-h1-leading) font-medium tracking-(--display-h1-tracking)">
              Check a car before you talk price.
            </h1>

            <p className="mt-6 max-w-prose text-lg text-muted-foreground md:text-xl">
              Paste a listing or enter the details yourself. 
              You get the fair market range, the history and every fee worth questioning.
            </p>
            <CarCheck
                onUrlSubmit={handleUrlSubmit}
                onManualSubmit={handleManualSubmit}
            />
        </>
      </div>
    </section>
  )
}
