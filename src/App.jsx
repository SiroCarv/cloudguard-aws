import { useState, useEffect } from "react";

const DEFAULT_API_URL = "https://vwchkgphvqxfpn3oc3rjvddkl40qapri.lambda-url.us-east-1.on.aws/";

const PRESETS = [
  {
    label: "Startup S3 Público + EC2",
    project: "E-Commerce Startup MVP",
    text: `Arquitectura actual:
- Frontend y archivos de clientes en bucket S3 con ACL public-read
- Backend monolito corriendo 24/7 en EC2 m5.xlarge con Security Group 0.0.0.0/0
- Base de datos MySQL en RDS db.m5.large sin cifrado KMS
- Politica IAM con "Action": "*" y "Resource": "*" para el rol de aplicacion`,
  },
  {
    label: "API Serverless Sin Alertas",
    project: "Fintech Webhook Processor",
    text: `Arquitectura Serverless:
- API Gateway conectado a AWS Lambda en Python
- DynamoDB para transacciones sin alarmas de errores ni cola DLQ
- Bucket S3 para comprobantes sin bloqueo explicito de acceso publico`,
  },
  {
    label: "Arquitectura Optimizada",
    project: "SaaS Multi-Tenant AWS",
    text: `Arquitectura moderna:
- CloudFront + S3 privado con OAC
- Lambda + DynamoDB On-Demand con CloudWatch Alarms y SQS DLQ
- Roles IAM con privilegio minimo`,
  },
];

