import { useCallback, useEffect, useState } from 'react'
import { ConvexError } from 'convex/values'
import { api } from 'convex/_generated/api'
import { AlertCircle, CheckCircle2, Loader2, RefreshCw, RotateCcw, XCircle } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { PageHeader, PageSkeleton, EmptyState, StatusBadge } from '@/components/admin/shared'
import { convexClient } from '@/lib/convexClient'
import { useToast } from '@/hooks/use-toast'
import { cn, formatRelativeTime } from '@/lib/utils'

interface Settings {
  model: string
  fallbackModel: string
  saved: boolean
  updatedAt: number | null
  defaults: { model: string; fallbackModel: string }
  canTest: boolean
}

interface ModelOption {
  id: string
  name: string
  description: string
}

interface TestResult {
  ok: boolean
  status: number
  ms: number
  message: string
}

type Field = 'model' | 'fallbackModel'

/** The chat waits up to 12 s for Gemini, and the backup only gets the time the main model left over */
const SLOW_MS = 6000

const errorText = (error: unknown, fallback: string) =>
  error instanceof ConvexError ? String(error.data) : fallback

/**
 * Chooses the Gemini models the portfolio chat answers with. Saved to Convex; the live chat reads it within
 * about a minute, so a retired model is replaced here without a code change or a Publish.
 */
