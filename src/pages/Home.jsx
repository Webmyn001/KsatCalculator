import { useMemo, useRef } from 'react';
import {
  PlayCircle,
  Droplets,
  ClipboardList,
  Gauge,
  BookOpen,
  GraduationCap,
  Ruler,
} from 'lucide-react';
import Header from '../components/Header';
import ExperimentForm from '../components/ExperimentForm';
import VanGenuchtenCard from '../components/VanGenuchtenCard';
import MeasurementTable from '../components/MeasurementTable';
import SummaryCards from '../components/SummaryCards';
import GraphPlot from '../components/GraphPlot';
import EquationCard from '../components/EquationCard';
import HydraulicCard from '../components/HydraulicCard';
import ExportButtons from '../components/ExportButtons';
import FormulaSection from '../components/FormulaSection';
import HistoryPanel from '../components/HistoryPanel';
import DcpCalculator from './DcpCalculator';
import CalibrationCalculator from './CalibrationCalculator';
import SorptivityCard from '../components/SorptivityCard';
import { fittedCurve } from '../utils/regression';
import { exportAllPdf } from '../utils/combinedPdfExport';
import { todayISO } from '../utils/formatting';

function SectionHeading({ icon: Icon, title, subtitle }) {
  return (
    <div className="mb-4">
      <h2 className="flex items-center gap-2 text-lg font-bold text-slate-800 dark:text-slate-100">
        <Icon className="h-5 w-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
        {title}
      </h2>
      {subtitle && (
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
      )}
    </div>
  );
}