export default function App() {
  const [apiUrl, setApiUrl] = useState(import.meta.env.VITE_API_URL || DEFAULT_API_URL);
  const [projectName, setProjectName] = useState(PRESETS[0].project);
  const [architectureText, setArchitectureText] = useState(PRESETS[0].text);
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState(null);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState("");
  const [copiedIndex, setCopiedIndex] = useState(null);

  const fetchHistory = async () => {
    if (!apiUrl) return;
    try {
      const res = await fetch(apiUrl, { method: "GET" });
      const data = await res.json();
      if (data.audits) setHistory(data.audits);
    } catch {
      // Carga silenciosa
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [apiUrl]);

  const handleAudit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          project_name: projectName,
          architecture_text: architectureText,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error ejecutando auditoría");
      setReport(data);
      fetchHistory();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const severityBadge = (sev) => {
    const map = {
      CRITICA: "bg-red-500/20 text-red-300 border-red-500/40",
      ALTA: "bg-orange-500/20 text-orange-300 border-orange-500/40",
      MEDIA: "bg-amber-500/20 text-amber-300 border-amber-500/40",
      BAJA: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40",
    };
    return map[sev] || map.MEDIA;
  };

  const copyCommand = (cmd, idx) => {
    navigator.clipboard.writeText(cmd);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 1800);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center font-bold text-slate-950 text-lg shadow-lg shadow-orange-500/20">
              CG
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white">
                CloudGuard <span className="text-amber-400">AWS</span>
              </h1>
              <p className="text-xs text-slate-400">
                Well-Architected Security &amp; FinOps Copilot • Serverless on AWS
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="px-2.5 py-1 rounded-full bg-slate-800 border border-slate-700 text-amber-300">
              AWS Lambda
            </span>
            <span className="px-2.5 py-1 rounded-full bg-slate-800 border border-slate-700 text-sky-300">
              Amazon DynamoDB
            </span>
            <span className="px-2.5 py-1 rounded-full bg-slate-800 border border-slate-700 text-emerald-300">
              Amazon S3
            </span>
            <span className="px-2.5 py-1 rounded-full bg-slate-800 border border-slate-700 text-purple-300">
              Amazon Bedrock
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <section className="lg:col-span-5 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-white">1. Escenarios Rápidos de Prueba</h2>
              <span className="text-xs text-slate-400">1 clic</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {PRESETS.map((p, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    setProjectName(p.project);
                    setArchitectureText(p.text);
                  }}
                  className="text-left p-2.5 rounded-xl bg-slate-800/70 hover:bg-slate-800 border border-slate-700/80 hover:border-amber-500/50 transition text-xs font-medium text-slate-200"
                >
                  {p.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleAudit} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Nombre de la Carga de Trabajo / Proyecto
                </label>
                <input
                  type="text"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Descripción de Arquitectura, Política IAM o JSON/Terraform
                </label>
                <textarea
                  rows={8}
                  value={architectureText}
                  onChange={(e) => setArchitectureText(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-xs font-mono text-slate-200 focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <details className="text-xs text-slate-400 bg-slate-950/60 p-3 rounded-xl border border-slate-800">
                <summary className="cursor-pointer font-medium text-slate-300">
                  Endpoint Backend (AWS Lambda Function URL)
                </summary>
                <input
                  type="url"
                  value={apiUrl}
                  onChange={(e) => setApiUrl(e.target.value)}
                  className="mt-2 w-full rounded-lg bg-slate-900 border border-slate-700 px-2.5 py-1.5 text-xs text-amber-300 font-mono"
                />
              </details>

              {error && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/40 text-xs text-red-300">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-slate-950 font-bold text-sm shadow-lg shadow-orange-500/20 transition disabled:opacity-50 cursor-pointer"
              >
                {loading ? "Auditando en AWS Lambda + Bedrock..." : "Ejecutar Auditoría Well-Architected"}
              </button>
            </form>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-white">
                Historial Persistente (Amazon DynamoDB)
              </h3>
              <button
                type="button"
                onClick={fetchHistory}
                className="text-xs text-amber-400 hover:underline cursor-pointer"
              >
                Actualizar
              </button>
            </div>
            {history.length === 0 ? (
              <p className="text-xs text-slate-500">
                Aún no hay auditorías registradas. Ejecuta la primera arriba.
              </p>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {history.map((item) => (
                  <div
                    key={item.audit_id}
                    className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-semibold text-slate-200">{item.project_name}</p>
                      <p className="text-slate-500 font-mono">{item.audit_id}</p>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-amber-400">
                        Score: {item.health_score}/100
                      </span>
                      <p className="text-emerald-400">
                        Ahorro: ${item.estimated_monthly_savings_usd}/mes
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="lg:col-span-7 space-y-6">
          {!report ? (
            <div className="h-full min-h-[420px] bg-slate-900/50 border border-dashed border-slate-800 rounded-2xl p-8 flex flex-col items-center justify-center text-center">
              <div className="w-14 h-14 rounded-2xl bg-slate-800 flex items-center justify-center text-amber-400 text-2xl font-bold mb-4">
                AWS
              </div>
              <h2 className="text-lg font-semibold text-white">
                Listo para auditar tu arquitectura en la nube
              </h2>
              <p className="text-sm text-slate-400 max-w-md mt-2">
                Selecciona uno de los escenarios de prueba o pega tu definición de infraestructura.
                Evaluaremos seguridad, costos FinOps y generaremos un reporte descargable desde Amazon S3.
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                  <p className="text-xs text-slate-400">Well-Architected Score</p>
                  <p className="text-3xl font-extrabold text-amber-400 mt-1">
                    {report.health_score}
                    <span className="text-base font-normal text-slate-500">/100</span>
                  </p>
                </div>
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                  <p className="text-xs text-slate-400">Ahorro FinOps Estimado</p>
                  <p className="text-3xl font-extrabold text-emerald-400 mt-1">
                    ${report.estimated_monthly_savings_usd}
                    <span className="text-base font-normal text-slate-500">/mes</span>
                  </p>
                </div>
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
                  <p className="text-xs text-slate-400">Reporte Técnico en S3</p>
                  <a
                    href={report.report_download_url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex items-center justify-center px-3 py-2 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-500/40 text-sky-300 text-xs font-semibold transition"
                  >
                    Descargar JSON (Presigned URL)
                  </a>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-mono text-slate-400">ID: {report.audit_id}</span>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-purple-500/15 border border-purple-500/30 text-purple-300">
                    {report.engine}
                  </span>
                </div>
                <p className="text-sm text-slate-200">{report.summary}</p>
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-1.5">
                  <p className="text-amber-300 font-semibold">
                    Insight Arquitectónico: <span className="font-normal text-slate-300">{report.executive_insight}</span>
                  </p>
                  <p className="text-sky-300 font-semibold">
                    Recomendación AWS: <span className="font-normal text-slate-300">{report.bedrock_tip}</span>
                  </p>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
                <h3 className="text-base font-semibold text-white">
                  Hallazgos por Pilar ({report.findings.length})
                </h3>
                <div className="space-y-3">
                  {report.findings.map((f, i) => (
                    <div
                      key={i}
                      className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider">
                          Pilar: {f.pillar}
                        </span>
                        <span
                          className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${severityBadge(
                            f.severity
                          )}`}
                        >
                          {f.severity}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-white">{f.title}</p>
                      <p className="text-xs text-slate-400">
                        <strong className="text-slate-300">Impacto:</strong> {f.impact}
                      </p>
                      <p className="text-xs text-emerald-300">
                        <strong>Remediación:</strong> {f.recommendation}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-3">
                <h3 className="text-base font-semibold text-white">
                  Remediación Automatizada (AWS CLI)
                </h3>
                <div className="space-y-2">
                  {report.cli_remediation.map((cmd, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-slate-300"
                    >
                      <code className="overflow-x-auto whitespace-nowrap">{cmd}</code>
                      <button
                        type="button"
                        onClick={() => copyCommand(cmd, idx)}
                        className="shrink-0 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 text-[11px] cursor-pointer"
                      >
                        {copiedIndex === idx ? "Copiado" : "Copiar"}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </section>
      </main>
    </div>
  );
}