export function ChatbotPage() {
  const { toast } = useToast()
  const [settings, setSettings] = useState<Settings | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [draft, setDraft] = useState<Record<Field, string>>({ model: '', fallbackModel: '' })
  const [options, setOptions] = useState<ModelOption[] | null>(null)
  const [listing, setListing] = useState(false)
  const [testing, setTesting] = useState<Field | null>(null)
  const [results, setResults] = useState<Partial<Record<Field, TestResult & { model: string }>>>({})
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    try {
      const s = await convexClient.query(api.chatbot.settings, {})
      setSettings(s)
      setDraft({ model: s.model, fallbackModel: s.fallbackModel })
      setLoadError(null)
    } catch (error) {
      setLoadError(errorText(error, 'Could not load the chatbot settings.'))
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const listModels = async () => {
    setListing(true)
    try {
      setOptions(await convexClient.action(api.chatbot.listModels, {}))
    } catch (error) {
      toast({ title: 'Could not list the models', description: errorText(error, 'Please try again.'), variant: 'destructive' })
    } finally {
      setListing(false)
    }
  }

  const test = async (field: Field) => {
    const model = draft[field].trim()
    if (!model) return
    setTesting(field)
    try {
      const result = await convexClient.action(api.chatbot.testModel, { model })
      setResults((r) => ({ ...r, [field]: { ...result, model } }))
    } catch (error) {
      toast({ title: 'Test failed', description: errorText(error, 'Please try again.'), variant: 'destructive' })
    } finally {
      setTesting(null)
    }
  }

  const save = async () => {
    setSaving(true)
    try {
      await convexClient.mutation(api.chatbot.saveModels, { model: draft.model, fallbackModel: draft.fallbackModel })
      await load()
      toast({ title: 'Chatbot model saved', description: 'The live chat switches within about a minute. No Publish needed.' })
    } catch (error) {
      toast({ title: 'Save failed', description: errorText(error, 'Could not save the models.'), variant: 'destructive' })
    } finally {
      setSaving(false)
    }
  }

  const reset = async () => {
    setSaving(true)
    try {
      await convexClient.mutation(api.chatbot.resetModels, {})
      await load()
      setResults({})
      toast({ title: 'Back to the default models', description: 'The live chat switches within about a minute.' })
    } catch (error) {
      toast({ title: 'Reset failed', description: errorText(error, 'Please try again.'), variant: 'destructive' })
    } finally {
      setSaving(false)
    }
  }

  if (loadError) {
    return (
      <div className="space-y-6">
        <PageHeader title="Chatbot" description="Choose the AI model the portfolio chat answers with" />
        <EmptyState icon={<AlertCircle className="h-4 w-4 text-status-danger" />} title="Could not load the chatbot settings" description={loadError} />
      </div>
    )
  }
  if (!settings) return <PageSkeleton variant="settings" />

  const changed = draft.model.trim() !== settings.model || draft.fallbackModel.trim() !== settings.fallbackModel
  const failedTest = (['model', 'fallbackModel'] as Field[]).some((f) => {
    const r = results[f]
    return r && !r.ok && r.model === draft[f].trim()
  })

  const field = (key: Field, label: string, hint: string) => {
    const result = results[key]
    const current = result && result.model === draft[key].trim() ? result : undefined
    return (
      <div className="space-y-2">
        <Label htmlFor={`chatbot-${key}`}>{label}</Label>
        <div className="flex gap-2">
          <Input
            id={`chatbot-${key}`}
            value={draft[key]}
            onChange={(e) => setDraft((d) => ({ ...d, [key]: e.target.value }))}
            list="chatbot-model-options"
            spellCheck={false}
            autoComplete="off"
            placeholder={settings.defaults[key]}
            className="font-mono text-sm"
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => void test(key)}
            disabled={!settings.canTest || testing !== null || !draft[key].trim()}
            title={settings.canTest ? 'Ask this model one short question' : 'Add the Gemini API key to Convex to test models'}
          >
            {testing === key ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
            Test
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">{hint}</p>
        {current && (
          <div
            className={cn(
              'flex items-start gap-2 rounded-md border px-3 py-2 text-xs',
              current.ok
                ? 'border-status-success/30 bg-status-success/10 text-foreground'
                : 'border-status-danger/30 bg-status-danger/10 text-foreground'
            )}
          >
            {current.ok ? (
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-status-success" />
            ) : (
              <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-status-danger" />
            )}
            <div className="min-w-0 space-y-0.5">
              <div className="font-medium">
                {current.ok ? `Works · answered in ${(current.ms / 1000).toFixed(1)} s` : `Doesn't work${current.status ? ` (HTTP ${current.status})` : ''}`}
                {current.ok && current.ms > SLOW_MS && key === 'model' && (
                  <span className="ml-1 font-normal text-status-warning">· slow for the main model; visitors may get the backup instead</span>
                )}
              </div>
              <div className="break-words text-muted-foreground">{current.message}</div>
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Chatbot"
        description="Choose the AI model the portfolio chat answers with. Changes go live within about a minute, without a Publish."
        meta={<StatusBadge tone={settings.saved ? 'active' : 'neutral'} label={settings.saved ? 'Custom models' : 'Default models'} dot />}
      />

      <div className="grid items-start gap-6 xl:grid-cols-[1fr_360px]">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Gemini models</CardTitle>
            <CardDescription>
              The chat tries the main model first, then the backup, then {settings.defaults.model} as a last resort.
              {settings.updatedAt ? ` Last changed ${formatRelativeTime(settings.updatedAt)}.` : ''}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {!settings.canTest && (
              <div className="flex items-start gap-2 rounded-md border border-status-warning/30 bg-status-warning/10 px-3 py-2 text-xs">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-status-warning" />
                <div>
                  To list Google's models and test them here, add the Gemini API key to Convex once (from the site project):{' '}
                  <code className="font-mono">npx convex env set GEMINI_API_KEY &lt;your key&gt;</code>. You can still type a model id and save it without it.
                </div>
              </div>
            )}

            {field('model', 'Main model', 'Answers every question. Pick a fast one: Flash-Lite models answer in 1–2 seconds.')}
            {field('fallbackModel', 'Backup model', 'Used when the main model is busy, out of free quota, or retired.')}

            <datalist id="chatbot-model-options">
              {(options ?? []).map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </datalist>

            <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
              <Button type="button" onClick={() => void save()} disabled={!changed || saving || !draft.model.trim() || !draft.fallbackModel.trim()}>
                {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
                Save
              </Button>
              <Button type="button" variant="outline" onClick={() => setDraft({ model: settings.model, fallbackModel: settings.fallbackModel })} disabled={!changed || saving}>
                Discard changes
              </Button>
              <Button type="button" variant="ghost" onClick={() => void reset()} disabled={!settings.saved || saving} className="ml-auto">
                <RotateCcw className="h-3.5 w-3.5" />
                Use defaults
              </Button>
            </div>
            {changed && failedTest && (
              <p className="text-xs text-status-danger">A model above failed its test. Saving it still works, but the chat will skip it.</p>
            )}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
              <div>
                <CardTitle className="text-base">Available models</CardTitle>
                <CardDescription className="mt-1">From Google, right now. Click one to use it.</CardDescription>
              </div>
              <Button type="button" variant="outline" size="sm" onClick={() => void listModels()} disabled={!settings.canTest || listing}>
                {listing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
                {options ? 'Refresh' : 'Load'}
              </Button>
            </CardHeader>
            <CardContent>
              {options === null ? (
                <p className="text-xs text-muted-foreground">
                  {settings.canTest ? 'Load the list to see which models Google offers today.' : 'Needs the Gemini API key in Convex.'}
                </p>
              ) : options.length === 0 ? (
                <p className="text-xs text-muted-foreground">Google didn't list any text models for this key.</p>
              ) : (
                <ul className="max-h-[420px] space-y-1 overflow-y-auto pr-1">
                  {options.map((m) => (
                    <li key={m.id} className="rounded-md border border-border bg-surface-inset px-3 py-2">
                      <div className="truncate font-mono text-xs text-foreground" title={m.description || m.name}>
                        {m.id}
                      </div>
                      <div className="mt-1.5 flex gap-1.5">
                        <Button type="button" variant="outline" size="sm" className="h-6 px-2 text-[11px]" onClick={() => setDraft((d) => ({ ...d, model: m.id }))}>
                          Use as main
                        </Button>
                        <Button type="button" variant="outline" size="sm" className="h-6 px-2 text-[11px]" onClick={() => setDraft((d) => ({ ...d, fallbackModel: m.id }))}>
                          Use as backup
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">If a model is retired</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs leading-relaxed text-muted-foreground">
              <p>The chat keeps answering: it moves on to the backup, then the default model.</p>
              <p>You get an email (at most once a day per model) asking you to pick a new one here.</p>
              <p>
                Names ending in <code className="font-mono">-latest</code> follow Google's newest version automatically, so they
                rarely need changing.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