function StepList({ steps, color = 'emerald' }) {
  const colors = {
    emerald: 'bg-emerald-600',
    slate: 'bg-slate-600',
    sky: 'bg-sky-600',
  };
  const dot = colors[color] || colors.emerald;
  return (
    <ol className="space-y-3">
      {steps.map((text, i) => (
        <li key={i} className="flex items-start gap-3">
          <span
            className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${dot} text-[11px] font-bold text-white`}
          >
            {i + 1}
          </span>
          <span className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">{text}</span>
        </li>
      ))}
    </ol>
  );
}

function ToolCard({ icon: Icon, title, description, onClick, accent, buttonLabel }) {
  const accents = {
    emerald: {
      icon: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
      btn: 'bg-emerald-600 hover:bg-emerald-700 text-white',
      ring: 'ring-emerald-100 dark:ring-emerald-900/50',
    },
    slate: {
      icon: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200',
      btn: 'bg-slate-700 hover:bg-slate-800 text-white',
      ring: 'ring-slate-200 dark:ring-slate-700',
    },
    sky: {
      icon: 'bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300',
      btn: 'bg-sky-600 hover:bg-sky-700 text-white',
      ring: 'ring-sky-100 dark:ring-sky-900/50',
    },
  };
  const a = accents[accent] || accents.emerald;
  return (
    <div className={`card flex h-full flex-col p-6 ring-1 ${a.ring}`}>
      <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl ${a.icon}`}>
        <Icon className="h-6 w-6" aria-hidden="true" />
      </div>
      <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">{title}</h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
        {description}
      </p>
      <button
        onClick={onClick}
        className={`mt-5 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${a.btn}`}
      >
        <PlayCircle className="h-4 w-4" aria-hidden="true" />
        {buttonLabel}
      </button>
    </div>
  );
}

function Landing({ onStart, onStartDcp, onStartCalibration }) {
  const tools = [
    {
      icon: Droplets,
      accent: 'emerald',
      title: 'Hydraulic Conductivity',
      description:
        'Calculate infiltration and unsaturated hydraulic conductivity (K) from Mini Disk Infiltrometer readings using the Zhang (1997) method.',
      onClick: onStart,
      buttonLabel: 'Open Infiltrometer',
    },
    {
      icon: Gauge,
      accent: 'slate',
      title: 'Soil Strength (DCP)',
      description:
        'Convert Dynamic Cone Penetrometer blow depths into energy values and total soil strength (kPa) per 150 mm depth band.',
      onClick: onStartDcp,
      buttonLabel: 'Open DCP Calculator',
    },
    {
      icon: Ruler,
      accent: 'sky',
      title: 'Moisture Meter Calibration',
      description:
        'Calibrate a moisture meter from oven-dried samples, then convert field readings to estimated moisture content.',
      onClick: onStartCalibration,
      buttonLabel: 'Open Moisture Meter',
    },
  ];

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      {/* Hero */}
      <div className="animate-fadeUp overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-800 via-emerald-700 to-teal-700 shadow-xl">
        <div className="px-6 py-12 sm:px-12 sm:py-16">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide text-emerald-100 ring-1 ring-white/20">
              <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
              Soil Physics field tools
            </p>
            <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              Soil calculations, made simple.
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-emerald-50/90 sm:text-lg">
              Enter your field readings, get instant results, and download ready-to-use
              reports — all in your browser.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button
                onClick={onStart}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-emerald-800 shadow transition hover:-translate-y-0.5 hover:shadow-lg"
              >
                <Droplets className="h-4 w-4" aria-hidden="true" />
                Start Infiltrometer
              </button>
              <button
                onClick={onStartDcp}
                className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-5 py-3 text-sm font-semibold text-white ring-1 ring-white/25 transition hover:bg-white/15"
              >
                <Gauge className="h-4 w-4" aria-hidden="true" />
                Soil Strength
              </button>
              <button
                onClick={onStartCalibration}
                className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-5 py-3 text-sm font-semibold text-white ring-1 ring-white/25 transition hover:bg-white/15"
              >
                <Ruler className="h-4 w-4" aria-hidden="true" />
                Moisture Meter
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Tools */}
      <section className="mt-12">
        <div className="mb-6">
          <h3 className="text-2xl font-extrabold tracking-tight text-slate-800 dark:text-slate-100">
            Choose a calculator
          </h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Three tools for common soil-physics field and lab calculations.
          </p>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {tools.map((t) => (
            <ToolCard key={t.title} {...t} />
          ))}
        </div>
      </section>

      {/* How to use */}
      <section className="mt-14">
        <div className="mb-6">
          <h3 className="text-2xl font-extrabold tracking-tight text-slate-800 dark:text-slate-100">
            How to use
          </h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Step-by-step guides for each calculator.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="card p-6">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                <Droplets className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h4 className="font-bold text-slate-800 dark:text-slate-100">Hydraulic Conductivity</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">Mini Disk Infiltrometer</p>
              </div>
            </div>
            <StepList
              color="emerald"
              steps={[
                'Click “Start Infiltrometer”, then enter your experiment details (name, location, date).',
                'Select the soil texture to auto-fill the Van Genuchten A parameter (or type A manually).',
                'Enter the volume remaining in the infiltrometer at each 30-second time step.',
                'Check the live results: cumulative infiltration, the polynomial fit (C1, C2), R², hydraulic conductivity K = C1/A, and sorptivity.',
                'Review the graph and the measurement table.',
                'Download your work: Excel, PDF, or graph PNG. Use “All Reports” to combine multiple experiments into one PDF, and “New Experiment” to archive the current run before starting the next.',
              ]}
            />
          </div>

          <div className="card p-6">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                <Gauge className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h4 className="font-bold text-slate-800 dark:text-slate-100">Soil Strength</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">Dynamic Cone Penetrometer</p>
              </div>
            </div>
            <StepList
              color="slate"
              steps={[
                'Open the DCP calculator and click “Add Reading” for each hammer blow.',
                'Enter the penetration depth (mm) for each blow (serial numbers are automatic).',
                'Click “Calculate Results” to generate the detailed table, transition interpolation, and the 150 mm band summary.',
                'Review the total soil strength (kPa).',
                'Download your work: CSV, copy the table to Excel, or “All Reports” for a combined PDF. Use “New Experiment” to archive and start another.',
              ]}
            />
          </div>

          <div className="card p-6">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300">
                <Ruler className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h4 className="font-bold text-slate-800 dark:text-slate-100">Moisture Meter Calibration</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">Gravimetric to volumetric</p>
              </div>
            </div>
            <StepList
              color="sky"
              steps={[
                'Open Moisture Meter Calibration and enter the core sampler volume (and water density if needed).',
                'For each sample (Dry, Moist, Wet), enter the meter reading, wet mass, and oven-dry mass.',
                'The app calculates gravimetric/volumetric moisture and fits the calibration equation MC = aR + b.',
                'Enter field meter readings to get estimated moisture content.',
                'Download results as CSV, Excel, or PDF, or download the calibration sample table to Excel.',
              ]}
            />
          </div>
        </div>
      </section>

      {/* About / trust */}
      <div className="mt-10 flex items-start gap-3 rounded-2xl bg-slate-50 px-5 py-4 ring-1 ring-slate-200 dark:bg-slate-900/60 dark:ring-slate-800">
        <GraduationCap className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          Built for the Department of Soil Science and Land Resources Management, Obafemi Awolowo
          University (O.A.U.), Ile-Ife. Calculations run in your browser — your data stays on your device.
        </p>
      </div>

      <footer className="mt-10 border-t border-slate-200 pt-6 pb-2 text-center dark:border-slate-800">
        <p className="text-xs text-slate-400 dark:text-slate-500">
          KunsatCalculator · Developed by Bello Muhyideen (Webmyn)
        </p>
      </footer>
    </main>
  );
}

