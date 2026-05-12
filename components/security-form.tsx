"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Slider } from "@/components/ui/slider"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Plus, Trash2, Brain, MapPin, Shield, Activity, Calendar, Clock, Cpu, AlertCircle } from "lucide-react"
import type { PredictionResult, TrainingStatus } from "@/app/page"

interface CrimeRecord {
  hora: string
  data_semana: string
}

interface FormData {
  cep: string
  logradouro: string
  terrenos_baldios: number
  presenca_cameras: number
  iluminacao_publica: number
  fluxo_pessoas: number
  tipo_via: string
  historico_crimes_30_dias: CrimeRecord[]
}

interface SecurityFormProps {
  onSubmit: (formData: Record<string, unknown>) => Promise<void>
  isPredicting: boolean
  predictionResult: PredictionResult | null
  predictionError: string | null
  trainingStatus: TrainingStatus
}

const diasSemana = [
  "domingo",
  "segunda-feira",
  "terça-feira",
  "quarta-feira",
  "quinta-feira",
  "sexta-feira",
  "sábado",
]

const tiposVia = ["comercial", "residencial", "expressa"]

export function SecurityForm({
  onSubmit,
  isPredicting,
  predictionResult,
  predictionError,
  trainingStatus,
}: SecurityFormProps) {
  const [formData, setFormData] = useState<FormData>({
    cep: "",
    logradouro: "",
    terrenos_baldios: 0,
    presenca_cameras: 0,
    iluminacao_publica: 0.5,
    fluxo_pessoas: 0.5,
    tipo_via: "comercial",
    historico_crimes_30_dias: [],
  })

  const addCrimeRecord = () => {
    setFormData((prev) => ({
      ...prev,
      historico_crimes_30_dias: [
        ...prev.historico_crimes_30_dias,
        { hora: "12:00", data_semana: "segunda-feira" },
      ],
    }))
  }

  const removeCrimeRecord = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      historico_crimes_30_dias: prev.historico_crimes_30_dias.filter((_, i) => i !== index),
    }))
  }

  const updateCrimeRecord = (index: number, field: keyof CrimeRecord, value: string) => {
    setFormData((prev) => ({
      ...prev,
      historico_crimes_30_dias: prev.historico_crimes_30_dias.map((record, i) =>
        i === index ? { ...record, [field]: value } : record
      ),
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await onSubmit(formData as unknown as Record<string, unknown>)
  }

  const isSubmitDisabled = isPredicting || trainingStatus !== "success"

  return (
    <div className="grid lg:grid-cols-2 gap-8">
      {/* Form Section */}
      <div className="space-y-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Location Card */}
          <Card className="bg-card border-border">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-lg">
                <MapPin className="h-5 w-5 text-primary" />
                Localização
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="cep">CEP</Label>
                  <Input
                    id="cep"
                    placeholder="00000-000"
                    value={formData.cep}
                    onChange={(e) => setFormData({ ...formData, cep: e.target.value })}
                    className="bg-input border-border font-mono"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tipo_via">Tipo de Via</Label>
                  <Select
                    value={formData.tipo_via}
                    onValueChange={(value) => setFormData({ ...formData, tipo_via: value })}
                  >
                    <SelectTrigger className="bg-input border-border">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {tiposVia.map((tipo) => (
                        <SelectItem key={tipo} value={tipo} className="capitalize">
                          {tipo}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="logradouro">Logradouro</Label>
                <Input
                  id="logradouro"
                  placeholder="Nome da rua, avenida, praça..."
                  value={formData.logradouro}
                  onChange={(e) => setFormData({ ...formData, logradouro: e.target.value })}
                  className="bg-input border-border"
                />
              </div>
            </CardContent>
          </Card>

          {/* Infrastructure Card */}
          <Card className="bg-card border-border">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Shield className="h-5 w-5 text-primary" />
                Infraestrutura
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid sm:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="terrenos_baldios">Terrenos Baldios</Label>
                    <span className="text-sm font-mono text-muted-foreground">
                      {formData.terrenos_baldios}
                    </span>
                  </div>
                  <Input
                    id="terrenos_baldios"
                    type="number"
                    min={0}
                    value={formData.terrenos_baldios}
                    onChange={(e) =>
                      setFormData({ ...formData, terrenos_baldios: parseInt(e.target.value) || 0 })
                    }
                    className="bg-input border-border font-mono"
                  />
                </div>
                <div className="flex items-center justify-between gap-4 p-4 rounded-lg bg-secondary/50">
                  <Label htmlFor="presenca_cameras" className="cursor-pointer">
                    Presença de Câmeras
                  </Label>
                  <Switch
                    id="presenca_cameras"
                    checked={formData.presenca_cameras === 1}
                    onCheckedChange={(checked) =>
                      setFormData({ ...formData, presenca_cameras: checked ? 1 : 0 })
                    }
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>Iluminação Pública</Label>
                  <span className="text-sm font-mono text-primary">
                    {(formData.iluminacao_publica * 100).toFixed(0)}%
                  </span>
                </div>
                <Slider
                  value={[formData.iluminacao_publica]}
                  onValueChange={([value]) =>
                    setFormData({ ...formData, iluminacao_publica: value })
                  }
                  min={0}
                  max={1}
                  step={0.1}
                  className="py-2"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Baixa</span>
                  <span>Alta</span>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>Fluxo de Pessoas</Label>
                  <span className="text-sm font-mono text-primary">
                    {(formData.fluxo_pessoas * 100).toFixed(0)}%
                  </span>
                </div>
                <Slider
                  value={[formData.fluxo_pessoas]}
                  onValueChange={([value]) => setFormData({ ...formData, fluxo_pessoas: value })}
                  min={0}
                  max={1}
                  step={0.1}
                  className="py-2"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Baixo</span>
                  <span>Alto</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Crime History Card */}
          <Card className="bg-card border-border">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Activity className="h-5 w-5 text-primary" />
                  Histórico de Crimes (30 dias)
                </CardTitle>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addCrimeRecord}
                  className="gap-1"
                >
                  <Plus className="h-4 w-4" />
                  Adicionar
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {formData.historico_crimes_30_dias.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Activity className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">Nenhum registro de crime</p>
                  <p className="text-xs">Clique em &quot;Adicionar&quot; para inserir ocorrências</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {formData.historico_crimes_30_dias.map((record, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50 border border-border"
                    >
                      <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary/20 text-primary text-xs font-mono">
                        {index + 1}
                      </span>
                      <div className="flex-1 grid sm:grid-cols-2 gap-3">
                        <Input
                          type="time"
                          value={record.hora}
                          onChange={(e) => updateCrimeRecord(index, "hora", e.target.value)}
                          className="bg-input border-border font-mono"
                        />
                        <Select
                          value={record.data_semana}
                          onValueChange={(value) => updateCrimeRecord(index, "data_semana", value)}
                        >
                          <SelectTrigger className="bg-input border-border">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {diasSemana.map((dia) => (
                              <SelectItem key={dia} value={dia} className="capitalize">
                                {dia}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeCrimeRecord(index)}
                        className="text-destructive hover:text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Button
            type="submit"
            className="w-full gap-2"
            size="lg"
            disabled={isSubmitDisabled}
          >
            <Brain className={`h-5 w-5 ${isPredicting ? "animate-pulse" : ""}`} />
            {isPredicting
              ? "Analisando..."
              : trainingStatus === "loading"
              ? "Aguardando modelos..."
              : trainingStatus === "error"
              ? "Servidor indisponível"
              : "Prever Periculosidade"}
          </Button>
        </form>
      </div>

      {/* Output Section */}
      <div className="lg:sticky lg:top-8 h-fit">
        <Card className="bg-card border-border">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-lg">
              <div className="flex items-center gap-2">
                <div
                  className={`h-2 w-2 rounded-full animate-pulse ${
                    predictionResult !== null
                      ? predictionResult.periculosidade > 0.6
                        ? "bg-red-500"
                        : predictionResult.periculosidade > 0.3
                        ? "bg-yellow-500"
                        : "bg-green-500"
                      : "bg-primary"
                  }`}
                />
                Previsão de Periculosidade
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {/* API Error */}
            {predictionError && !isPredicting && (
              <div className="flex items-start gap-3 p-4 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive mb-4">
                <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-sm">Erro na previsão</p>
                  <p className="text-xs mt-0.5 text-destructive/80">{predictionError}</p>
                </div>
              </div>
            )}

            {isPredicting ? (
              <div className="p-12 text-center">
                <div className="relative mx-auto w-24 h-24 mb-4">
                  <div className="absolute inset-0 rounded-full border-4 border-primary/20" />
                  <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin" />
                  <Brain className="absolute inset-0 m-auto h-10 w-10 text-primary animate-pulse" />
                </div>
                <p className="text-muted-foreground">Processando modelo ML...</p>
              </div>
            ) : predictionResult !== null ? (
              <div className="space-y-6">
                {/* Periculosidade Principal */}
                <div className="relative p-6 rounded-xl bg-gradient-to-br from-secondary/80 to-secondary/30 border border-border">
                  <div className="text-center">
                    <div
                      className={`text-5xl font-bold font-mono mb-2 ${
                        predictionResult.periculosidade > 0.6
                          ? "text-red-500"
                          : predictionResult.periculosidade > 0.3
                          ? "text-yellow-500"
                          : "text-green-500"
                      }`}
                    >
                      {(predictionResult.periculosidade * 100).toFixed(2)}%
                    </div>
                    <div
                      className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${
                        predictionResult.nivel_previsto === "alto"
                          ? "bg-red-500/20 text-red-400"
                          : predictionResult.nivel_previsto === "moderado"
                          ? "bg-yellow-500/20 text-yellow-400"
                          : "bg-green-500/20 text-green-400"
                      }`}
                    >
                      <span
                        className={`h-2 w-2 rounded-full ${
                          predictionResult.nivel_previsto === "alto"
                            ? "bg-red-500"
                            : predictionResult.nivel_previsto === "moderado"
                            ? "bg-yellow-500"
                            : "bg-green-500"
                        }`}
                      />
                      Nível {predictionResult.nivel_previsto}
                    </div>
                  </div>
                </div>

                {/* Barra de Progresso */}
                <div className="space-y-2">
                  <div className="h-2 rounded-full bg-secondary/50 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-1000 ${
                        predictionResult.periculosidade > 0.6
                          ? "bg-gradient-to-r from-red-600 to-red-500"
                          : predictionResult.periculosidade > 0.3
                          ? "bg-gradient-to-r from-yellow-600 to-yellow-500"
                          : "bg-gradient-to-r from-green-600 to-green-500"
                      }`}
                      style={{ width: `${predictionResult.periculosidade * 100}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Seguro</span>
                    <span>Perigoso</span>
                  </div>
                </div>

                {/* Scores do Ensemble */}
                {predictionResult.detalhes_ensemble && (
                  <div className="space-y-2">
                    <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                      Scores por modelo
                    </p>
                    {(
                      [
                        { label: "Linear", key: "linear_score", peso: predictionResult.detalhes_ensemble.pesos.linear },
                        { label: "Random Forest", key: "rf_score", peso: predictionResult.detalhes_ensemble.pesos.rf },
                        { label: "XGBoost", key: "xgb_score", peso: predictionResult.detalhes_ensemble.pesos.xgb },
                      ] as const
                    ).map(({ label, key, peso }) => (
                      <div key={key} className="flex items-center gap-3 text-sm">
                        <span className="w-28 text-muted-foreground shrink-0">{label}</span>
                        <div className="flex-1 h-1.5 rounded-full bg-secondary/50 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-primary/60 transition-all duration-700"
                            style={{ width: `${predictionResult.detalhes_ensemble[key] * 100}%` }}
                          />
                        </div>
                        <span className="font-mono text-xs text-primary w-12 text-right">
                          {(predictionResult.detalhes_ensemble[key] * 100).toFixed(1)}%
                        </span>
                        <span className="font-mono text-xs text-muted-foreground w-10 text-right">
                          ×{peso}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Detalhes */}
                <div className="space-y-3">
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary/30 border border-border">
                    <MapPin className="h-5 w-5 text-primary shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-muted-foreground">Logradouro</p>
                      <p className="font-medium truncate">{predictionResult.logradouro}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary/30 border border-border">
                      <Calendar className="h-5 w-5 text-primary shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs text-muted-foreground">Dia de Pico</p>
                        <p className="font-medium capitalize truncate">{predictionResult.dia_pico}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary/30 border border-border">
                      <Clock className="h-5 w-5 text-primary shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs text-muted-foreground">Horário de Pico</p>
                        <p className="font-medium truncate">{predictionResult.horario_pico}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary/30 border border-border">
                    <Cpu className="h-5 w-5 text-primary shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-muted-foreground">Modelo Utilizado</p>
                      <p className="font-mono text-sm text-primary truncate">{predictionResult.modelo}</p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-8 rounded-lg bg-secondary/30 border border-dashed border-border text-center">
                <Brain className="h-12 w-12 mx-auto mb-3 text-muted-foreground opacity-50" />
                <p className="text-muted-foreground">
                  Preencha o formulário e clique em &quot;Prever&quot; para obter a análise
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}