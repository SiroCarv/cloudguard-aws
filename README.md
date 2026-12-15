# CloudGuard AWS — Well-Architected Security & FinOps Copilot

**CloudGuard AWS** es un copiloto serverless de auditoría arquitectónica, seguridad y optimización de costos (FinOps) construido sobre servicios nativos de Amazon Web Services para el **Hackathon AWS desde Cero — Código Facilito (2026)**.

## Problema que Resuelve (Impacto Tecnológico)
Equipos de desarrollo y startups suelen desplegar infraestructura en la nube con riesgos críticos (buckets S3 públicos, permisos IAM con wildcards `*`, ausencia de monitoreo) y sobrecostos por instancias sobredimensionadas. **CloudGuard AWS** analiza definiciones de arquitectura, políticas IAM o plantillas en segundos, calcula un *Well-Architected Health Score*, estima ahorros mensuales en USD, entrega comandos de remediación en AWS CLI y almacena reportes auditables de forma segura.

## Arquitectura en AWS

```mermaid
flowchart LR
    U[Usuario / Arquitecto] -->|HTTPS| AMP[AWS Amplify<br/>React + Vite + Tailwind]
    AMP -->|POST / GET JSON| LMB[AWS Lambda<br/>Python 3.13 + Function URL]
    LMB -->|Análisis IA| BDR[Amazon Bedrock<br/>Nova Lite / Claude Haiku]
    LMB -->|Persistencia Historial| DDB[(Amazon DynamoDB<br/>CloudGuardAudits)]
    LMB -->|Reporte JSON Privado| S3[(Amazon S3<br/>Block Public Access)]
    S3 -->|Presigned URL 1h| U
```

## Servicios de AWS Utilizados
1. **AWS Amplify:** Despliegue continuo y hosting HTTPS del frontend web.
2. **AWS Lambda (Function URL):** Backend serverless *event-driven* sin servidores ociosos.
3. **Amazon Bedrock:** Enriquecimiento ejecutivo de recomendaciones arquitectónicas (con motor determinístico Well-Architected de respaldo para alta disponibilidad).
4. **Amazon DynamoDB:** Almacenamiento NoSQL de baja latencia para el historial de auditorías y métricas FinOps.
5. **Amazon S3:** Almacenamiento privado con bloqueo total de acceso público y entrega segura de reportes técnicos mediante *Presigned URLs* temporales.

## Ejecución Local
```bash
npm install
npm run dev
```