function Workspace({ calc, toast, dark, graphRef }) {
  const { state, derived, formVersion } = calc;
  const { experiment, soilTexture, aParam, unit, scientific, volumeInputs } = state;
  const { rows, regression, k, totalInfiltrationCm3, finalCumulativeCm } = derived;

  const currentHasData = rows.some((r) => r.volume != null);
  const exportCount = calc.history.length + (currentHasData ? 1 : 0);

  const handleExportAll = async () => {
    try {
      const entries = [...calc.history].reverse().map((h) => ({
        experiment: h.experiment,
        soilTexture: h.soilTexture,
        aParam: h.aParam,
        volumeInputs: h.volumeInputs,
        unit,
      }));
      if (currentHasData) {
        entries.push({ experiment, soilTexture, aParam, volumeInputs, unit });
      }
      if (entries.length === 0) return;
      await exportAllPdf(entries, { unit, dateGenerated: todayISO() });
      toast(`Combined PDF downloaded — ${entries.length} experiment(s).`);
    } catch (err) {
      console.error(err);
      toast('Could not build the combined PDF. Please try again.', 'warning');
    }
  };

  const points = useMemo(
    () =>
      rows
        .filter((r) => r.cumulativeCm !== null)
        .map((r) => ({ sqrtTime: r.sqrtTime, cumCm: r.cumulativeCm })),
    [rows],
  );
  const maxSqrt = points.length
    ? Math.max(...points.map((p) => p.sqrtTime))
    : Math.sqrt(300);
  const curve = useMemo(
    () => fittedCurve(regression, 0, maxSqrt),
    [regression, maxSqrt],
  );

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
      <div className="no-print card overflow-hidden">
        <details className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 [&::-webkit-details-marker]:hidden">
            <span className="flex items-center gap-2 text-base font-bold text-slate-800 dark:text-slate-100">
              <BookOpen className="h-5 w-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              How to use this calculator
            </span>
            <span className="text-xs font-semibold text-emerald-700 group-open:hidden dark:text-emerald-400">
              Show steps
            </span>
            <span className="hidden text-xs font-semibold text-slate-500 group-open:inline dark:text-slate-400">
              Hide
            </span>
          </summary>
          <div className="border-t border-slate-100 px-5 pb-5 pt-4 dark:border-slate-800">
            <ol className="grid gap-3 sm:grid-cols-2">
              {[
                'Enter your experiment details (name, location, date).',
                'Select a soil texture to auto-fill the Van Genuchten A parameter (or enter A manually).',
                'Type the volume remaining in the infiltrometer at each 30-second time step.',
                'Check the live results: cumulative infiltration, polynomial fit, R², hydraulic conductivity K = C1/A, and sorptivity.',
                'Review the graph and measurement table.',
                'Download your report as Excel, PDF, or graph PNG. Use “All Reports” to combine multiple experiments into one PDF. Click “New Experiment” to archive the current run before starting the next.',
              ].map((text, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-[11px] font-bold text-white">
                    {i + 1}
                  </span>
                  <span className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">{text}</span>
                </li>
              ))}
            </ol>
            <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
              Method: Zhang (1997), Mini Disk Infiltrometer (2 cm suction). Calculations run in your browser.
            </p>
          </div>
        </details>
      </div>

      <div className="print-only">
        <h1 className="text-xl font-extrabold text-emerald-800">
          MINI DISK INFILTROMETER CALCULATOR
        </h1>
        <p className="text-sm">2 cm Suction — Infiltration &amp; Hydraulic Conductivity Report</p>
        <p className="text-sm">
          {experiment.name ? `Experiment: ${experiment.name}` : ''}
          {experiment.researcher ? ` · Researcher: ${experiment.researcher}` : ''}
        </p>
        <hr className="my-2 border-slate-400" />
      </div>

      <section id="experiment">
        <div className="card p-5 sm:p-6">
          <SectionHeading
            icon={ClipboardList}
            title="Experiment Details"
            subtitle="Describe the field test. Only the experiment name is required."
          />
          <ExperimentForm
            experiment={experiment}
            onChange={calc.setExperimentField}
            formVersion={formVersion}
          />
        </div>
      </section>

      <section id="soil">
        <VanGenuchtenCard
          soilTexture={soilTexture}
          aParam={aParam}
          onSelectTexture={calc.setSoilTexture}
          onAParamChange={calc.setAParam}
        />
      </section>

      <section id="table">
        <MeasurementTable
          rows={rows}
          volumeInputs={volumeInputs}
          unit={unit}
          onUnitChange={calc.setUnit}
          scientific={scientific}
          onScientificChange={calc.setScientific}
          onVolumeChange={calc.setVolumeInput}
          onLoadSample={calc.loadSample}
          onUndo={calc.undo}
          canUndo={calc.canUndo}
        />
      </section>

      <section id="results">
        <div className="card p-5 sm:p-6">
          <SectionHeading
            icon={Gauge}
            title="Calculated Results"
            subtitle="All values update live as you type volume readings."
          />
          <SummaryCards
            totalInfiltrationCm3={totalInfiltrationCm3}
            finalCumulativeCm={finalCumulativeCm}
            regression={regression}
            k={k}
            unit={unit}
            scientific={scientific}
          />
          <div className="mt-6">
            <SorptivityCard regression={regression} scientific={scientific} isDark={dark} />
          </div>
        </div>
      </section>

      <section id="graph" className="no-print">
        <GraphPlot
          ref={graphRef}
          points={points}
          curve={curve}
          hasData={points.length > 0}
          isDark={dark}
        />
      </section>

      <section id="equation" className="grid gap-6 lg:grid-cols-2">
        <EquationCard regression={regression} scientific={scientific} />
        <HydraulicCard
          k={k}
          aCoef={regression ? regression.a : null}
          aParam={aParam}
          scientific={scientific}
        />
      </section>

      <section id="formulas" className="no-print">
        <FormulaSection />
      </section>

      <section id="download" className="no-print">
        <ExportButtons
          calc={calc}
          graphRef={graphRef}
          toast={toast}
          onExportAll={handleExportAll}
          exportCount={exportCount}
        />
      </section>

      <section id="history" className="no-print">
        <HistoryPanel
          history={calc.history}
          onRestore={calc.restoreHistory}
          onRemove={calc.removeHistory}
          onClear={calc.clearHistory}
          onExportAll={handleExportAll}
          exportCount={exportCount}
        />
      </section>

      <footer className="print:hidden pt-4 pb-8 text-center">
        <div className="mx-auto flex max-w-xl items-center justify-center gap-2 text-xs text-slate-400 dark:text-slate-500">
          <GraduationCap className="h-4 w-4" aria-hidden="true" />
          <span>
            Built for the Department of Soil Science and Land Resources Management,
            Obafemi Awolowo University, Ile-Ife, Osun State.
          </span>
        </div>
        <p className="mt-1 text-xs text-slate-300 dark:text-slate-600">
          KunsatCalculator — Mini Disk Infiltrometer &amp; DCP Calculators
        </p>
        <p className="mt-2 text-xs font-semibold text-slate-400 dark:text-slate-500">
          Developed by Bello Muhyideen (Webmyn)
        </p>
      </footer>
    </main>
  );
}

export default function Home({ calc, started, onStart, dark, toggleDark, toast, module, onModuleChange }) {
  const graphRef = useRef(null);

  const handleModuleChange = (next) => {
    onModuleChange(next);
    if (next === 'dcp' || next === 'calibration') onStart(false);
  };

  return (
    <div className="min-h-screen bg-slate-100 font-sans dark:bg-slate-950">
      <Header
        module={module}
        onModuleChange={handleModuleChange}
        onHome={() => onStart(false)}
        showHome={started}
        dark={dark}
        toggleDark={toggleDark}
      />
      {module === 'calibration' ? (
        <CalibrationCalculator isDark={dark} />
      ) : module === 'dcp' ? (
        <DcpCalculator />
      ) : started ? (
        <Workspace calc={calc} toast={toast} dark={dark} graphRef={graphRef} />
      ) : (
        <Landing
          onStart={() => onStart(true)}
          onStartDcp={() => handleModuleChange('dcp')}
          onStartCalibration={() => handleModuleChange('calibration')}
        />
      )}
    </div>
  );
}
