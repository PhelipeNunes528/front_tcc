"use client"

import { useEffect, useState } from "react"
import { SecurityForm } from "@/components/security-form"
import { Brain, Zap, Loader2, CheckCircle2, AlertCircle } from "lucide-react"

export type PredictionResult = {
  cep: string
  logradouro: string
  modelo: string
  nivel_previsto: string
  periculosidade: number
  dia_pico: string
  horario_pico: string
  detalhes_ensemble: {
    linear_score: number
    rf_score: number
    xgb_score: number
    pesos: {
      linear: number
      rf: number
      xgb: number
    }
  }
}

export type TrainingStatus = "idle" | "loading" | "success" | "error"

const BASE_URL = "http://127.0.0.1:5000"

export default function Home() {
  const [trainingStatus, setTrainingStatus] = useState<TrainingStatus>("idle")
  const [predictionResult, setPredictionResult] = useState<PredictionResult | null>(null)
  const [predictionError, setPredictionError] = useState<string | null>(null)
  const [isPredicting, setIsPredicting] = useState(false)

  // Train models on page load
  useEffect(() => {
    const trainModels = async () => {
      setTrainingStatus("loading")
      try {
        const response = await fetch(`${BASE_URL}/treinar_modelos`, {
          method: "POST",
        })
        if (!response.ok) throw new Error(`Erro HTTP: ${response.status}`)
        setTrainingStatus("success")
      } catch {
        setTrainingStatus("error")
      }
    }

    trainModels()
  }, [])

  const handlePredict = async (formData: Record<string, unknown>) => {
    setIsPredicting(true)
    setPredictionResult(null)
    setPredictionError(null)

    try {
      const response = await fetch(`${BASE_URL}/ensemble/prever`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      if (!response.ok) throw new Error(`Erro HTTP: ${response.status}`)

      const data: PredictionResult = await response.json()
      setPredictionResult(data)
    } catch (err) {
      setPredictionError(
        err instanceof Error ? err.message : "Erro ao realizar previsão."
      )
    } finally {
      setIsPredicting(false)
    }
  }

  return (
    <main className="min-h-screen">
      <section className="border-b border-border bg-gradient-to-b from-primary/5 to-transparent">
        <div className="container mx-auto px-4 py-12 md:py-16">
          <div className="max-w-3xl mx-auto text-center space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-sm text-primary">
              <Zap className="h-4 w-4" />
              Machine Learning para Segurança Pública
            </div>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-balance">
              Dados que alimentam a inteligência da cidade
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto text-pretty">
              Preencha as informações do local para gerar o JSON de entrada do
              modelo de análise de segurança urbana.
            </p>

            {/* Training Status Banner */}
            <div className="flex items-center justify-center gap-2 text-sm mt-2">
              {trainingStatus === "loading" && (
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-yellow-500/10 border border-yellow-500/20 text-yellow-600 dark:text-yellow-400">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Inicializando modelos de ML…
                </span>
              )}
              {trainingStatus === "success" && (
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-green-600 dark:text-green-400">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Modelos prontos para previsão
                </span>
              )}
              {trainingStatus === "error" && (
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-destructive/10 border border-destructive/20 text-destructive">
                  <AlertCircle className="h-3.5 w-3.5" />
                  Falha ao treinar modelos — verifique o servidor
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Form Section */}
      <section className="container mx-auto px-4 py-12">
        <SecurityForm
          onSubmit={handlePredict}
          isPredicting={isPredicting}
          predictionResult={predictionResult}
          predictionError={predictionError}
          trainingStatus={trainingStatus}
        />
      </section>

      {/* Footer */}
      <footer className="border-t border-border mt-auto">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Brain className="h-4 w-4" />
              <span>SafeZone ML</span>
            </div>
            <p>Sistema de análise preditiva de segurança urbana</p>
          </div>
        </div>
      </footer>
    </main>
  )
}